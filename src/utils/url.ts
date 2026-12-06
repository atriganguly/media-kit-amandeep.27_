const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Allow only safe link targets: http(s), mailto, tel, or relative paths/anchors.
 * Anything else (javascript:, data:, vbscript:, malformed input) becomes `fallback`.
 *
 * Parsing goes through the WHATWG URL parser (the same one the browser uses for
 * href), so obfuscations such as "java\tscript:" are classified the way the
 * browser would actually resolve them.
 */
export function safeHref(raw: string | null | undefined, fallback = '#'): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  try {
    const resolved = new URL(trimmed, 'https://relative.invalid/');
    if (SAFE_PROTOCOLS.has(resolved.protocol)) return trimmed;
  } catch {
    // Malformed URL
  }
  return fallback;
}

/** True for an absolute http(s) URL. */
export function isHttpUrl(raw: string | null | undefined): boolean {
  try {
    const parsed = new URL((raw ?? '').trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
