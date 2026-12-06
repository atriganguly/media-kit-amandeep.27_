/**
 * First candidate that is a valid absolute http(s) URL, normalised to end in
 * exactly one "/". Returns null when none qualifies.
 * Shared by the app and vite.config.ts (keep it free of browser/Vite globals).
 */
export function normalizeSiteUrl(...candidates: Array<string | null | undefined>): string | null {
  for (const candidate of candidates) {
    const trimmed = (candidate ?? '').trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href.replace(/\/+$/, '') + '/';
      }
    } catch {
      // Not a URL: try the next candidate.
    }
  }
  return null;
}

/**
 * Public URL of the deployed kit: CI-provided VITE_SITE_URL wins over the JSON value.
 * vite.config.ts refuses to build when neither is a valid http(s) URL, so the
 * raw fallback below is only reached in unusual setups (e.g. tests).
 */
export function resolveSiteUrl(fallback: string): string {
  return normalizeSiteUrl(import.meta.env?.VITE_SITE_URL, fallback) ?? fallback;
}
