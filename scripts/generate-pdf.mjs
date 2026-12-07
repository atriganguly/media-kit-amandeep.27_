// Builds dist/media-kit.pdf (vector, A4) and dist/og-image.png (1200x630 link preview)
// from the already-built site in dist/. Run `npm run build` first.
//
//   node scripts/generate-pdf.mjs                 canonical PDF + OG image
//   node scripts/generate-pdf.mjs --previews      every design's sample kit -> dist/previews/<id>.pdf,
//                                                 plus each palette design's other palettes ->
//                                                 dist/previews/<id>--<palette>.pdf
//   --only=maison,hearth                          (with --previews) limit to these designs
//   --no-palettes                                 (with --previews) skip the palette variants
//   --pages                                       print a page-count report at the end
//   --dist=<dir>                                  render a build in another folder (default dist/)
//
// Motion is always off for rendering: the browser context reports prefers-reduced-motion and
// <html data-motion="off"> is set before the app starts, so count-ups and reveals render final.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { TEMPLATE_METAS, templatePalettes } from '../src/templates/meta.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const distArg = args.find((a) => a.startsWith('--dist='))?.slice('--dist='.length);
const distDir = distArg ? path.resolve(distArg) : path.join(root, 'dist');
const pdfPath = path.join(distDir, 'media-kit.pdf');
const ogPath = path.join(distDir, 'og-image.png');
const previewMode = args.includes('--previews');
const pagesReport = args.includes('--pages');
const withPalettes = !args.includes('--no-palettes');
const only = args
  .find((a) => a.startsWith('--only='))
  ?.slice('--only='.length)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const NAV_TIMEOUT_MS = 60_000;
const ASSET_TIMEOUT_MS = 30_000;
const PRINT_SETTLE_TIMEOUT_MS = 5_000;
const VIEWPORT = { width: 1200, height: 630 };

/** Bundled Chromium first; Microsoft Edge (same engine) when it cannot start, e.g. on Windows dev machines. */
async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch (bundled) {
    try {
      const edge = await chromium.launch({ channel: 'msedge' });
      console.warn('generate-pdf: bundled Chromium unavailable, using Microsoft Edge instead.');
      return edge;
    } catch {
      throw new Error(
        `Could not launch Chromium (${bundled.message.split('\n')[0]}).\n` +
          'Install it with: npx playwright install chromium   (CI: npx playwright install --with-deps chromium)'
      );
    }
  }
}

/** Page count of a PDF produced by Chromium (page objects are never compressed there). */
function countPdfPages(buffer) {
  const text = buffer.toString('latin1');
  const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
  if (pages > 0) return pages;
  const counts = [...text.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  return counts.length > 0 ? Math.max(...counts) : 0;
}

function buildTargets(baseUrl) {
  if (!previewMode) return [{ name: 'media-kit', url: baseUrl, pdf: pdfPath, og: ogPath }];
  const dir = path.join(distDir, 'previews');
  mkdirSync(dir, { recursive: true });
  const targets = [];
  for (const t of TEMPLATE_METAS) {
    if (only && !only.includes(t.id)) continue;
    targets.push({ name: t.id, url: `${baseUrl}?preview=${t.id}`, pdf: path.join(dir, `${t.id}.pdf`), og: null });
    if (!withPalettes) continue;
    const [, ...others] = templatePalettes(t.id);
    for (const p of others) {
      targets.push({
        name: `${t.id}--${p}`,
        url: `${baseUrl}?preview=${t.id}&palette=${p}`,
        pdf: path.join(dir, `${t.id}--${p}.pdf`),
        og: null,
      });
    }
  }
  if (targets.length === 0) throw new Error(`--only matched no design (known: ${TEMPLATE_METAS.map((t) => t.id).join(', ')}).`);
  return targets;
}

async function main() {
  if (!existsSync(path.join(distDir, 'index.html'))) {
    throw new Error(`${path.relative(root, distDir) || distDir}/index.html not found. Run \`npm run build\` first.`);
  }

  // Port 0 = any free port, so a running `npm run preview` or a parallel job cannot collide.
  const server = await preview({
    root,
    logLevel: 'warn',
    build: { outDir: distDir },
    preview: { port: 0, host: '127.0.0.1', open: false },
  });
  let browser;
  const report = [];
  try {
    const baseUrl = server.resolvedUrls?.local?.[0];
    if (!baseUrl) throw new Error('Vite preview server did not report a local URL.');
    const origin = new URL(baseUrl).origin;

    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion: 'reduce' });
    // Before any app code runs: motion off, so animated numbers and reveals start final.
    await context.addInitScript(() => {
      const off = () => document.documentElement && (document.documentElement.dataset.motion = 'off');
      if (!off()) {
        new MutationObserver((_records, observer) => {
          if (off()) observer.disconnect();
        }).observe(document, { childList: true });
      }
    });
    // Failures of the site's own files are fatal; third-party hiccups (e.g. an optional
    // remote rate flag) are reported but do not fail the build. Broken images are
    // caught separately below: fatal, except remote sample photos in --previews mode.
    const problems = [];
    const notices = [];
    const isOwn = (url) => url.startsWith(origin);
    const openPage = async () => {
      const page = await context.newPage();
      page.setDefaultTimeout(ASSET_TIMEOUT_MS);
      page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);
      page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.text().includes('Content Security Policy')) problems.push(`blocked: ${msg.text()}`);
      });
      page.on('requestfailed', (req) => {
        const msg = `request failed: ${req.url()} (${req.failure()?.errorText})`;
        (isOwn(req.url()) ? problems : notices).push(msg);
      });
      page.on('response', (res) => {
        if (res.status() < 400) return;
        const msg = `HTTP ${res.status()}: ${res.url()}`;
        (isOwn(res.url()) ? problems : notices).push(msg);
      });
      return page;
    };

    const targets = buildTargets(baseUrl);
    for (const target of targets) {
      problems.length = 0;
      // A fresh page per design: reusing one can stall on the next navigation.
      const page = await openPage();
      await page.emulateMedia({ media: 'screen' });
      await page.goto(target.url, { waitUntil: 'networkidle' });
      await page.waitForSelector('#root main', { state: 'attached' });
      await page.evaluate(() => {
        document.documentElement.dataset.motion = 'off';
      });
      await page.evaluate(() => document.fonts.ready);
      // The rate card shows a placeholder while an optional remote flag resolves.
      await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));

      // Scroll the whole page once so anything that loads on view (images, sections) loads.
      await page.evaluate(async () => {
        const step = Math.max(200, Math.floor(window.innerHeight * 0.9));
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle').catch(() => {});

      const imagesDone = await page
        .waitForFunction(() => [...document.images].every((img) => img.complete), undefined, {
          timeout: ASSET_TIMEOUT_MS,
        })
        .then(() => true, () => false);
      const broken = await page.evaluate(() =>
        [...document.images]
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.currentSrc || img.src)
      );
      if (!imagesDone && broken.length === 0) {
        problems.push(`images were still loading after ${ASSET_TIMEOUT_MS / 1000}s`);
      }
      for (const src of broken) {
        const msg = `image failed to load: ${src}`;
        // Sample kits use remote stock photos: an outage must not fail review renders.
        if (previewMode && !isOwn(src) && /^https?:/.test(src)) notices.push(`${target.name}: ${msg}`);
        else problems.push(msg);
      }
      if (problems.length > 0) {
        throw new Error(`${target.name}: page reported problems while rendering:\n - ${problems.join('\n - ')}`);
      }

      // 1) Link-preview image: top of the page, without the sticky navigation (class "no-og"
      //    or data-og-hide). Only that chrome is hidden, never the hero.
      if (target.og) {
        const style = await page.addStyleTag({ content: '.no-og,[data-og-hide]{display:none!important}' });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: target.og, type: 'png' });
        await style.evaluate((el) => el.remove());
        console.log(`OG image written to ${target.og}`);
      }

      // 2) Vector PDF using the print stylesheet. Live Instagram embeds must be hidden in print
      //    (a static card prints instead): third-party frames render unreliably in PDFs.
      await page.emulateMedia({ media: 'print' });
      const embedsHidden = await page
        .waitForFunction(
          () =>
            [...document.querySelectorAll('iframe')]
              .filter((f) => /(^|\.)instagram\.com$/.test(new URL(f.src || 'about:blank', location.href).hostname))
              .every((f) => f.getClientRects().length === 0 || getComputedStyle(f).visibility === 'hidden'),
          undefined,
          { timeout: PRINT_SETTLE_TIMEOUT_MS }
        )
        .then(() => true, () => false);
      if (!embedsHidden) {
        throw new Error(`${target.name}: Instagram embeds are still visible in print. Hide them with .no-print.`);
      }
      const buffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        displayHeaderFooter: false,
      });
      writeFileSync(target.pdf, buffer);
      const pages = countPdfPages(buffer);
      report.push({ name: target.name, pages });
      console.log(`Vector PDF written to ${target.pdf} (${pages} page${pages === 1 ? '' : 's'})`);
      await page.close();
    }

    for (const msg of notices) console.warn(`warning (third-party): ${msg}`);
    if (pagesReport) {
      const width = Math.max(...report.map((r) => r.name.length));
      console.log('\nPage count');
      for (const r of report) console.log(`  ${r.name.padEnd(width)}  ${r.pages}`);
    }
  } finally {
    await browser?.close().catch(() => {});
    await server.close().catch(() => {});
  }
}

// Generous per-render budget: the palette variants make --previews a few dozen renders.
const renderCount = previewMode
  ? TEMPLATE_METAS.reduce((n, t) => n + 1 + (withPalettes ? Math.max(0, templatePalettes(t.id).length - 1) : 0), 0)
  : 1;
const OVERALL_TIMEOUT_MS = 120_000 + renderCount * 45_000;
const watchdog = setTimeout(() => {
  console.error(`generate-pdf: timed out after ${OVERALL_TIMEOUT_MS / 1000}s.`);
  process.exit(1);
}, OVERALL_TIMEOUT_MS);
watchdog.unref();

main().then(
  () => clearTimeout(watchdog),
  (err) => {
    console.error(`generate-pdf: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  }
);
