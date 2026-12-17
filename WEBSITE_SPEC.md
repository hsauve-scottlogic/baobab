# Website Spec: <Project Baobab>

> Fill in what you know and leave the rest blank or write `TBD`. Delete any section that doesn't apply.
> The aim is for someone (or Claude) to be able to build the site from this document alone.

---

## 1. Overview

**One-line summary:**
A website called Baobab designed for refugees and asylum seekers in the UK, as well as the people who work and volunteer with them to easily access information relevant to them.

**Problem / purpose:**
Currently, there is no single website that brings together the local activities offered specifically for refugees and asylum seekers across the UK. Many organisations put on these opportunities: some run free dance classes, cinemas may offer discounted tickets, and community centres often host free events for children during the school holidays. However, refugees and asylum seekers usually only find out about them through the charities that support them, or by word of mouth.

---

## 2. Audience

| Persona                                                                                           | Who they are              | What they want from the site         |
| ------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------ |
| Refugees, asylum seekers, volunteers, charities and potentially governement bodies and solicitors | Found the site via search | Understand what this is in 5 seconds |
|                                                                                                   |                           |                                      |

**Devices to prioritise:** Should be optimized both for mobile and desktop
**Supported browsers:** <!-- e.g. latest 2 versions of Chrome, Firefox, Safari, Edge -->

---

## 3. Scope

### In scope (v1)

- An option to select a location so that users can see localised content
- An Activities page that lists free or cheap activities that local organisations can upload
- A Volunteer page that lists volunteering opportunities uploaded by organisations
- An Education page that lists education opportunities for asylum seekers and refugees from Universities (sanctuary scholarships for instance), local councils etc
- A page regarding important information such as legal changes, accommodation, refugees rights etc
- A simple About page that describes why this website exists, it can have placeholder text for now

### Out of scope / later

- Authentication

---

## 4. Sitemap & Pages

```
/
├── Home
├── About
├── Activities
└── Contact
```

### Page: <Name> TBC

- **URL:** ``
- **Purpose:**
- **Sections (top to bottom):** 1. 2.
- **Primary call to action:**
- **Content source:** ☐ Static / hardcoded ☐ Markdown files ☐ CMS ☐ API
- **Notes / reference sites:**

<!-- Copy the block above for each page -->

---

## 5. Visual Design

**Overall feel (3–5 adjectives):**
Clean, calm, warm and gently playful. Colourful and joyful, but never loud.

**Inspiration / reference sites:**

- https://www.maisonlesgrandschenes.com/
- https://www.designmill.in/
- https://studiobruch.com/
- https://huts.com/

What we like about them: the clean style, and greens and oranges that feel calming while keeping a little playfulness.

- **Branding assets:** ☐ Logo ☐ Brand guidelines ☒ None yet: a baobab mark in the palette below is in `src/app/shared/logo.ts`

### Colour palette

Tokens are defined at the top of `src/styles.scss`. Contrast ratios are WCAG 2 values.

| Role         | Token                 | Hex       | Notes                                                                           |
| ------------ | --------------------- | --------- | ------------------------------------------------------------------------------- |
| Primary      | `--color-forest`      | `#2c5e47` | Links, nav bar, primary buttons, Education. 7.4:1 on surface, white on it 7.5:1 |
| Primary deep | `--color-forest-deep` | `#1c3d2f` | Footer, hero heading                                                            |
| Secondary    | `--color-terracotta`  | `#a6451a` | Activities. 4.9:1 on its tint `#fbe4d5`, white on it 6.0:1                      |
| Secondary    | `--color-moss`        | `#4a6b2b` | Volunteer. 5.2:1 on its tint `#e8efda`                                          |
| Secondary    | `--color-ochre`       | `#8a5612` | Information. 5.2:1 on its tint `#f7ead2`                                        |
| Background   | `--color-bg`          | `#f7f3ea` | Warm linen; cards use `--color-surface` `#fffdf8`                               |
| Text         | `--color-text`        | `#1f2b24` | 13.3:1 on background; muted text `#4f5b52` is 6.4:1                             |
| Accent / CTA | `--color-apricot`     | `#f4a261` | CTA buttons, Free badge, focus ring. Dark text only (7.1:1)                     |

Each section page uses its colour and tint through a `.theme-<type>` class.

**Dark mode:** ☐ Yes ☐ No ☐ Follow system setting

### Typography - TBC

- **Headings:**
- **Body:**
- **Source:** ☐ Google Fonts ☐ Self-hosted ☐ System fonts

### Layout & components - TBC

- **Navigation style:** <!-- top bar, sidebar, hamburger on mobile, sticky? -->
- **Footer contents:**
- **Imagery style:** <!-- photography, illustrations, icons; where will images come from? -->
- **Animation / motion:** <!-- none, subtle transitions, scroll effects -->
- **Key components:** <!-- cards, hero banner, carousel, modals, tabs... -->

**Wireframes / mockups:** <!-- link or attach sketches if you have them -->

---

## 7. Content - TBC

| Page | Copy ready? | Images ready? | Owner |
| ---- | ----------- | ------------- | ----- |
|      | ☐           | ☐             |       |

**Tone of voice:**
**Placeholder content OK for v1?** ☐ Yes ☐ No
**Languages / i18n:**

---

## 8. Technical Requirements - TBC

I don't have a preference but the only languages I know are typescript, python, C~ and Java and I have worked with React and Angular

- **Framework:** <!-- e.g. Angular, React, Astro, plain HTML/CSS -->
- **Styling:** <!-- e.g. SCSS, Tailwind, Angular Material, CSS modules -->
- **Rendering:** ☐ Static (SSG) ☐ Server-side (SSR) ☐ Single-page app (SPA)
- **Backend / API:** <!-- none, serverless functions, existing API, new backend -->
- **Data storage:** <!-- none, database, headless CMS, JSON files -->
- **Authentication:** ☐ None ☐ Required (describe roles)
- **Third-party integrations:** <!-- analytics, maps, payments, email, social embeds -->
- **Hosting / deployment:** <!-- e.g. GitHub Pages, Netlify, Vercel, Azure -->
- **Domain:**
- **Repository / CI:**

---

## 9. Non-Functional Requirements - TBC

- **Accessibility:** <!-- target e.g. WCAG 2.2 AA -->
- **Performance:** <!-- e.g. Lighthouse score ≥ 90, LCP < 2.5s -->
- **SEO:** <!-- meta tags, sitemap.xml, Open Graph images -->
- **Sustainability:** <!-- e.g. page weight budget, low-carbon hosting, minimal JS -->
- **Security & privacy:** <!-- cookie consent, GDPR, form data handling -->
- **Testing:** <!-- unit, e2e, visual regression; which tools -->
