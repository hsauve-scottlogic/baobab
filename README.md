# Baobab

A website for refugees and people seeking asylum in the UK, and the people who support them, to find free and low-cost activities, volunteering, education and trusted information near them.

See [WEBSITE_SPEC.md](WEBSITE_SPEC.md) for the product spec.

## Running it

Needs Node 20.19+ (Angular 21).

```bash
npm install
npm start        # http://localhost:4200
npm test         # unit tests (Vitest)
npm run build    # production build in dist/baobab/browser
```

## How it is put together

| Folder | What lives there |
| --- | --- |
| `src/app/core/` | Data models, the list of areas (`regions.ts`), section config (`sections.ts`), filtering logic, content loading and the saved-area service |
| `src/app/i18n/` | All interface text (`en.ts`), the `t` pipe and translation service |
| `src/app/layout/` | Header (navigation and area picker) and footer |
| `src/app/shared/` | Reusable pieces: listing card, area picker, icons, logo |
| `src/app/pages/` | One folder per page. Activities, Volunteer and Education share `listings/` |
| `public/data/` | **Sample content** as JSON: `activities.json`, `volunteering.json`, `education.json`, `information.json` |

### Content

v1 has no backend. Listings and information articles are JSON files in `public/data/`, and the field types are in `src/app/core/models.ts`. To add a listing, add an object to the right file. `region` must be an id from `src/app/core/regions.ts` or `"uk-wide"`. Listings with an `endDate` in the past are hidden automatically.

To move to a real API or CMS later, change the URLs in `src/app/core/content.service.ts`. The pages do not need to change.

The "Add a listing" form validates and previews a listing but **does not send it anywhere yet**. The page tells users this.

### Areas

Users pick an area from a list; the choice is saved in `localStorage` on their device only. A chosen area shows its own listings plus UK-wide/online ones. Add areas in `src/app/core/regions.ts`.

### Adding a language

No interface text is hard-coded in templates; it all comes from `src/app/i18n/en.ts` through the `t` pipe.

1. Copy `en.ts` to e.g. `ar.ts` and translate the values. Keep the keys and any `{placeholders}`. Missing keys fall back to English.
2. Register it in `src/app/i18n/languages.ts` with `dir: 'rtl'` for right-to-left languages. The page's `lang` and `dir` attributes update automatically, and styles use logical properties so layouts mirror.
3. Add a language switcher that calls `TranslationService.setLanguage(code)`.

Listing and article content in `public/data/` is not translated by this mechanism.

## Design

- **Palette:** warm cream background, deep teal as the calm anchor colour, and each section with its own colour: clay for Activities, leaf green for Volunteer, teal for Education and plum for Information. Sun yellow is used for highlights. Every text and background pairing meets WCAG AA contrast. The tokens are at the top of `src/styles.scss`.
- **Font:** Nunito, self-hosted via `@fontsource-variable/nunito`, so no requests go to Google. It falls back to system fonts for other scripts.
- **Accessibility:** skip link, focus moves to the new page after navigation, visible focus rings, labelled form fields with an error summary, `aria-live` result counts, and respect for reduced-motion settings.
- **Privacy:** no analytics, cookies or third-party requests.

## Before launch

- [ ] Replace all sample listings and information articles. Information content must be checked by a qualified immigration adviser.
- [ ] Set the real contact email in `src/app/core/site.ts`.
- [ ] Decide how submitted listings are stored and moderated.
- [ ] Choose hosting. Any static host works; configure it to serve `index.html` for unknown routes.
