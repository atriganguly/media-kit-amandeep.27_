# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Copilot, etc.) working in this repo.

## What this is
A static, single-page influencer media kit. React 19 + TypeScript + Vite + Tailwind CSS 3.4. It is hosted on **GitHub Pages** and built by **GitHub Actions**. There is no backend, database or server, and none may be added. A canonical A4 vector PDF (`media-kit.pdf`) and a link-preview image (`og-image.png`) are generated in CI by headless Chromium (Playwright).

## Commands
| Command | Purpose |
|---|---|
| `npm ci` / `npm install` | Install deps (Node >= 22.18, see `.nvmrc`) |
| `npm run dev` | Dev server |
| `npm run typecheck` | `tsc -b`, which also validates `kit.data.json` against `MediaKitData` |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run generate:pdf` | Needs `dist/` and `npx playwright install chromium`. Writes `dist/media-kit.pdf` and `dist/og-image.png` |
| `npm run generate:previews` | Needs `dist/`. Renders every design's sample kit (`?preview=<id>`) to `dist/previews/<id>.pdf`, plus palette variants (`<id>--<palette>.pdf`), and prints page counts. Options: `--only=<ids>`, `--no-palettes`, `--dist=<dir>` |
| `npm run build:full` | build + PDF |
| `npm run check:launch` | Detects demo/placeholder content (see below) |
| `npm run check:data` | Validates `kit.data.json`: unique ids, references, ranges, local images |
| `npm test` | Dependency-free `node --test` suite (CI runs it too) |

Verify changes with `npm run build`, then `npm run generate:pdf` and look at the PDF.

## Rules
1. **All content lives in `src/data/kit.data.json`.** Never hardcode creator names, numbers, URLs or copy in components or `index.html`. Section headings and small labels belong to the design and live in `src/templates/<id>/copy.ts`. `<head>` tags (title, OG, favicon, theme-color, `<html data-template>`, noindex) are injected from the JSON and the active design's meta by the `kit-head-meta` plugin in `vite.config.ts`.
2. **Types:** `src/types/mediaKit.ts` mirrors the JSON. `App.tsx` uses a typed assignment, not `as`. Keep it that way so a typo in the JSON fails the build. Vertical ids and tiers are plain strings; `'all'` is reserved (`ALL_VERTICALS`).
3. **Print/PDF is a first-class output.**
   - `tailwind.config.js` maps `sm`/`md`/`lg` to `(min-width) , print`, so the PDF gets the desktop layout. Do not undo this.
   - Use `.no-print` for interactive chrome, `.print-only` for print-only content, `.avoid-break` on cards, `.section-head` on section headings, `.page-break-before` for forced breaks (all in `src/styles/print.css`).
   - After any layout change, regenerate the PDF and inspect every page (no orphaned headings, no split cards).
4. **GitHub Pages is a sub-path site** (`/<repo>/`). Keep `base: './'` and use relative URLs. Never use root-absolute paths such as `/img.png`. Put self-hosted assets in `public/` and reference them relatively.
5. **Everything shipped is public.** The repo and the bundle are readable by anyone. Do not commit secrets, private rates, personal phone numbers or anything not meant for the public. `VITE_*` env vars are embedded in the bundle. The rate "kill-switch" (`pricing.defaultPublicVisible`, `?rates=`, optional remote flag) is only a presentation toggle, not access control.
6. **Fonts are self-hosted** via `@fontsource/*` (imported in `src/main.tsx`). Do not add Google Fonts or other CDN links (privacy, and the PDF build must be deterministic).
7. **Demo mode:** `meta.demoMode: true` shows a ribbon, adds `noindex`, and makes `check:launch` warn. When set to `false`, CI fails if placeholder content (Unsplash images, `elenavance`, fictional phone, placeholder Gist) remains. Follow `LAUNCH_CHECKLIST.md`.
8. Keep dependencies minimal. Tailwind stays on v3.4 unless a migration is requested.
9. **Admin editor (`src/admin/`)** is a lazy-loaded, `no-print` in-page editor that commits `src/data/kit.data.json` and `public/images/` to GitHub from the browser (Git Data API). `ADMIN_KEY` (build-time env / repo secret, **not** `VITE_`-prefixed) is embedded only as a salted PBKDF2 hash and is a UI gate, not access control; real write protection is the fine-grained GitHub token (Contents: read/write) the admin pastes, kept in memory only. Never persist the token, never add a backend, and keep the UI out of print/PDF. The editor only commits paths `src/data/kit.data.json` and `public/images/*` (enforced in `src/admin/lib/github.ts`). Without `ADMIN_KEY` the UI is not shown. The editor is for non-technical creators: all visible copy stays plain-language (no JSON, token, commit, branch, repo, GitHub), field labels come from `src/admin/lib/friendly.ts`, and placeholder rules live in `scripts/launch-rules.ts`, shared by `check:launch` and the editor, which blocks Go live while demo content remains and demo mode is off.
10. **Templates (designs)** live in `src/templates/`. A design = theme tokens (`theme.css`, scoped to `html[data-template="<id>"]`, with the print block repeating the selector) + `Layout.tsx` (composition and section order; state stays in `KitView`) + `copy.ts` (headings) + `demo.json` (complete sample kit) + `meta.ts` (pure data: label, colours, QR colours, markers, optional extension defaults/validation/labels). Register it in `src/templates/meta.ts` and `registry.tsx`, and import its CSS in `main.tsx`. `meta.ts` also sets `niche` (plain words, shown in the picker) and optionally `palettes` (wine palette ids, first = default) and `pages` (page names). Designs: `editorial`, `bold`, `clean`, `maison`, `hearth`, `kindred`.
    - The chosen design is `meta.template` in `kit.data.json`; the editor's commit allowlist is unchanged. All designs share the core `MediaKitData`; extra fields go under `templateData.<id>` (typed in `src/templates/schemas.ts`), must be fully populated (non-empty arrays, existing image key names), and default to empty so switching never invents claims.
    - `meta.ts` files must stay importable from Node (use `import type`, `.ts` extensions, JSON with `with { type: 'json' }`).
    - Switching (`src/admin/lib/templates.ts`): demo mode off changes only the design and keeps all creator data and other designs' blocks; demo mode on replaces content with the new design's demo (keeping `liveUrl`, `pdfFileName`, `canonicalPdfPath`). Demo images stay remote URLs; never ship demo files in `public/`.
    - **Shared extra pages**: `expanded` (story, more numbers, growth, testimonials, process, FAQs, recognition, content wall) is shared core data, not `templateData`. Defaults and `resolveExpanded()` live in `src/data/expanded.ts`; blank items are hidden. Follow the editor-safe shape rules in `docs/DATA_AND_EDITOR.md` (every key present, lists start with one item, no enums/null, photos by key name incl. `avatar`). The editor normalises older kits/drafts (`normalizeKit`), stores drafts under a versioned key, and keeps newer keys of the live file when going live.
    - **Palettes**: `meta.palette` picks a wine palette (`src/templates/palettes.ts`, mirrored by `palettes.css` on `html[data-palette]`) for designs that offer it. `data-palette` is stamped by `kit-head-meta` and synced in `App.tsx`; theme-color, favicon and QR follow the palette (`kitColors`). Switching keeps an offered palette, else uses the new default. Preview with `?preview=<id>&palette=<pid>`.
    - **Motion**: every animation must render final content with `<html data-motion="off">`, `prefers-reduced-motion: reduce` and in print (the PDF script sets both). Never hide content by default (opacity 0) without a print/motion-off override, and never lazy-load images needed in the PDF.
    - **Instagram embeds**: only links parsed by `parseInstagramUrl` (`src/utils/instagram.ts`); never accept or render pasted embed HTML or load `embed.js`. An Instagram post is drawn as the design's photo tile (`image` = optional cover) and plays in an on-page pop-up; the iframe exists only while that is open, is `.no-print` (the PDF script fails if one is visible in print), and posts without a cover print a static card. Sticky navigation carries `no-og` so the OG image hides only it.
    - Each design's demo persona is detected by `scripts/launch-rules.ts` automatically (derived from `demo.json`); add `markers` only for extra patterns. QR colours must pass the 7:1 contrast test. New designs need the registry tests green plus a reviewed `generate:previews` PDF.

## Deploy flow
Push to `main` -> `.github/workflows/deploy.yml`: `npm ci` -> `check:data` -> `npm test` -> `check:launch` -> `build` (with `VITE_SITE_URL` from `configure-pages`) -> Chromium PDF + OG image -> upload `dist/` -> deploy to Pages. Pull requests run `.github/workflows/ci.yml` (same checks, build + PDF, uploaded as a downloadable artifact). Pages must be set to Settings -> Pages -> Source: **GitHub Actions**.
