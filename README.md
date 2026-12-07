# Media Kit Builder Plus

A fast, static media kit website with a one-click **PDF export**, hosted entirely on free GitHub services (GitHub Pages + GitHub Actions). No servers, no database, no paid tools.

- **Live site:** `https://<github-username>.github.io/<repo-name>/` (e.g. `https://atriganguly.github.io/media-kit-builder-plus/`)
- **Canonical PDF:** `.../media-kit.pdf` (rebuilt automatically on every push)
- **Custom PDF:** the "Export Custom View (PDF)" button prints the filtered view (a chosen vertical, rates shown/hidden, a selected package) through the browser's "Save as PDF".

Stack: React 19, TypeScript, Vite, Tailwind CSS 3.4. Content comes from one JSON file.

> The repo ships with a **demo persona**. Read [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md) before sharing it.

## Quick start

Requires Node 22.18 or newer (`.nvmrc` pins 24).

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # dependency-free node --test suite (CI runs it too)
npm run check:data   # validates ids, references and local images in kit.data.json
```

## Editing content (no coding needed)

Everything on the page comes from [`src/data/kit.data.json`](src/data/kit.data.json): bio, metrics, case studies, partners, rates, contact, and the page title / link preview. You can edit it straight on github.com (pencil icon -> commit to `main`); the site and PDF rebuild in about 2 minutes. The build fails with a clear error if a field is mistyped, so a broken edit never goes live.

Images: put files in `public/images/` and reference them as `"./images/photo.jpg"` (relative path, no leading `/`).

## Deploying to GitHub Pages

1. Create a **public** repository and push this code to `main`. (Free GitHub accounts can only use Pages on public repos, so everything in the repo, including rates, is publicly readable.)
2. **Settings -> Pages -> Build and deployment -> Source: GitHub Actions.**
3. Push (or **Actions -> Build & Deploy Media Kit -> Run workflow**). The workflow installs, validates the data, runs the tests and launch guard, type-checks, builds, renders `media-kit.pdf` and `og-image.png` with headless Chromium, and publishes `dist/`.

Pull requests run a build + PDF check and attach the PDF as a downloadable artifact.

## Updating personal copies

Personal kits are copies of this repository. [`sync-template.yml`](.github/workflows/sync-template.yml) runs in each copy (daily, or **Actions -> Sync from template -> Run workflow**) and applies the latest **release** of this repository. It replaces all code but keeps `src/data/kit.data.json`, `public/images/` and `public/CNAME`, and publishes only if the checks and build pass with that kit's content.

- Each copy needs a `SYNC_TOKEN` secret: a fine-grained token for that copy with **Contents** and **Workflows** read and write. Renew it before it expires.
- Make code changes here only; edits to code in a copy are overwritten.
- New data fields must be optional or have defaults, or older kits will fail the checks and stay on their current version.
- GitHub may pause the daily schedule after 60 days without repository activity; re-enable it in the Actions tab.

After a successful update the copy gets the same version tag. Copies do not run pull request checks, releases or Dependabot updates.

### Versions and releases

Versions are `vMAJOR.MINOR.PATCH` ([Semantic Versioning](https://semver.org)):

| Part | Use it when | Example |
|---|---|---|
| MAJOR | A copy needs manual action: incompatible data format, new required secret or setting, removed design | `v1.4.2` -> `v2.0.0` |
| MINOR | A new feature that existing kits work with unchanged | `v1.4.2` -> `v1.5.0` |
| PATCH | Bug fixes, dependency updates, chores, docs | `v1.4.2` -> `v1.4.3` |

To ship an update, push to `main`, then **Actions -> Release -> Run workflow** and pick the part, or run `gh workflow run release.yml -f bump=patch`. Do not create, move or delete version tags by hand.

## PDF export

| Need | How |
|---|---|
| Share the standard kit | Send the link, or the file from `.../media-kit.pdf`. It is regenerated on every deploy (A4, vector, selectable text) |
| Tailored version (one vertical, chosen package, rates hidden) | Set the filters on the page and click **Export Custom View (PDF)** -> choose *Save as PDF*, margins *Default*, enable *Background graphics* |
| Refresh the PDF without changing anything | Actions -> Run workflow |
| Local PDF | `npm run build:full` -> `dist/media-kit.pdf` (first time: `npx playwright install chromium`) |

## Rates visibility (read this)

`pricing.defaultPublicVisible` and the URL override (`?rates=false` / `?rates=true`) control **what is displayed**, which is handy for sending a rate-free link to a brand or an agency. They are **not security**: the rates are still in the public repo and the JavaScript bundle. If rates must be truly private, remove the numbers from `kit.data.json` and share them by email.

Optional remote flag: set `pricing.remoteFlagUrl` to the raw URL of a public GitHub Gist containing `{ "publicRatesEnabled": false }` to flip visibility without a redeploy. Leave it empty to disable. Rates stay hidden behind a placeholder until the flag loads (1.5 s timeout), so there is no flash of content.

## Optional extras

- **Custom domain:** add the domain in Settings -> Pages and a `public/CNAME` file containing it. Update `meta.liveUrl`.
- **Transfer to your friend's account:** Settings -> Danger zone -> Transfer. The Pages URL changes; CI picks up the new URL automatically (update `meta.liveUrl` for local builds).
- **Analytics:** GoatCounter or Cloudflare Web Analytics are free and cookie-free; add their script tag via the `kit-head-meta` plugin in `vite.config.ts`.
- **License:** none is included on purpose, so the photos, copy and data stay "all rights reserved". Add one only if you intend to open-source the template.

## Project layout

```
src/data/kit.data.json   all content (single source of truth)
src/types/mediaKit.ts    schema
src/components/          page sections
src/templates/           designs (theme, layout, headings, sample kit) and palettes; see AGENTS.md rule 10
docs/DATA_AND_EDITOR.md  data model additions, editor-safe rules, palettes
src/styles/print.css     PDF/print rules
scripts/generate-pdf.mjs PDF + OG image (Playwright)
scripts/check-launch.mjs placeholder guard
scripts/check-data.ts    data integrity check
tests/                   unit tests (node --test)
.github/workflows/       deploy (Pages) and CI (PRs)
```

For AI coding agents see [AGENTS.md](AGENTS.md) / [CLAUDE.md](CLAUDE.md).

## Designs

The look of the kit is a selectable **design** (`meta.template`: `editorial`, `bold`, `clean`, `maison`, `hearth`, `kindred`). Creators pick one in the editor's **Design** tab and see it live; the wine-family designs (`maison`, `hearth`, `kindred`) also offer a choice of **colour palettes** (`meta.palette`). With demo mode off, changing the design never touches your content; with demo mode on, it swaps in the new design's sample content. `npm run generate:previews` renders each design's sample kit (and palette variants) to `dist/previews/` for print review and prints page counts (CI uploads them on pull requests). Optional extra pages (story, testimonials, content wall with Instagram posts) live in the shared `expanded` block. To add a design or palette see AGENTS.md rule 10 and [docs/DATA_AND_EDITOR.md](docs/DATA_AND_EDITOR.md).

## Admin editor

An optional in-page editor (footer "Admin login") edits `src/data/kit.data.json` and `public/images/` live and publishes them as a single GitHub commit, which redeploys the site.

1. Set a long random passphrase as the `ADMIN_KEY` repository secret (Settings -> Secrets and variables -> Actions) and, for local use, in `.env.local`. Without it the editor is not shown.
2. Open the site, click **Admin login**, enter the key (or open `#admin`).
3. Edit content/images, review the problems panel, then in **Go live** paste a fine-grained GitHub token (this repo only, Contents: Read and write), **Unlock publishing**, and **Go live**.

Photos are redrawn in the browser before upload (resized to at most 2000 px, with camera and location details removed; GIFs are uploaded unchanged). If the site changed after your draft began, the editor asks whether to load the latest version or replace it with yours.

Security notes: the key is shipped only as a salted hash, so it gates the UI but is not access control (use a long random key). The token stays in memory and is never stored. Drafts are kept in your browser's localStorage until published or discarded.
