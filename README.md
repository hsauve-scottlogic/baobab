# Baobab

A website for refugees and people seeking asylum in the UK, and the people who support them, to find free and low-cost activities, volunteering, education and trusted information near them.

See [WEBSITE_SPEC.md](WEBSITE_SPEC.md) for the product spec.

## Running it

Needs Node 20.19+ (Angular 21). Listings and organisation accounts are stored in [Supabase](https://supabase.com); running it locally needs Docker.

```bash
npm install
npx supabase start     # local database, auth and email inbox (Docker)
npx supabase status    # copy "API URL" and "Publishable key" into src/app/core/site.ts
npx supabase db reset  # create the tables and load the sample listings
npm start              # http://localhost:4200
```

Sign-in emails sent locally are not delivered: open them in the local inbox at http://localhost:54324.

```bash
npm test               # unit tests (Vitest)
npm run test:db        # database security rules (no Docker needed)
npm run build          # production build in dist/baobab/browser
```

## How it is put together

| Folder            | What lives there                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/core/`   | Data models, the list of areas (`regions.ts`), section config (`sections.ts`), filtering logic, content loading, sign-in (`auth.service.ts`), listings storage (`listings-api.ts`) and the saved-area service |
| `src/app/i18n/`   | All interface text (`en.ts`), the `t` pipe and translation service                                                                                                                                            |
| `src/app/layout/` | Header (navigation and area picker) and footer                                                                                                                                                                |
| `src/app/shared/` | Reusable pieces: listing card, area picker, icons, logo                                                                                                                                                       |
| `src/app/pages/`  | One folder per page. Activities, Volunteer and Education share `listings/`. `login/`, `account/` and `admin/` are for organisations and admins                                                                |
| `supabase/`       | Database tables and security rules (`migrations/`), **sample listings** (`seed.sql`), local config and the database tests                                                                                     |
| `public/data/`    | **Sample information articles** as JSON: `information.json`                                                                                                                                                   |

### Content

Listings live in the `listings` table in Supabase; the field types are in `src/app/core/models.ts`. `region` must be an id from `src/app/core/regions.ts` or `"uk-wide"`. Listings with an `endDate` in the past are hidden automatically.

Information articles are still a JSON file, `public/data/information.json`, edited by hand.

### Organisation accounts and moderation

Visitors never need an account. Organisations sign in with an emailed link (no password) to add listings at `/submit` and follow them at `/account`.

- **Every listing is checked before it is published.** New listings, and any change to an existing one, go to the review queue at `/admin` as _Waiting for review_. An admin approves or rejects them; a rejection can include a reason that the organisation sees.
- **Trusted organisations** skip the queue: their listings are published straight away.
- **Limits:** an organisation can have at most 10 listings waiting for review. The form also has a hidden field that catches spam bots.

These rules are enforced by the database's row-level security (`supabase/migrations/`), not by the website, so they hold even if someone calls the API directly. `npm run test:db` checks them.

**Admins** are managed from the bottom of the `/admin` page: an admin can add someone by email (they must have signed in once) or remove another admin. An admin can't remove themselves, so there is always at least one.

The first admin, and trusted status, are set by hand in the Supabase dashboard's SQL editor, after the person has signed in once:

```sql
-- Make the first admin
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'name@example.org');

-- Publish an organisation's listings without review
update public.profiles set trusted = true
where id = (select id from auth.users where email = 'name@example.org');
```

The public pages load listings with a plain request to Supabase's REST API. The Supabase SDK is only downloaded by organisations and admins, to keep the site light for visitors on mobile data.

### Areas

Users pick an area from a list; the choice is saved in `localStorage` on their device only. A chosen area shows its own listings plus UK-wide/online ones. Add areas in `src/app/core/regions.ts`.

### Adding a language

No interface text is hard-coded in templates; it all comes from `src/app/i18n/en.ts` through the `t` pipe.

1. Copy `en.ts` to e.g. `ar.ts` and translate the values. Keep the keys and any `{placeholders}`. Missing keys fall back to English.
2. Register it in `src/app/i18n/languages.ts` with `dir: 'rtl'` for right-to-left languages. The page's `lang` and `dir` attributes update automatically, and styles use logical properties so layouts mirror.
3. Add a language switcher that calls `TranslationService.setLanguage(code)`.

Listing and article content in `public/data/` is not translated by this mechanism.

## Design

- **Palette:** clean and calming, with a little playfulness: forest and moss greens on a warm linen background, lifted by terracotta and apricot. The tokens are at the top of `src/styles.scss`. Each colour's role and contrast ratio is in `WEBSITE_SPEC.md` §5. Every text and background pairing must meet WCAG AA, so recheck contrast if you change a colour.
- **Font:** Nunito, self-hosted via `@fontsource-variable/nunito`, so no requests go to Google. It falls back to system fonts for other scripts.
- **Accessibility:** skip link, focus moves to the new page after navigation, visible focus rings, labelled form fields with an error summary, `aria-live` result counts, and respect for reduced-motion settings.
- **Privacy:** no analytics or cookies. The only requests outside the site go to Baobab's own Supabase project. Visitors' chosen area is kept on their device; signed-in organisations' sessions are kept in `localStorage`.

## Before launch

- [ ] Replace all sample listings and information articles. Information content must be checked by a qualified immigration adviser.
- [ ] Set the real contact email in `src/app/core/site.ts`.
- [ ] Create the Supabase project (UK or EU region), apply the migration (`npx supabase link`, then `npx supabase db push --remote`; add `--include-seed` only if you want the sample listings), and put its URL and publishable key in `src/app/core/site.ts`.
- [ ] In the Supabase dashboard, set the Site URL and redirect URLs (Authentication → URL Configuration) to the live domain, e.g. `https://baobab.example/**`.
- [ ] Set up an email provider for sign-in emails (Authentication → SMTP). Supabase's built-in sender is only for testing and allows very few emails an hour.
- [ ] Sign in once, then make the first admin with SQL (see above). Add any other admins from `/admin`.
- [ ] Choose hosting. Any static host works; configure it to serve `index.html` for unknown routes.
