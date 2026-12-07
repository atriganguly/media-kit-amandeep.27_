# Selectable template system: plan

Status: implemented and merged into `main` (PRs 12 and 13). Kept as a record of the design decisions; the current rules are in AGENTS.md and [DATA_AND_EDITOR.md](DATA_AND_EDITOR.md).

## 1. Goal and rules it must respect
A **template** = theme (colours, fonts, print tokens) + layout (which sections, in what order) + template-owned copy (section headings) + demo data. The creator picks one in the editor.

- Demo mode **off**: switching only changes the design. No creator data changes.
- Demo mode **on**: switching replaces the content with the new template's demo data.
- No architecture change: still static, no backend, `kit.data.json` stays the single content file, the editor still commits only `src/data/kit.data.json` and `public/images/*` (AGENTS.md rule 9; allowlist in `src/admin/lib/github.ts:32-33` is **not** widened).

## 2. Audit findings that drive the design
| # | Finding | Consequence |
|---|---|---|
| 1 | Colours are already CSS variables (`index.css:5-12`, `print.css:7-14`) wired into Tailwind (`tailwind.config.js:15-24`). | Theme = swap variables. No component restyle for colours. |
| 2 | Fonts are hardcoded names in `tailwind.config.js:25-29`, imports in `main.tsx:1-11`. | Move family names to CSS variables; bundle all template fonts (rule 6: no CDN). Browsers only fetch fonts that are used. |
| 3 | Layout and section order are hardcoded in `App.tsx:119-160`. | Extract to a per-template `Layout`. State logic in `KitView` stays shared. |
| 4 | Section headings are hardcoded in components (e.g. `AudienceIntelligence.tsx:110`, `CollaborationRates.tsx:58`, `TopUtilityBar.tsx:39`, `BookingFooter.tsx:93`, `FormatPerformance.tsx:28`). | Move to template-owned `copy`, defaults equal to today's strings. |
| 5 | Other hardcodes: `index.html:6` theme-color, `vite.config.ts:51` favicon colours, `BookingFooter.tsx:86-87` QR colours, `text-white`/`bg-white` in a few places. | Template meta feeds head plugin and QR colours (with a contrast check); add `--accent-contrast` token. |
| 6 | One schema (`MediaKitData`, `mediaKit.ts:88-128`) is enforced by a typed import (`App.tsx:18`), `validate-kit.ts`, the head plugin, `vcard.ts`, tests, editor labels. | **Core + extensions.** The current schema becomes the shared *core* (unchanged). Templates may add their own typed block under `templateData.<id>`. Consumers that only need core (head plugin, vcard, check-data) stay untouched. See 3.1. |
| 7 | The editor can only commit `kit.data.json`. | The chosen template id must live in `kit.data.json` as `meta.template`. Template code ships in the repo. |
| 8 | `launch-rules.ts` markers are hardcoded to the Elena Vance demo; `launchBlocks` only blocks when `demoMode === false`. | A new demo persona would go live undetected. Derive markers from every template's demo data. |
| 9 | Editor `TreeEditor` shows every key as a field and cannot add keys (`jsonTree.ts`, "Add another" clones item 0). | `meta.template` must be hidden from the tree and edited via a new Design tab. |
| 10 | `KitView` `useState` initialisers capture package/usage ids once (`App.tsx:54-63`). | After a demo-on switch ids change; add a stale-id guard. |
| 11 | No local demo images exist (`public/images/` absent); all demo images are Unsplash URLs. | Templates keep remote demo images, so a switch never touches `public/images/` and the existing `unsplash.com` marker still works. Rule: templates must not ship demo files into `public/`. |
| 12 | CI validates only the shipped JSON; PDF checks only the active template. | Add a registry test covering every template's demo, and a way to render each template for PDF inspection. |
| 13 | Draft in localStorage (`mkbp-admin-draft`) has no version. | Safe with one shared schema; no change needed. |
| 14 | Admin copy test bans developer words (`tests/admin-friendly.test.ts:5-8`: json, token, commit, repo, branch, schema, array...). | New UI copy must say "design", never "template file"/"JSON"; add labels to `friendly.ts`. |

## 3. Design

### 3.1 Data: core + per-template extensions
- Core = today's `MediaKitData` fields, unchanged. Add `meta.template?: string` (optional, default `editorial`, so existing files still typecheck). Unknown id: validator error plus runtime fallback to default.
- Extensions: optional `templateData?: TemplateDataMap` where `TemplateDataMap = { editorial?: EditorialData; <id>?: <Id>Data }`. Each template exports its extension type and `defaults` from `src/templates/<id>/schema.ts` (pure types/data), and `mediaKit.ts` composes the map from them, so `App.tsx:18` typed assignment still fails the build on a typo.
- A template reads core freely and only its own block; it must render sensibly when its block is absent (falls back to `defaults`).
- **Editor-safe extension rules** (the tree editor cannot add keys and "Add another" clones item 0, `jsonTree.ts:123-134`): extension blocks are fully populated objects; arrays are non-empty in `defaults`; images use the existing image key names (`image`, `imageUrl`, `logo`, `heroImage`) and `./images/x` form, so picker, deletion protection and existence checks keep working.
- Per-template validation: `validateExtension(ext, ctx)` exported by each template, run by `validateKit` for the **active** template only. Blocks for inactive or unknown template ids are kept untouched (warning for unknown ids, never an error).
- Editor labels: each template contributes a label map for its extension keys, merged into `friendly.ts` (parent-scoped under `templateData.<id>`), still subject to the banned-word test.

### 3.2 Files
```
src/templates/
  meta.ts            pure data, no React/CSS (importable by vite.config + scripts + tests)
                     { id, label, description, themeColor, faviconBg, faviconFg, swatch[], fonts[], demo, markers }
  registry.tsx       id -> { meta, Layout, copy }, DEFAULT_TEMPLATE_ID, getTemplate(id)
  context.tsx        TemplateProvider + useTemplateCopy()
  editorial/         today's design, extracted unchanged (index.tsx Layout, theme.css, demo.json, copy)
  <second>/ <third>/ new designs, same shape
```
- `src/data/kit.data.json` remains the live content file and starts as a copy of `editorial/demo.json` plus `meta.template: "editorial"`.
- `demo.json` is typed as `MediaKitData` (typed import, so typos fail the build).

### 3.3 Theme
- `:root` keeps today's tokens (editorial = default, zero risk). Add `--font-serif/sans/mono`, `--accent-contrast`.
- Other templates override under `html[data-template="id"]`. **Print overrides must repeat the selector inside `@media print`** because `html[data-template]` (0,1,1) outranks the `:root` rule in `print.css` (0,1,0).
- `<html data-template>` is set at build time by the `kit-head-meta` plugin (no flash, deterministic PDF) and updated by an effect in `App` for live preview.
- Plugin also injects `theme-color` and favicon colours from template meta (replace `index.html:6` value with plugin output).
- Tailwind `fontFamily` becomes `var(--font-*)` with the current stacks as fallback.
- Constraints kept: `sm/md/lg` + `print` screens untouched; `.no-print/.print-only/.avoid-break/.section-head/.page-break-before` reused by every layout.

### 3.4 Layout and copy
- `App.tsx`: `KitView` keeps all state; resolves `getTemplate(kitData.meta.template)`, wraps in `TemplateProvider`, renders `<template.Layout {...sharedProps}/>`.
- `editorial/Layout` = the current JSX moved verbatim. Section components read headings through `useTemplateCopy()` whose editorial values equal today's literals.
- New templates reuse the section components where sensible and may supply their own.
- Guard: package/usage/exclusivity ids re-validated against current data; fall back to defaults when stale.

### 3.5 Switching (pure, unit-tested): `src/admin/lib/templates.ts`
`switchTemplate(doc, nextId): doc`
- Unknown id: throw. Same id: return doc.
- `meta.demoMode !== true` (off or missing): set `meta.template = nextId`; if `templateData[nextId]` is missing, add it from that template's `defaults`; if present but incomplete, fill only missing keys (never overwrite creator values). All core fields and every other template's block stay untouched, so switching back restores earlier work.
- `meta.demoMode === true`: return `structuredClone(templates[nextId].demo)` (core + its own block) with `meta.template = nextId`, `meta.demoMode = true`, and keep site plumbing from the current doc: `meta.liveUrl`, `meta.pdfFileName`, `meta.canonicalPdfPath` (the head plugin throws without a valid `liveUrl`, `vite.config.ts:28-32`). Other templates' blocks are dropped (this is the "reset").
- Missing/non-boolean `demoMode` is treated as "real data" (safe direction: never wipes).
- Newly added extension fields start as template defaults, which may be demo-flavoured text: their strings must be neutral/empty-safe, or carry a marker so the launch gate flags them while `demoMode:false`.

### 3.6 Editor UI
- New **Design** tab between Edit and Photos in `AdminHost.tsx` (`TABS`), panel stays mounted like the others.
- Cards: name, one-line description, colour swatch + font sample (from meta; no screenshots, no image files). Current design marked "In use".
- Click applies instantly to the live preview (existing `onDraftChange` path); nothing is saved until Go live (same flow as today; commit message unchanged).
- Demo mode on: confirm dialog, plain language: "Switching designs replaces your sample content with this design's sample content." Demo mode off: no dialog, short note "Your content stays exactly as it is."
- `meta.template` and the **inactive** templates' `templateData` blocks are hidden from `TreeEditor` (small `HIDDEN_PATHS` helper, computed from the active id); the active template's block appears under a friendly heading (e.g. "Design-specific details"). Labels added in `friendly.ts`.
- First-time users: same tab, demo mode on by default, so they can freely try designs before writing anything.

### 3.7 Validation and launch safety
- `validate-kit.ts`: error if `meta.template` is set and not in the registry; run the active template's `validateExtension`; walk `templateData` for image-key fields so existence checks cover extension images (today only fixed paths, `validate-kit.ts:207-214`); warn on unknown `templateData` ids.
- QR: each template's meta declares `qr: { fg, bg }`; `BookingFooter` reads it from the template context. Registry test enforces fg darker than bg with WCAG contrast >= 7:1 (stays scannable, and prints correctly).
- `launch-rules.ts`: markers = existing static list (moved into editorial meta) + auto-derived from every template's demo (`creator.fullName`, `handle`, `contact.phoneDisplay`, `managerName`, `bookingEmail`, case-study brand names) + `unsplash.com`. Gate semantics unchanged. Consequence to document: a creator who truly shares a demo brand/name is flagged, as today.
- `check-data.ts` unchanged apart from the above.

## 4. Phases (each ends with `npm run typecheck && npm test`; layout phases also `npm run build && npm run generate:pdf` and page-by-page PDF review)
1. **Foundation, zero visual change.** Add `meta.template` type, `src/templates/*`, move editorial into it, font/contrast CSS variables, `data-template` attr plugin, copy context, stale-id guard. Acceptance: editorial PDF and page pixel-identical to `main`; all existing tests pass unchanged.
2. **Switching logic + guards.** `templateData` type map, `switchTemplate` (incl. fill-missing defaults), per-template `validateExtension`, image walk over `templateData`, derived launch markers, QR colours from template meta, tests (below).
3. **Editor Design tab.** Tab, cards, confirm dialog, hidden key, friendly labels, copy-test update.
4. **New templates** (proposed: two, e.g. a bold dark/high-contrast one and a light minimal sans one). Each: theme.css with print overrides, layout, copy, demo.json with its own fictional persona, `markers`. Acceptance per template: build, PDF A4 pages inspected (no orphaned headings or split cards), demo validates, launch gate flags it.
5. **Docs/CI.** Update AGENTS.md (template rules), README, LAUNCH_CHECKLIST. PR CI renders and uploads one PDF per template via a preview override (`?template=<id>` honoured by `App`, applies only design to the committed data).

## 5. Tests to add
- Registry: unique ids; every `demo.json` passes `validateKit` and has `meta.demoMode === true` and `meta.template === id`; valid hex `themeColor`; markers compile.
- `switchTemplate`: demo off keeps all core bytes and every existing `templateData` block, adds only missing defaults for the target, never overwrites; A -> B -> A round trip restores A's block exactly; demo on replaces content, keeps `liveUrl/pdfFileName/canonicalPdfPath`, drops other blocks; unknown id throws; same id no-op; missing `demoMode` keeps data.
- Extensions: every template's `defaults` passes its own `validateExtension`; arrays non-empty; image keys use the allowed names; `validateKit` ignores inactive blocks but flags broken images in any block.
- QR: every template's `qr` pair meets the contrast rule.
- Launch rules: each template's demo is flagged when `demoMode:false`; a real creator doc is not.
- `friendly` banned-word test still passes with new labels; publish-copy test untouched.
- Existing `validate-kit`, `vcard`, `admin-github` (allowlist unchanged) tests unchanged.

## 6. Risks and mitigations
| Risk | Mitigation |
|---|---|
| Editorial regresses during extraction | Phase 1 is a pure move; compare PDF/pixels to `main` before continuing |
| Print specificity bug in new themes | Repeat selector in `@media print`; per-template PDF review is a gate |
| Demo persona goes live undetected | Auto-derived markers + registry test |
| Real creator wiped by a switch | Only `demoMode === true` replaces; missing flag treated as real; confirm dialog; draft is unsaved until Go live and "Start over" restores baseline |
| Stale selected package ids after demo-on switch | Guard in `KitView` |
| Extension data in the tree editor (no add-key, fixed image key names, `friendly.ts` is key-name based and global) | Fully populated blocks, parent-scoped labels, allowed image keys, tests above |
| Orphaned extension blocks accumulate in `kit.data.json` | Intentional (restores work on switch back); only demo-on switch prunes them |
| Extension defaults leak demo-flavoured copy into a real kit | Neutral defaults or markers so the launch gate flags them |
| Bundle size from extra fonts | Only `latin` subsets, only weights actually used; lazy-fetched by the browser |
| Remote demo images unavailable in CI | Pre-existing (`generate-pdf.mjs:81-87`); unchanged |
| Editor overwrites a concurrent remote edit | Fixed later: `src/admin/lib/publishGuard.ts` |

## 7. Decisions I made (change if you disagree)
1. **Core + extensions schema** (confirmed by you): shared core plus typed per-template blocks under `templateData.<id>`; no per-template files.
2. Ship the system plus the extracted editorial template plus two new templates.
3. Demo-on switch keeps `liveUrl`, `pdfFileName`, `canonicalPdfPath`; everything else is replaced.
4. Template choice lives at `meta.template`; no new committed paths.
5. **Template-defined QR colours** (confirmed by you), with a 7:1 contrast guard.

## 8. Out of scope
Fully separate per-template files/schemas, user-uploaded or custom templates, per-creator colour/font pickers, a backend, widening the editor's commit allowlist.
