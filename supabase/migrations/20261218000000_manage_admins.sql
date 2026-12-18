-- Admins manage who else is an admin, from the /admin page.
--
-- profiles.role has no column grant, so nobody can change it with a plain update. These two
-- security definer functions are the only way in from the website, and they refuse anyone who
-- is not already an admin. The first admin is still made by hand in the dashboard SQL editor:
--   update public.profiles set role = 'admin' where id = (select id from auth.users where email = '…');
-- The trusted flag is still set only that way too.

create function public.list_admins()
returns table (id uuid, email text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can see the list of admins'
      using errcode = 'P0001', hint = 'forbidden';
  end if;
  return query
    select p.id, u.email::text
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.role = 'admin'
    order by lower(u.email);
end;
$$;

-- Only people who have signed in once (and so have a profile) can be made admin. An admin cannot
-- remove themselves, so there is always at least one admin left.
create function public.set_admin(target_email text, make_admin boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change who is an admin'
      using errcode = 'P0001', hint = 'forbidden';
  end if;

  select u.id into target
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(u.email) = lower(trim(target_email));

  if target is null then
    raise exception 'No account uses that email address'
      using errcode = 'P0001', hint = 'not_found';
  end if;

  if target = auth.uid() and not make_admin then
    raise exception 'You cannot remove yourself as an admin'
      using errcode = 'P0001', hint = 'self';
  end if;

  update public.profiles
  set role = case when make_admin then 'admin' else 'submitter' end
  where id = target;
end;
$$;

revoke execute on function public.list_admins() from public, anon;
revoke execute on function public.set_admin(text, boolean) from public, anon;
grant execute on function public.list_admins() to authenticated;
grant execute on function public.set_admin(text, boolean) to authenticated;
