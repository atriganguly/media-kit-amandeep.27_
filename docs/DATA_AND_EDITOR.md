# Data model and editor rules

Short reference for the shared data additions, the colour palettes and the rules that keep the
in-page editor safe. The binding rules are in [AGENTS.md](../AGENTS.md).

## Data model additions (`src/types/mediaKit.ts`)

| Field | What it is |
|---|---|
| `meta.palette?` | Wine palette id (`src/templates/palettes.ts`). Used only by designs that offer palettes. |
| `expanded?` | Shared "extra pages" block used by every design: story (`storyHeadline`, `storyParagraphs`, `pullQuote`, `values`, `milestones`), numbers (`extendedMetrics`, `growthLabel`, `growth`, `growthNote`), proof (`testimonials`, `recognition`), working together (`process`, `faqs`) and `contentWall`. |
| `expanded.contentWall[]` | `{ id, image, imageAlt, instagramUrl, caption }`. A valid `instagramUrl` makes the tile open the post in an on-page player, with `image` as its optional cover; otherwise `image` shows. |

- `src/data/expanded.ts`: `EMPTY_EXPANDED` (blank defaults, one blank item per list) and
  `resolveExpanded(data.expanded)` (merge over the defaults; use it in components).
- Blank values and blank items are hidden everywhere, so a blank block never invents claims.
- `expanded` is optional for old files; the editor fills it in on load (see below).

## Editor-safe shape rules

The editor (`src/admin/`) edits the JSON tree generically, so data shapes must follow these rules:

1. Every key must already exist: the editor cannot add or remove keys. Use `''`, `0`, `false` for
   "not set". Optional keys only at the top level (back-compat), filled by `normalizeKit`.
2. Lists of groups ship with at least one (blank) item. "Add another" shapes the new item like the
   list's first item, or, when the list is empty, like the same list elsewhere in the kit, in the
   published kit or in a design's sample kit (`newListItem` in `src/admin/lib/jsonTree.ts`).
   New items get a fresh short code (`id`) automatically.
3. No enums, unions, `null` or mixed types. Derive behaviour from which field is filled
   (e.g. `instagramUrl` non-empty = playable post); use booleans for switches.
4. Photos are recognised by key name only: `heroImage, heroPortraitUrl, ogImage, logo, logoUrl,
   image, imageUrl, avatar` (`IMAGE_FIELD_KEYS` = `IMAGE_KEYS`, a test keeps them equal). Values
   are `./images/<file>` (uploads; `images/<file>` is accepted too) or `https://` links.
5. Multi-line text boxes are chosen by key (`LONG_TEXT_KEYS`), so a box never swaps while typing.
6. Every key needs a plain-language label in `src/admin/lib/friendly.ts` (`KEY_LABELS` or
   `parent.key` in `PARENT_OVERRIDES`); never use developer words (a test checks). A design's own
   labels (`extensionLabels`) apply only inside its `templateData.<id>` block.
7. Validator rules (`scripts/validate-kit.ts`) must accept the blank defaults: the live preview
   only updates while the kit has no errors.
8. Instagram links go through `parseInstagramUrl` (`src/utils/instagram.ts`): only
   `https://(www.)instagram.com/(p|reel|reels|tv)/<code>/` (optionally after `/<username>`),
   query/hash stripped. Pasted embed code is rejected. Embeds are built from the parsed code
   (`embedUrl` = `.../<kind>/<code>/embed/captioned/`; the player uses `.../embed/`), never from user HTML.

### Older kits and drafts

- `normalizeKit` (`src/admin/lib/templates.ts`) runs on the committed kit and on any saved draft:
  it adds `expanded` (and missing keys inside it and its items) and the active design's extra
  fields, never changing values.
- Drafts are stored under a versioned key (`mkbp-admin-draft-v3`) as `{ doc, base }`; older drafts are migrated once and have no `base`.
- Going live compares the live file with `base` (`src/admin/lib/publishGuard.ts`) and never replaces newer changes without asking.
- Uploaded photos are redrawn in the browser (`src/admin/lib/photo.ts`) so hidden camera and location details are not published.
  Bump the version when the shape changes.
- Before going live, keys present in the live file but missing from the draft are kept
  (`keepNewerShape`), so an older draft never drops newer sections.

## Colour palettes

- Palettes are defined once in `src/templates/palettes.ts`; `palettes.css` mirrors it (a test
  checks) and sets `--wine`, `--wine-deep`, `--wine-mid`, `--accent-wine`, `--blush`, `--cream`,
  `--ink-wine`, `--ink-wine-soft`, `--on-wine`, `--on-wine-soft` on `html[data-palette="<id>"]`.
- A design opts in with `palettes: ['<default>', ...]` in its `meta.ts` and maps its theme tokens
  to the palette variables in `theme.css` (screen and print blocks).
- Resolution (`resolvePaletteId`, `src/templates/meta.ts`): `meta.palette` when the active design
  offers it, else the design's first palette, else none. `kitColors()` gives theme-color, favicon
  and QR colours (QR = palette ink on white, >= 7:1).
- `data-palette` is stamped at build time (`kit-head-meta` in `vite.config.ts`) and kept in sync
  at runtime (`App.tsx`); designs without palettes have no attribute.
- Editor: Design tab > "Colours" under the selected design. Switching designs keeps the palette if
  the new design offers it, else uses its default; with demo mode on, the new sample kit's palette
  is used. Validation: unknown id = error; id not offered by the active design = warning.
- Preview another palette: `?preview=<design>&palette=<palette>`.

## Motion, embeds and the PDF

- `scripts/generate-pdf.mjs` renders with `prefers-reduced-motion: reduce` and
  `<html data-motion="off">` set before the app starts, scrolls the page once (lazy content),
  hides `.no-og` / `[data-og-hide]` (sticky navigation) for the OG image, fails if an Instagram
  iframe is visible in print, and logs the page count of each PDF.
- `npm run generate:previews` renders every design (and each palette design's other palettes as
  `previews/<id>--<palette>.pdf`) and prints a page-count report. Options: `--only=<id,...>`,
  `--no-palettes`, `--pages`, `--dist=<dir>`. Broken remote sample photos only warn in previews.

## Adding a palette

1. Add it to `WINE_PALETTES` in `palettes.ts` (contrast contract in the file header), regenerate
   the matching block in `palettes.css`, run `npm test`.
2. Offer it from a design by adding its id to that design's `palettes`.

## Adding a design

Follow AGENTS.md rule 10. In `meta.ts` also set `niche` (a few plain words) and, optionally,
`palettes` and `pages`. Its `demo.json` should include a sample `expanded` block with clearly
fictional people and no real Instagram posts; launch rules derive the persona, contact, testimonial
names and post links from it automatically.
