# Archive — Personal Career Timeline

## What this is

A personal, non-public interactive archive of Tór's artistic practice spanning 2000–2026. The purpose is documentation, mapping, and filling in blanks — not a portfolio or public-facing site. Think catalogue raisonné rather than showcase.

Material spans: sketchbooks, artwork documentation, exhibition photography, two university programs, music releases (2011–2020), design work, press clippings, reviews, and writing/poetry. Much of this is already digitised as scans; text exists as `.md` and `.txt` files.

---

## Stack

- **React 19** + **Vite 7**
- **Tailwind CSS 4**
- **js-yaml** — frontmatter parsing for year MD files (custom parser in App.jsx)
- **Media storage** — Backblaze B2 (public bucket, direct URL references in MD frontmatter)
- No CMS. No database. Flat files are the source of truth.

---

## Project structure

```
/
├── public/
│   └── years/                ← one .md file per year, e.g. 2014.md
├── docs/
│   └── llm-context/
│       └── session-logs/     ← per-session changelogs for LLM context
├── src/
│   ├── App.jsx               ← all components currently live here (single file)
│   └── main.jsx
```

**Note:** Components (YearSpine, YearView, OverviewGrid, ImageGrid, Lightbox, CategoryFilter, AttachmentList) are all defined in `App.jsx` — not yet split into separate files.

---

## Data layer

Each year is a single MD file in `public/years/YYYY.md`. Frontmatter is structured, body text is the free-form reflection. Files are fetched at runtime via `fetch()` and parsed with gray-matter.

### Year MD template

```yaml
---
year: 2014
categories:
  - design         # options: design, music, exhibition, university, writing
  - exhibition
exhibitions:
  - title: "Show title"
    venue: "Venue name, City"
releases:
  - title: "Release title"
    url: "https://..."
collections:
  - name: "Drawings"
    images:
      - url: "https://f005.backblazeb2.com/file/bucket/path/image.jpg"
        caption: "Description"
  - name: "Paintings"
    images:
      - url: "https://f005.backblazeb2.com/file/bucket/path/painting.jpg"
        caption: "Description"
attachments:
  - title: "Exhibition catalogue"
    url: "/pdf/catalogue.pdf"
    type: pdf              # pdf | video | audio | link
    thumbnail: "/img/catalogue-cover.jpg"   # optional
  - title: "Studio process"
    url: "https://vimeo.com/..."
    type: video
cover: "https://f005.backblazeb2.com/file/bucket/path/cover.jpg"
---

Free-form reflection text goes here as markdown body.
This is the only place prose lives — keep it honest, not promotional.
```

All fields are optional. A year with no content just renders an "uncatalogued" empty state.

**`collections`** replaces the old flat `images` array. Each collection is a named group of images (e.g. "Drawings", "Sketchbook", "Paintings") rendered as its own section with heading + image grid. The old `images` field still works as a backward-compat fallback (rendered as a single unnamed "Work" section).

**`attachments`** supports non-image media. Types: `pdf`, `video`, `audio`, `link`. If a `thumbnail` is provided, the attachment renders as a clickable image card that opens the lightbox with a download/open link. Without a thumbnail, it renders as a text link row with a type label.

---

## UI

- **Left spine** — vertical list of years 2000–2026. Dot indicates year has content. Active year highlighted with left border.
- **Year view** — large year heading (DM Serif Display), category pills, italic reflection text, collections (named image grids), attachments list, exhibitions list, releases list.
- **Overview grid** — all years as aspect-ratio cells. Cover image if content exists, dimmed otherwise. Used for gap-spotting.
- **Lightbox** — click any image to fullscreen. Escape or click outside to close. Supports optional `linkUrl`/`linkLabel` for attachment thumbnails (shows an "Open"/"Download" button).
- **Top bar** — switches between `year` and `overview` view modes.

### Typography

- **JetBrains Mono** — all UI chrome (nav, labels, meta, category pills)
- **DM Serif Display** — year heading and reflection body text

### Aesthetic

Dark background (`#0d0d0d`). Editorial/archival tone. High contrast. Generous whitespace. No animations, no gradients, no decorative elements. The work is the content.

---

## Agent instructions

When working on this project:

1. **Flat files first** — resist any suggestion to add a database, CMS, or backend. The MD files in `public/years/` are the data layer. Keep it that way.

2. **One component per concern** — keep components small and focused. `YearView` renders a year; it does not fetch data. Fetching lives in `App.jsx` or a dedicated `useYear` hook.

3. **Optional fields everywhere** — every frontmatter field must be treated as optional. Never assume a year MD is complete. Render gracefully with whatever is present.

4. **No external UI libraries** — no shadcn, no Radix, no Headless UI. All components are bespoke. Tailwind utility classes for layout only; visual styling is inline or via CSS variables.

5. **Backblaze URLs are just strings** — images reference Backblaze B2 public URLs directly. No image optimisation pipeline, no Next.js Image component, no proxying. `<img src={url} />` is fine.

6. **Categories are fixed** — the set is `[design, music, exhibition, university, writing]`. Do not make this dynamic or configurable unless explicitly asked.

7. **Preserve the empty state** — years without an MD file are valid and expected. The "not yet catalogued" state is a feature, not a bug. It shows where the gaps are.

8. **No public-facing concerns** — no SEO, no meta tags, no sitemap, no analytics, no auth. This runs locally or on a private server.

9. **When adding features**, check whether the change requires touching the MD schema. If so, note it explicitly — schema changes need to be applied manually to existing year files.

10. **Performance is not a priority** — this is a single-user personal tool. Clarity and maintainability over optimisation.

---

## Current status

- [x] Component structure sketched
- [x] Year MD schema defined
- [x] Runtime MD fetching with js-yaml wired
- [x] YearSpine, YearView, OverviewGrid, ImageGrid, Lightbox, CategoryFilter components drafted
- [x] Vite project initialised (Vite 7, React 19)
- [x] Collections schema — named image groups replacing flat `images` array
- [x] Attachments schema — pdf/video/audio/link with optional thumbnails
- [x] AttachmentList component with lightbox integration
- [x] Lightbox extended with linkUrl/linkLabel support
- [x] OverviewGrid cover fallback updated for collections
- [x] 2014.md migrated to new schema as test fixture
- [ ] Components split into separate files
- [ ] Real year MDs populated (2000–2026)
- [ ] Backblaze bucket set up and image URLs wired in
- [ ] Deployed to private server or local network

---

## Out of scope

- Authentication
- Search
- Public sharing or export
- CMS or admin UI
- Mobile optimisation (desktop-first personal tool)