// Builds dist/media-kit.pdf (vector, A4) and dist/og-image.png (1200x630 link preview)
// from the already-built site in dist/. Run `npm run build` first.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const pdfPath = path.join(distDir, 'media-kit.pdf');
const ogPath = path.join(distDir, 'og-image.png');

const NAV_TIMEOUT_MS = 60_000;
const ASSET_TIMEOUT_MS = 30_000;
const OVERALL_TIMEOUT_MS = 180_000;

async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch (err) {
    throw new Error(
      `Could not launch Chromium (${err.message.split('\n')[0]}).\n` +
        'Install it with: npx playwright install chromium   (CI: npx playwright install --with-deps chromium)'
    );
  }
}

async function main() {
  if (!existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` first.');
  }

  // Port 0 = any free port, so a running `npm run preview` or a parallel job cannot collide.
  const server = await preview({
    root,
    logLevel: 'warn',
    preview: { port: 0, host: '127.0.0.1', open: false },
  });
  let browser;
  try {
    const baseUrl = server.resolvedUrls?.local?.[0];
    if (!baseUrl) throw new Error('Vite preview server did not report a local URL.');
    const origin = new URL(baseUrl).origin;

    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    page.setDefaultTimeout(ASSET_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);

    // Failures of the site's own files are fatal; third-party hiccups (e.g. an optional
    // remote rate flag) are reported but do not fail the build. Broken images are
    // caught separately below, whatever their origin.
    const problems = [];
    const notices = [];
    const isOwn = (url) => url.startsWith(origin);
    page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
    page.on('requestfailed', (req) => {
      const msg = `request failed: ${req.url()} (${req.failure()?.errorText})`;
      (isOwn(req.url()) ? problems : notices).push(msg);
    });
    page.on('response', (res) => {
      if (res.status() < 400) return;
      const msg = `HTTP ${res.status()}: ${res.url()}`;
      (isOwn(res.url()) ? problems : notices).push(msg);
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('#root main', { state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    // The rate card shows a placeholder while an optional remote flag resolves.
    await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
    await page
      .waitForFunction(() => [...document.images].every((img) => img.complete), undefined, {
        timeout: ASSET_TIMEOUT_MS,
      })
      .catch(() => {
        throw new Error(`Images were still loading after ${ASSET_TIMEOUT_MS / 1000}s.`);
      });
    const brokenImages = await page.evaluate(() =>
      [...document.images].filter((img) => img.naturalWidth === 0).map((img) => img.currentSrc || img.src)
    );
    if (brokenImages.length > 0) {
      problems.push(...brokenImages.map((src) => `image failed to load: ${src}`));
    }
    if (problems.length > 0) {
      throw new Error(`Page reported problems while rendering:\n - ${problems.join('\n - ')}`);
    }

    // 1) Link-preview image: top of the page, without the sticky utility bar.
    await page.addStyleTag({ content: 'header{display:none!important}' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: ogPath, type: 'png' });
    console.log(`OG image written to ${ogPath}`);

    // 2) Canonical vector PDF using the print stylesheet.
    await page.emulateMedia({ media: 'print' });
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
    });
    console.log(`Vector PDF written to ${pdfPath}`);

    if (problems.length > 0) {
      throw new Error(`Page reported problems while rendering:\n - ${problems.join('\n - ')}`);
    }
    for (const msg of notices) console.warn(`warning (third-party): ${msg}`);
  } finally {
    await browser?.close().catch(() => {});
    await server.close().catch(() => {});
  }
}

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
