# Template authoring guide

How to build a design (template) on the shared kit: pages, motion, embeds, charts, palettes, print.
Read `AGENTS.md` first; its rules win. Everything below is importable today.

## 1. Folder anatomy (`src/templates/<id>/`, id matches `/^[a-z][a-z0-9-]*$/`)
| File | Must | Notes |
|---|---|---|
| `meta.ts` | yes | Pure data, Node-importable: `import type`, `.ts` extensions, JSON via `with { type: 'json' }`. Label, description, colours, QR (>= 7:1), swatch, fonts, `demo`, markers, optional extension defaults/labels/validator. |
| `Layout.tsx` | yes | Composition + section order only. State stays in `KitView` (`LayoutProps`). |
| `copy.ts` | yes | Headings and small labels (`TemplateCopy`). Extras: `export const xCopy: TemplateCopy & { pages: {...} } = ...`; import the extras directly in your Layout. Never edit `TemplateCopy` yourself (F1 may add optional fields). |
| `theme.css` | yes | Tokens scoped to `html[data-template="<id>"]`; repeat the selector inside `@media print`. |
| `demo.json` | yes | Complete fictional sample kit, `meta.demoMode: true`, `meta.template: "<id>"`, remote Unsplash images only. |
| `schema.ts` | if extras | Types for `templateData.<id>`; register in `src/templates/schemas.ts`. |
Register in `src/templates/meta.ts` (order = picker order) and `registry.tsx`; CSS import in `main.tsx` (F1 owns it: ask).

## 2. Shared building blocks
```ts
import { KitPage, PageNav, numberPages, filledItems, hasText } from '../../pages';
import { Reveal, CountUp, Marquee, ScrollProgress, Parallax, TiltCard, useInView, imageLoading } from '../../motion';
import { ContentWall, InstagramEmbed, InstagramGlyph, wallItems } from '../../embed';
import { SectionHead, StatTile, AreaChart, Sparkline, BarList, Donut, ScriptAccent } from '../../ui';
import { SkipLink, DemoRibbon, PrintFooter, AdminLink, KitUtilityBar, KitRates } from '../shared';
import { resolveExpanded } from '../../data/expanded';   // ExpandedData with blank defaults
```
Each component imports its own CSS; nothing to register. `KitUtilityBar` / `KitRates` take `LayoutProps` and wire the shared rate/vertical state.

## 3. Pages: page 1 + expanded pages
```tsx
const x = resolveExpanded(kitData.expanded);
const pages = numberPages([
  { id: 'overview', label: copy.pages.overview },                       // page 1 always
  { id: 'story', label: copy.pages.story, show: hasText(x.storyHeadline) || x.storyParagraphs.some(hasText) },
  { id: 'proof', label: copy.pages.proof, show: filledItems(x.testimonials).length > 0 },
  { id: 'work', label: copy.pages.work, show: wallItems(x.contentWall).length > 0 },
]);
<PageNav pages={pages} label={copy.pages.navLabel} numbered />   {/* sticky bar; also variant="rail" */}
<main id="main-content" tabIndex={-1}>
  {pages[0] && <KitPage {...pages[0]} compact>...one-sheet...</KitPage>}
  {pages.slice(1).map((p) => <KitPage key={p.id} {...p} theme="dark">...</KitPage>)}
</main>
```
- `KitPage` props: `id label index total theme? compact? bleed? folio? className style`. Renders `section.kit-page.kit-page-<n>[data-page][data-page-theme]`, `tabIndex=-1`, `aria-label`.
- Print: every KitPage after the first starts a new sheet; page 1 also breaks after itself. A folio `"02 / 04  LABEL"` prints at the end of each page (`--folio-color`; hide with `folio={false}`).
- **Page-1 contract (one A4 sheet, ~182 x 271 mm, ~688 x 1024 CSS px at print width):** hero (name, niche, location), 4-6 KPI tiles, audience snapshot, pillars, brands, 3 featured posts or rates "from", contact + QR. Must stand alone. Use `compact` (zoom `--print-scale`, default .9) and `.print-fill` (fill the sheet, push contact to bottom) instead of clipping. Never `overflow:hidden` / fixed heights to force a fit.
- **Expanded pages:** story, growth, full audience, formats, case studies, testimonials, rates + add-ons, process/FAQ, content wall, closing CTA. Hide a page when its data is blank (`show:false`); never render empty headings.
- `bleed`: full-bleed sheet (named page `kit-bleed`, margin 0, `--bleed-padding`). Chromium starts a new sheet whenever the named page changes, so use it only for whole pages (cover/back) and keep nothing printable between it and the neighbouring pages (put `DemoRibbon` inside it).
- Everything printable lives inside a KitPage. Interactive chrome gets `.no-print`; OG-image-hostile chrome `.no-og`.
- `print.css` keeps `main > section` padding: KitPages directly under `<main>` get 6 mm top/bottom in print.

## 4. Motion (`src/motion`): restrained, once, never required
- Off automatically for print, PDF/OG build (`navigator.webdriver`), `prefers-reduced-motion`, `?motion=off`, `<html data-motion="off">`. Off = final state, not "hidden". `html.js-motion` marks "motion on".
- `<Reveal as="section" variant="fade-up|fade|scale-in|slide-left|slide-right|mask-up|blur-in" delay={ms} stagger={ms} duration={ms} distance="32px">`. With `stagger`, direct children animate in turn (first 12). Animates only `opacity`, `translate`, `scale`, `clip-path`, `filter`, so your `transform: rotate()` survives. Do NOT use the individual `translate`/`scale` properties yourself on a Reveal element. `mask-up` clips to the box while visible (no outer shadows).
- Personality per design (in `theme.css`): `--reveal-distance`, `--reveal-duration`, `--reveal-ease`, `--reveal-scale`, `--reveal-blur`, `--reveal-stagger`. Example: editorial 900ms/16px slow; Gen-Z 260ms `cubic-bezier(.34,1.56,.64,1)`; wellness 800ms blur-in.
- `<CountUp value="2.4M" duration={1400} />`: counts the one number in a string (`$1,200`, `4.8%`, `x3`, `12.6K`); prefix/suffix/decimals/commas kept; final text === input; strings with 0 or 2+ numbers render static. Animates once; live editor changes just show. `parseCountable()` is the pure helper.
- `<Marquee duration={30} gap="3rem" reverse pausable label="Brands">{items}</Marquee>`: CSS ticker, pauses on hover/focus, clone is `aria-hidden` + `inert`; static wrapped row in print/reduced motion. `--marquee-justify` aligns the static row.
- `<ScrollProgress />` (top bar, `--scroll-progress-color/height`), `<Parallax speed={0.08} max={40}>` (images/shapes only, never body text), `<TiltCard max={6}>` (fine pointers only; applies `transform` to itself).
- `useInView({ rootMargin, threshold, once })` returns `{ ref, inView }` (callback ref). `bootMotion()` / `motionAllowed()` / `imageLoading()` for custom effects: custom hidden states must sit inside the motion gate (see `src/styles/motion.css`; tests enforce it for shared CSS).
- Policy: 300-900 ms, ease-out, stagger 40-90 ms, no loops except the marquee, nothing that hides text from print.

## 5. Content wall + Instagram (`src/embed`)
- Data: `expanded.contentWall: ContentWallItem[]` (`{ id, image, imageAlt, instagramUrl, caption }`). A valid IG link (post/reel/tv) wins; otherwise the image; blank rows are skipped. `wallItems(items)` is the pure filter.
- `<ContentWall items={x.contentWall} layout="masonry|grid|row" reveal="fade-up" labels={...} label="Selected work" renderImage={(entry, i) => ...} />`. Vars: `--wall-columns`, `--wall-gap`, `--wall-radius`, `--wall-min`. Classes: `.content-wall`, `.content-wall__item--image|--instagram`, `.wall-image__img`, `.wall-image__caption`.
- `<InstagramEmbed url caption captioned labels />`: Instagram's own `/embed/captioned/` iframe in a white card (max 540px), mounted 300px before view, IG-style skeleton, 8s timeout to an "Open on Instagram" card, height from IG `MEASURE` messages (origin + source checked, clamp 300-1100). Print: static card (kind, `instagram.com/<kind>/<code>`, QR in the design's QR colours, caption). Not mounted under automation (PDF build never waits on Instagram).
- Never accept pasted embed HTML or load `embed.js`. Never use Instagram CDN image URLs (they expire and break the PDF build).
- Copy: pass `labels={{ open, loading, frameTitle, post, reel, video }}` from your `copy.ts`.
- Images: use `loading={imageLoading()}` for below-the-fold images (lazy for visitors, eager in the PDF build). Hero: eager + `fetchPriority="high"` + width/height.

## 6. Data UI (`src/ui`)
- `<SectionHead eyebrow title blurb align="start|center|split" as="h2" id reveal />`: carries `.section-head` (kept with following content in print). Vars: `--section-title-size`, `--section-eyebrow-color`, `--section-title-color`, `--section-blurb-color`. Rendered as a `div` (generate-pdf hides `<header>` in the OG image).
- `<StatTile label value note icon countUp as="div|li" />`: nothing when value is blank. Vars: `--stat-bg`, `--stat-fg`, `--stat-padding`, `--stat-radius`, `--stat-value-size`, `--stat-value-color`, `--stat-label-color`.
- `<AreaChart points={x.growth} label={x.growthLabel} format showLabels showValues="last|all|none" showDots fromZero aspect={3} />`: null with < 2 real points. `<Sparkline values label />`.
- `<BarList items={[{ label, value, display }]} max={100} unit="%" label />`, `<Donut segments={[{ label, value, display, color }]} label center thickness legend unit />`.
- Colours: `--chart-1..6` (default: wine roles, falling back to the bronze tokens), `--chart-line`, `--chart-area`, `--chart-area-opacity`, `--chart-track`, `--chart-label`, `--bar-fill`, `--bar-track`, `--bar-height`, `--donut-size`. Charts are `role="img"` with a summary label plus a visually hidden table; bars/donut legends are real text.
- `<ScriptAccent>word</ScriptAccent>`: `var(--font-script)`, `--script-scale` (1.25em), `--script-color`. One per section, never for numbers or body copy.

## 7. Palettes (wine family, `src/templates/palettes.ts` + `palettes.css`)
- `kitData.meta.palette` (hidden in the editor; falls back to `DEFAULT_PALETTE_ID`). Selector `html[data-palette="<id>"]`. Ids: claret, bordeaux-noir, burgundy-rouge, merlot-rose, malbec-ruby, pinot-mauve, garnet-blush.
- Roles -> CSS var -> Tailwind: wine `--wine` `bg-wine`; wineDeep `--wine-deep` `bg-wine-deep`; wineMid `--wine-mid` `bg-wine-mid`; accent `--accent-wine` `text-wine-accent`; blush `--blush` `bg-blush`; cream `--cream` `bg-cream`; ink `--ink-wine` `text-ink-wine`; inkSoft `--ink-wine-soft` `text-ink-wine-soft`; onWine `--on-wine` `text-on-wine`; onWineSoft `--on-wine-soft` `text-on-wine-soft`.
- Contrast contract: body text = ink/inkSoft on cream/blush, onWine/onWineSoft on wine/wineDeep/wineMid. Accent only for large type, rules, chart marks, icons (>= 3:1). QR: ink or wineDeep on cream.
- Map palette roles onto the core tokens in your theme (`--bg-canvas: var(--cream); --ink-primary: var(--ink-wine); --accent-bronze: var(--wine); ...`) so shared components follow. Alpha: `color-mix(in srgb, var(--wine) 20%, transparent)` (Tailwind `/50` does not work with these vars).

## 8. Fonts (self-hosted `@fontsource` only; F1 installs + imports in `main.tsx`)
Already loaded: Cormorant Garamond (400/500/600 + italic 400/500), Plus Jakarta Sans 300-600, JetBrains Mono 400/500.
Available on request (all `@fontsource/*` v5.3; import per weight, latin subset, e.g. `@fontsource/anton/latin-400.css`):
condensed caps: `anton` (400), `bebas-neue` (400), `oswald` (200-700), `archivo-narrow` (400-700);
display serif: `playfair-display` (400-900 + italic), `dm-serif-display` (400 + italic), `fraunces` (100-900 + italic);
sans: `inter`, `dm-sans`, `manrope`, `space-grotesk`, `syne`, `poppins`;
script: `caveat` (handwritten), `pinyon-script`, `great-vibes`, `allura`, `mrs-saint-delafield` (all 400).
Set per design: `--font-display`, `--font-script`, `--font-numeric` (+ `--font-serif/sans/mono`). Tailwind: `font-display`, `font-script`, `font-numeric`. Load only the weights you use (every weight ships in the bundle and the PDF). Never synthesize bold: load the weight.

## 9. Print checklist (run before calling a design done)
- [ ] Page 1 fits one A4 sheet with no clipped content; KPIs are on page 1.
- [ ] Each expanded page starts on a new sheet; no orphaned headings (`.section-head`), no split cards (`.avoid-break`, tiles/charts/wall items already avoid breaks), no sheet that is mostly blank, no trailing orphan sheet.
- [ ] Dark/wine bands keep their colour (backgrounds print exactly). Your `@media print` block must not flip the identity to white. For an all-dark PDF set `html[data-template="<id>"] { background: var(--wine-deep) !important; }` in print (beats print.css), or use `bleed` pages.
- [ ] `.no-print` on interactive chrome (nav, filters, estimator controls, buttons); `.print-only` / `.print-only-inline` / `.print-only-flex` for print substitutes (e.g. an add-ons table instead of the estimator).
- [ ] Nothing visible depends on motion, hover or JS. Count-ups print the real value.
- [ ] Only `sm/md/lg` (print-mapped) for print layout; `xl/2xl` are screen-only.
- [ ] No remote Instagram images; every `<img>` loads (the PDF build fails on a broken image).

## 10. Accessibility checklist
- [ ] One `h1` (creator name); headings in order; `SectionHead as=` to fix levels.
- [ ] Text contrast >= 4.5:1 (large >= 3:1) for every palette you allow; focus visible on dark bands (`outline-color` var).
- [ ] Images: meaningful `alt` (`imageAlt`), decorative `alt=""`; no text baked into images.
- [ ] Motion respects reduced motion (automatic with the kit); no auto-playing video; marquee can pause.
- [ ] All controls are buttons/links reachable by keyboard; `PageNav` provides `aria-current`; live status (e.g. "Copied") via `aria-live`.
- [ ] Touch targets >= 40px on mobile; no horizontal page scroll at 360px.

## 11. Editor safety (demo.json and kit shapes)
- The editor cannot add or remove keys: every key exists in `kit.data.json` and every `demo.json`; use `''`/`0`/`false` for "not set" and hide blanks in components.
- Lists of objects ship with >= 1 item; item 0 has every key; blank items are hidden, not errors. No nested lists of objects inside list items. No `null`, no mixed types, no enums/unions (derive kind from filled fields, use booleans for options). Stats are strings.
- Image fields are recognised by key name (`image`, `imageUrl`, `heroImage`, `heroPortraitUrl`, `logo`, `logoUrl`, `ogImage`); values `./images/<file>` or https.
- Key names must read well as plain-language labels (no json/token/commit/branch/repo/schema/array/object/field/key/path/url/asset/deploy). Add labels in `src/admin/lib/friendly.ts` or `extensionLabels` (use `parent.key` form; keys unique across designs).
- `templateData.<id>` defaults: fully populated shape, non-empty arrays, empty strings (never invent claims). Demo content: fictional persona and brands; real brands imply endorsement.
- Do not use ids in new lists unless referenced; use the index as React key.

## 12. Testing and screenshots
```
npm run typecheck && npm test        # must stay green; meta/demo covered by tests/templates.test.ts
npx vite --port 51xx --strictPort    # pick a unique port; open http://localhost:51xx/?preview=<id>
```
Do not `npm run build` into `dist/` while others work; use `npx vite build --outDir <scratch> --emptyOutDir`.
Shoot with Playwright + system Edge (bundled Chromium may be missing):
```js
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });            // automation => motion off, embeds static
// add args: ['--disable-blink-features=AutomationControlled'] to see motion + live embeds
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:51xx/?preview=<id>', { waitUntil: 'networkidle' });
await p.screenshot({ path: 'out/1440.png', fullPage: true });       // also 390 wide
await p.emulateMedia({ media: 'print' });
await p.pdf({ path: 'out/kit.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
```
Rasterise: `python -c "import fitz; d=fitz.open('out/kit.pdf'); [pg.get_pixmap(dpi=70).save(f'out/p{i+1}.png') for i,pg in enumerate(d)]"` and look at every page (also reduced motion: `newPage({ reducedMotion: 'reduce' })`).

## 13. DO / DON'T
DO: own your composition (hero, heads, numerals, case-study treatment); use palette roles, not hex; keep copy in `copy.ts`; hide blank data; design page 1 for print first; give each design its motion personality through variables; test 390 / 1440 / print.
DON'T: hardcode creator content; add CDN fonts or scripts; use root-absolute URLs; style shared utility classes globally (`.avoid-break`, `.section-head` outside your `html[data-template]` scope); use `<header>` for content that must appear in the OG image; animate body text with parallax; loop animations; hide content in print; put iframes or remote IG images in print; use `xl:` for print layout; add dependencies.
