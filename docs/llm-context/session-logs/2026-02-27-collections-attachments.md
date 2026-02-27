# Session: Collections + Attachments schema and UI

**Date:** 2026-02-27
**Model:** Claude Opus 4.6

---

## Goal

Replace the flat `images` array with named `collections` (groups of images) and add an `attachments` field for non-image media (pdf, video, audio, link) with optional thumbnails. Update the UI to render both.

## Schema changes

### `collections` (replaces `images`)

```yaml
collections:
  - name: "Drawings"
    images:
      - url: "/img/drawing-01.jpg"
        caption: "Ink study"
  - name: "Sketchbook"
    images:
      - url: "/img/sketch-01.jpg"
        caption: "March pages"
```

Each collection renders as its own section with a heading and image grid. The old `images` field still works as a fallback — rendered as a single unnamed "Work" section.

### `attachments` (new)

```yaml
attachments:
  - title: "Exhibition catalogue"
    url: "/pdf/catalogue-2014.pdf"
    type: pdf            # pdf | video | audio | link
    thumbnail: "/img/catalogue-cover.jpg"   # optional
  - title: "Review in Morgunblaðið"
    url: "https://..."
    type: link
```

Attachments with `thumbnail` open in the lightbox with a download/open link. Without thumbnail, they render as text link rows with a type label.

## Files changed

### `src/App.jsx`

- **`Lightbox`** — Added `linkUrl` and `linkLabel` support on the image object. When present, renders a button below the caption that links to the attachment URL.
- **`AttachmentList`** (new component, ~70 lines) — Renders `data.attachments`. Thumbnail items are clickable image+text rows opening lightbox. Non-thumbnail items are text link rows with type labels (PDF, VIDEO, AUDIO, LINK).
- **`YearView`** — Replaced the single `images` section with collection iteration. Each collection gets its own `SectionLabel` + `ImageGrid`. Falls back to old `data.images` for backward compat. Added attachments section between collections and exhibitions.
- **`OverviewGrid`** — Cover fallback chain updated: `cover` → `collections[0].images[0].url` → `images[0].url`.

### `public/years/2014.md`

Migrated to new schema:
- `images` replaced with two `collections`: "Drawings" (2 images), "Installation" (2 images)
- Added 3 test `attachments`: PDF with thumbnail, video link, plain link
- All other fields unchanged

### `CLAUDE.md`

- Updated schema template to show `collections` and `attachments`
- Added explanations for both new fields
- Updated project structure to reflect current single-file layout
- Corrected `gray-matter` → `js-yaml` in stack
- Updated current status checklist

## Rendering order in YearView

1. Year heading + category pills
2. Reflection text
3. Collections (each with heading + image grid)
4. Attachments (mixed list with type labels)
5. Exhibitions
6. Releases

## Backward compatibility

- Old `images` field still renders as a single "Work" section when no `collections` are present
- No migration required for existing year files — they continue to work as-is
- All new fields are optional per project convention

## Not done / out of scope

- Components still live in a single `App.jsx` file (splitting is a separate task)
- No real year MDs migrated beyond the 2014 test fixture
- No type-grouped rendering for attachments (renders as single mixed list)
