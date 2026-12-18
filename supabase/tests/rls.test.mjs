// Database security checks: `npm run test:db`. No Docker or Supabase needed.
//
// Applies supabase/migrations and seed.sql to PGlite (Postgres in WebAssembly), with a minimal
// stand-in for Supabase's auth schema, then checks the row-level security rules as a visitor
// (anon), organisations (submitter, trusted) and an admin. Run it after changing a migration.
import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const db = new PGlite();

await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant execute on function auth.uid() to anon, authenticated;
  -- Supabase grants these by default; the migration must revoke what it doesn't want.
  alter default privileges in schema public grant all on tables to anon, authenticated;
`);

const migrations = readdirSync(`${root}/supabase/migrations`).sort();
for (const m of migrations) await db.exec(readFileSync(`${root}/supabase/migrations/${m}`, 'utf8'));
await db.exec(readFileSync(`${root}/supabase/seed.sql`, 'utf8'));

const users = {};
for (const name of ['alice', 'bob', 'trusty', 'admin']) {
  const { rows } = await db.query(`insert into auth.users (email) values ($1) returning id`, [
    `${name}@x.org`,
  ]);
  users[name] = rows[0].id;
}
await db.exec(`update public.profiles set role = 'admin' where id = '${users.admin}'`);
await db.exec(`update public.profiles set trusted = true where id = '${users.trusty}'`);

let failures = 0;
const check = (label, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures++;
};

/** Runs fn as a role (and user), inside a transaction (committed unless it throws). */
async function as(role, user, fn) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}`);
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [
      user ? users[user] : '',
    ]);
    return fn(tx);
  });
}
async function fails(role, user, sql, params) {
  try {
    await as(role, user, (tx) => tx.query(sql, params));
    return null;
  } catch (e) {
    return e.message;
  }
}

const listing = (title) => [
  'activities',
  title,
  'Org',
  'Desc',
  'arts',
  'london',
  'Every Monday',
  'free',
];
const insertSql = `insert into public.listings (type, title, organisation, description, category, region, schedule, cost)
  values ($1, $2, $3, $4, $5, $6, $7, $8) returning id, status, owner_id`;

// Seed
const seeded = await as('anon', null, (tx) =>
  tx.query(`select count(*)::int n from public.listings`),
);
check('anon sees the 26 approved seed listings', seeded.rows[0].n === 26);

// Submitter inserts -> pending, owned by them, even if they try to claim approved
const a1 = await as('authenticated', 'alice', (tx) => tx.query(insertSql, listing('Alice 1')));
check(
  'submitter insert is pending and owned',
  a1.rows[0].status === 'pending' && a1.rows[0].owner_id === users.alice,
);
const a1id = a1.rows[0].id;

let msg = await fails(
  'authenticated',
  'alice',
  `insert into public.listings (type, title, organisation, description, category, region, schedule, cost, status)
   values ('activities','x','o','d','arts','london','s','free','approved')`,
);
check(
  'submitter cannot insert with status (no column grant)',
  msg && /permission denied/.test(msg),
);

msg = await fails(
  'authenticated',
  'alice',
  `insert into public.listings (type, title, organisation, description, category, region, schedule, cost, owner_id)
   values ('activities','x','o','d','arts','london','s','free', $1)`,
  [users.bob],
);
check('submitter cannot insert as someone else', msg && /permission denied/.test(msg));

// Visibility
let n = await as('anon', null, (tx) =>
  tx.query(`select count(*)::int n from public.listings where id = $1`, [a1id]),
);
check('anon cannot see pending listing', n.rows[0].n === 0);
n = await as('authenticated', 'bob', (tx) =>
  tx.query(`select count(*)::int n from public.listings where id = $1`, [a1id]),
);
check('another submitter cannot see pending listing', n.rows[0].n === 0);
n = await as('authenticated', 'alice', (tx) =>
  tx.query(`select count(*)::int n from public.listings where id = $1`, [a1id]),
);
check('owner sees own pending listing', n.rows[0].n === 1);
n = await as('authenticated', 'admin', (tx) =>
  tx.query(`select count(*)::int n from public.listings where status = 'pending'`),
);
check('admin sees pending listings', n.rows[0].n === 1);

// Self-approval via update is overridden
const self = await as('authenticated', 'alice', (tx) =>
  tx.query(`update public.listings set status = 'approved' where id = $1 returning status`, [a1id]),
);
check('submitter setting status=approved stays pending', self.rows[0].status === 'pending');

// Bob can't edit Alice's listing
const bobEdit = await as('authenticated', 'bob', (tx) =>
  tx.query(`update public.listings set title = 'hacked' where id = $1`, [a1id]),
);
check("submitter cannot edit someone else's listing", bobEdit.affectedRows === 0);

// Admin rejects with reason, then approves
const rej = await as('authenticated', 'admin', (tx) =>
  tx.query(
    `update public.listings set status = 'rejected', rejection_reason = 'Not free' where id = $1
            returning status, rejection_reason, reviewed_by`,
    [a1id],
  ),
);
check(
  'admin can reject with reason',
  rej.rows[0].status === 'rejected' &&
    rej.rows[0].rejection_reason === 'Not free' &&
    rej.rows[0].reviewed_by === users.admin,
);
await db.exec(
  `update public.listings set status = 'rejected', rejection_reason = 'Not free', reviewed_by = '${users.admin}' where id = '${a1id}'`,
);

const owned = await as('authenticated', 'alice', (tx) =>
  tx.query(`select status, rejection_reason from public.listings where id = $1`, [a1id]),
);
check('owner sees rejection reason', owned.rows[0].rejection_reason === 'Not free');

const resubmit = await as('authenticated', 'alice', (tx) =>
  tx.query(
    `update public.listings set title = 'Alice 1 fixed' where id = $1 returning status, rejection_reason, reviewed_by`,
    [a1id],
  ),
);
check(
  'editing a rejected listing sends it back to pending and clears review',
  resubmit.rows[0].status === 'pending' &&
    resubmit.rows[0].rejection_reason === null &&
    resubmit.rows[0].reviewed_by === null,
);

const appr = await as('authenticated', 'admin', (tx) =>
  tx.query(
    `update public.listings set status = 'approved' where id = $1 returning status, reviewed_at`,
    [a1id],
  ),
);
check('admin can approve', appr.rows[0].status === 'approved' && appr.rows[0].reviewed_at !== null);
await db.exec(`update public.listings set status = 'approved' where id = '${a1id}'`);
n = await as('anon', null, (tx) =>
  tx.query(`select count(*)::int n from public.listings where id = $1`, [a1id]),
);
check('approved listing is public', n.rows[0].n === 1);

const editApproved = await as('authenticated', 'alice', (tx) =>
  tx.query(`update public.listings set title = 'Changed' where id = $1 returning status`, [a1id]),
);
check(
  'editing an approved listing (untrusted) goes back to pending',
  editApproved.rows[0].status === 'pending',
);

// Trusted org auto-approves
const t1 = await as('authenticated', 'trusty', (tx) => tx.query(insertSql, listing('Trusted 1')));
check('trusted org listing is approved immediately', t1.rows[0].status === 'approved');

// Submitters can't review
msg = await fails(
  'authenticated',
  'alice',
  `update public.profiles set role = 'admin' where id = $1`,
  [users.alice],
);
check('submitter cannot make themselves admin', msg && /permission denied/.test(msg));
msg = await fails(
  'authenticated',
  'alice',
  `update public.profiles set trusted = true where id = $1`,
  [users.alice],
);
check('submitter cannot make themselves trusted', msg && /permission denied/.test(msg));
const nameUpd = await as('authenticated', 'alice', (tx) =>
  tx.query(
    `update public.profiles set organisation_name = 'Alice Org' where id = $1 returning organisation_name`,
    [users.alice],
  ),
);
check(
  'submitter can set their organisation name',
  nameUpd.rows[0]?.organisation_name === 'Alice Org',
);
const others = await as('authenticated', 'alice', (tx) =>
  tx.query(`select count(*)::int n from public.profiles`),
);
check('submitter only sees their own profile', others.rows[0].n === 1);
const allProfiles = await as('authenticated', 'admin', (tx) =>
  tx.query(`select count(*)::int n from public.profiles`),
);
check('admin sees all profiles', allProfiles.rows[0].n === 4);

// Managing admins (20261218000000_manage_admins.sql)
const admins = await as('authenticated', 'admin', (tx) =>
  tx.query(`select email from public.list_admins()`),
);
check('admin lists the admins', admins.rows.length === 1 && admins.rows[0].email === 'admin@x.org');
msg = await fails('authenticated', 'alice', `select * from public.list_admins()`);
check('submitter cannot list admins', msg && /Only admins/.test(msg));
msg = await fails('anon', null, `select * from public.list_admins()`);
check('anon cannot list admins', msg && /permission denied/.test(msg));
msg = await fails('authenticated', 'alice', `select public.set_admin('alice@x.org', true)`);
check('submitter cannot make themselves admin via set_admin', msg && /Only admins/.test(msg));
msg = await fails('anon', null, `select public.set_admin('alice@x.org', true)`);
check('anon cannot call set_admin', msg && /permission denied/.test(msg));
msg = await fails('authenticated', 'admin', `select public.set_admin('nobody@x.org', true)`);
check('set_admin with an unknown email fails', msg && /No account/.test(msg));
msg = await fails('authenticated', 'admin', `select public.set_admin('admin@x.org', false)`);
check('admin cannot remove themselves', msg && /cannot remove yourself/.test(msg));

await as('authenticated', 'admin', (tx) =>
  tx.query(`select public.set_admin(' Alice@X.org ', true)`),
);
n = await as('authenticated', 'alice', (tx) =>
  tx.query(`select count(*)::int n from public.profiles`),
);
check(
  'promoted admin (email matched ignoring case and spaces) has admin rights',
  n.rows[0].n === 4,
);
await as('authenticated', 'alice', (tx) =>
  tx.query(`select public.set_admin('admin@x.org', false)`),
);
msg = await fails('authenticated', 'admin', `select * from public.list_admins()`);
check('an admin can remove another admin', msg && /Only admins/.test(msg));
await as('authenticated', 'alice', (tx) =>
  tx.query(`select public.set_admin('admin@x.org', true)`),
);
await as('authenticated', 'admin', (tx) =>
  tx.query(`select public.set_admin('alice@x.org', false)`),
);
const role = await db.query(`select role from public.profiles where id = $1`, [users.alice]);
check('demoted admin is a submitter again', role.rows[0].role === 'submitter');

// anon cannot write
msg = await fails('anon', null, insertSql, listing('anon'));
check('anon cannot insert', msg && /permission denied/.test(msg));

// Rate limit: bob gets 10 pending, the 11th fails
await as('authenticated', 'bob', async (tx) => {
  for (let i = 0; i < 10; i++) await tx.query(insertSql, listing(`Bob ${i}`));
});
msg = await fails('authenticated', 'bob', insertSql, listing('Bob 11'));
check('11th pending listing is rejected', msg && /waiting for review/.test(msg));

// Constraints
msg = await fails('authenticated', 'alice', insertSql, [
  'activities',
  'x'.repeat(101),
  'Org',
  'D',
  'arts',
  'london',
  'S',
  'free',
]);
check('title over 100 chars is rejected', msg && /check constraint/.test(msg));
msg = await fails(
  'authenticated',
  'alice',
  `insert into public.listings (type, title, organisation, description, category, region, schedule, cost, link)
   values ('activities','x','o','d','arts','london','s','free','javascript:alert(1)')`,
);
check('non-http link is rejected', msg && /check constraint/.test(msg));

// Deletes
const del = await as('authenticated', 'bob', (tx) =>
  tx.query(`delete from public.listings where id = $1`, [a1id]),
);
check("submitter cannot delete someone else's listing", del.affectedRows === 0);

console.log(failures ? `\n${failures} FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
