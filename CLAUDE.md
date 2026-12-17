# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Baobab is a static Angular 21 site that helps refugees and people seeking asylum in the UK find free and low-cost activities, volunteering, education and trusted information. The product spec is in `WEBSITE_SPEC.md`, and the README covers content editing, areas, languages and the pre-launch checklist.

## Commands

Requires Node 20.19+. The local backend needs Docker (see README for first-time setup).

```bash
npx supabase start                          # local Supabase: API :54321, studio :54323, email inbox :54324
npx supabase db reset                       # re-apply supabase/migrations + seed.sql
npm start                                   # dev server on http://localhost:4200
npm run build                               # production build -> dist/baobab/browser
npm run test:db                             # RLS/security checks on the migrations in PGlite (no Docker)
npm test                                    # Vitest via @angular/build:unit-test (watch mode in a TTY)
npx ng test --watch=false                   # single run
npx ng test --watch=false --include src/app/core/listing-filter.spec.ts   # one spec file (or a directory)
npx ng test --watch=false --filter '^ListingsPage'                        # by suite/test name regex
npx prettier --write <file>                 # formatting (no ESLint configured)
```

Tests run in jsdom, and startup takes about a minute on this machine, so prefer `--include` when iterating. A project hook in `.claude/settings.json` runs Prettier on every file Claude writes or edits.

## Architecture

- **Supabase backend.** Listings and organisation profiles live in Postgres (`supabase/migrations/`); information articles are still JSON in `public/data/information.json`. `core/content.service.ts` is what pages use for public content (cached with `shareReplay`, `clearListings()` after a publish). Only `core/auth.service.ts` and `core/listings-api.ts` talk to Supabase, so specs fake those two (`src/testing/fakes.ts`) rather than the client.
- **The Supabase SDK is lazy-loaded.** `SUPABASE` in `core/supabase.ts` is a loader function, not a client. Public listings are fetched with plain `HttpClient` against `/rest/v1/listings` (`ListingsApi.approved`), so visitors never download the SDK; `AuthService` only loads it on organisation/admin pages or when `mayHaveSession()` finds a stored session. Don't import `@supabase/supabase-js` values (only `import type`) outside `supabase.ts`, or the SDK lands in the initial bundle.
- **Moderation is enforced in the database, not the UI.** RLS policies, column grants and the `moderate_listing()` trigger make non-admin writes `pending` (or `approved` for `profiles.trusted`), stop self-promotion, and cap pending listings at 10 (raised with hint `rate_limit`, mapped to `ApiError` in `ListingsApi`). `authGuard`/`adminGuard` only decide which pages show. When changing a migration, extend `supabase/tests/rls.test.mjs` and run `npm run test:db`. Column names are snake_case; `core/listing-mapper.ts` converts to the camelCase `Listing` model.
- **Three sections, one page component.** Activities, Volunteer and Education are all served by `pages/listings/ListingsPage`. The route passes `data: { type }`, which binds to the `type` input via `withComponentInputBinding()`. The URL path and the `ListingType` differ for one section: `/volunteer` maps to `volunteering`. Per-section config (path, icon, category ids) lives in `core/sections.ts` (`SECTIONS`) and is shared by the listing pages, the home tiles and the submit form. To add a category, update `SECTIONS` and add its label under `categories.<type>.<id>` in `i18n/en.ts`.
- **Filtering is a pure function.** `core/listing-filter.ts` `filterListings()` hides listings whose `endDate` has passed, matches the region (a chosen area shows its own listings plus `uk-wide`, and no area shows everything), applies the category, cost and free-text filters, then sorts by `startDate` and title. Keep the filtering logic here, where it's unit-tested, not in components.
- **State uses signals, and the app is zoneless** (no zone.js). Components use `ChangeDetectionStrategy.OnPush`, `signal`/`computed`/`input`, and `toSignal` for HTTP. `core/location.service.ts` holds the chosen region in a signal persisted to `localStorage` (`baobab.region`), and validates ids against `core/regions.ts`.
- **All UI text comes from `i18n/en.ts`.** Templates use the impure `t` pipe (`{{ 'nav.home' | t }}`, with `{placeholders}` as params). Never hard-code user-facing strings. Missing keys fall back to English, then to the key itself. Route `title`s are translation keys, which `i18n/title-strategy.ts` turns into "X | Baobab". New languages are registered in `i18n/languages.ts` with `dir`. `<html lang dir>` updates automatically, so styles must use logical properties (`margin-inline-start`, etc.) to mirror correctly in right-to-left languages.
- **Theming.** Design tokens are at the top of `src/styles.scss`. Each section has a `.theme-<type>` class that sets `--theme-*` custom properties, and `ListingsPage` applies it through a host binding. Text and background colour pairings must keep WCAG AA contrast.
- **Organisation flow.** `/login` (magic link; `?next=` is passed through `safePath()` to prevent open redirects), `/account` (own listings with status, org name), `/submit` (form → preview → send; `?edit=<id>` edits an own listing; hidden `website` honeypot), `/admin` (approve/reject queue). Forms use reactive `FormGroup`s — a bare `[formControl]` inside `<form>` won't fire `ngSubmit`.

## Delegating small tasks

To keep costs down, hand small, mechanical changes to the `quick-edit` subagent (`.claude/agents/quick-edit.md`, runs on Haiku). These include rewording text, fixing typos, renames, doc updates and small refactors that are already decided. Give it the exact change you want. Do the work yourself if it needs design, debugging, or changes to migrations, RLS or auth.

## Constraints

- No analytics, cookies or third-party requests beyond the site's own Supabase project: the Nunito font is self-hosted via `@fontsource-variable/nunito`.
- Accessibility features are deliberate: the skip link, focus moving on navigation, `aria-live` result counts, the form error summary and reduced-motion support. Preserve them when changing layouts or pages.
- Production budgets in `angular.json`: component styles warn at 4 kB and error at 8 kB. The initial bundle warns at 500 kB (it is ~340 kB; the lazy SDK is why).
- Listing `region` values must be an id from `core/regions.ts` or `"uk-wide"`. Dates are ISO `yyyy-mm-dd` strings.
