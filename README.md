# Notice Sheet Editor

A church notice sheet editor built with **Astro** + **Vue 3**, producing a print-ready A4 landscape sheet with live preview and Word export.

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:4321](http://localhost:4321).

## Project Structure

```
src/
├── components/
│   ├── EditorSidebar.vue      # Sidebar with tabs, print & export buttons
│   ├── SheetPreview.vue       # Scaled A4 live preview (two halves + cut line)
│   ├── NoticeSheetContent.vue # The actual printable sheet content
│   ├── TabDetails.vue         # Church / service details form
│   ├── TabVerse.vue           # Bible verse form
│   ├── TabEvents.vue          # Week-ahead events editor
│   └── TabNotices.vue         # Notice blocks editor
├── composables/
│   └── useWordExport.ts       # Word (.docx) export logic via docx npm package
├── layouts/
│   └── Layout.astro           # HTML shell, Google Fonts
├── pages/
│   └── index.astro            # Entry point, global styles, print styles
└── store.ts                   # Shared reactive state (Vue reactive/ref)
```

## Features

- **Live preview** — edits appear instantly on the scaled A4 sheet
- **Smart notice placement** — notices fill the left column first, then the space under the Week Ahead box; anything that still won't fit is flagged (and shown per-notice in the Notices tab)
- **Sermon notes page** — page 2 repeats the sermon titles and texts with ruled lines for notes (preview, print and Word)
- **Two-up layout** — two identical halves separated by a dashed cut line, ready to fold
- **Print / PDF** — browser print dialog, A4 landscape, sidebar hidden
- **Export Word** — generates a `.docx` laid out like the preview and embeds the local QR and church photos. Word uses the same Playfair Display and Crimson Pro fonts as the preview; install both fonts on the computer opening the document to prevent font substitution.
- **Saved default notices** — save notices as reusable presets in this browser, then add them from the Notices tab dropdown.
- **Advanced notices** — edit calendar notices or add custom dated notices in the Events tab.
- **Tailwind CSS** — custom `forest` and `parch` colour palettes

## Scripts

| Command          | Action                       |
|-----------------|------------------------------|
| `npm run dev`   | Start dev server at port 4321 |
| `npm run build` | Production build to `dist/`  |
| `npm run preview` | Preview the built site     |
