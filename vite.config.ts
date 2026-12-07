import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { getTemplateMeta, kitColors } from './src/templates/meta.ts';
import { contentSecurityPolicy } from './src/utils/csp.ts';
import { normalizeSiteUrl } from './src/utils/siteUrl.ts';

const DATA_FILE = new URL('./src/data/kit.data.json', import.meta.url);

const esc = (v: string): string =>
  v
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * Injects <title>, description, canonical, Open Graph / Twitter tags, a monogram
 * favicon and <html data-template data-palette> into index.html from
 * src/data/kit.data.json, so the JSON stays the single source of truth.
 */
function kitHeadMeta(siteUrlOverride?: string): Plugin {
  return {
    name: 'kit-head-meta',
    transformIndexHtml(html, ctx) {
      const kit = JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
      const { meta, creator, headlineMetrics } = kit;
      const template = getTemplateMeta(meta.template);
      // Palette designs take their head/favicon colours from the chosen (or default) palette.
      const colors = kitColors(template.id, meta.palette);
      const site = normalizeSiteUrl(siteUrlOverride, process.env.VITE_SITE_URL, meta.liveUrl);
      if (!site) {
        throw new Error(
          'kit-head-meta: neither VITE_SITE_URL nor meta.liveUrl in src/data/kit.data.json is a valid absolute http(s) URL.'
        );
      }
      const title = `${creator.fullName} (${creator.handle}) — Media Kit`;
      const description = `${meta.editionLabel}. ${creator.tagline}`;
      const ogDescription = headlineMetrics
        .slice(0, 3)
        .map((m: { value: string; label: string }) => `${m.value} ${m.label}`)
        .join(' • ');
      const image = new URL(meta.ogImage || 'og-image.png', site).href;
      const initials = (
        creator.initials ||
        creator.fullName
          .split(/\s+/)
          .map((w: string) => w[0])
          .join('')
          .slice(0, 2)
      ).toUpperCase();
      const favicon =
        'data:image/svg+xml,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${colors.faviconBg}"/><text x="32" y="42" font-family="Georgia,serif" font-size="30" text-anchor="middle" fill="${colors.faviconFg}">${esc(initials)}</text></svg>`
        );

      const tags = [
        // Builds only: the dev server relies on inline scripts for live reload.
        ctx.server
          ? ''
          : `<meta http-equiv="Content-Security-Policy" content="${esc(contentSecurityPolicy(kit.pricing?.remoteFlagUrl))}" />`,
        `<meta name="theme-color" content="${esc(colors.themeColor)}" />`,
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        meta.demoMode ? '<meta name="robots" content="noindex, nofollow" />' : '',
        `<link rel="canonical" href="${esc(site)}" />`,
        `<link rel="icon" href="${favicon}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(ogDescription)}" />`,
        `<meta property="og:url" content="${esc(site)}" />`,
        `<meta property="og:image" content="${esc(image)}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(title)}" />`,
        `<meta name="twitter:description" content="${esc(ogDescription)}" />`,
        `<meta name="twitter:image" content="${esc(image)}" />`,
      ]
        .filter(Boolean)
        .join('\n    ');

      return html
        .replace('<!--KIT_HEAD_META-->', tags)
        .replace(
          '<html lang="en">',
          `<html lang="en" data-template="${esc(template.id)}"${
            colors.palette ? ` data-palette="${esc(colors.palette.id)}"` : ''
          }>`
        );
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('kit.data.json')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

/**
 * Admin gate constants. ADMIN_KEY (no VITE_ prefix) is read from .env / CI secrets and only
 * its salted PBKDF2 hash is embedded, never the plaintext. This is a UI gate, not access
 * control: real write protection is the GitHub token the admin pastes after unlocking.
 * Without ADMIN_KEY the admin UI is not shown at all.
 */
function adminDefines(env: Record<string, string>) {
  const key = (env.ADMIN_KEY ?? '').trim();
  const salt = randomBytes(16).toString('hex');
  // Must match hashAdminKey() in src/admin/lib/auth.ts.
  const hash = key ? pbkdf2Sync(key, salt, 210000, 32, 'sha256').toString('hex') : '';
  return {
    __ADMIN_KEY_HASH__: JSON.stringify(hash),
    __ADMIN_SALT__: JSON.stringify(key ? salt : ''),
    __ADMIN_REPO__: JSON.stringify((env.VITE_GH_REPO ?? '').trim()),
    __ADMIN_BRANCH__: JSON.stringify((env.VITE_GH_BRANCH ?? 'main').trim() || 'main'),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), kitHeadMeta(env.VITE_SITE_URL)],
    base: './',
    define: adminDefines(env),
  };
});
