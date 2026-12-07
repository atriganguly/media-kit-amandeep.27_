/**
 * Instagram post / reel link parsing. Pure and Node-importable.
 *
 * Only plain https links to instagram.com posts, reels or IGTV are accepted:
 *   https://www.instagram.com/p/<code>/
 *   https://instagram.com/reel/<code>
 *   https://www.instagram.com/reels/<code>/      (normalised to "reel")
 *   https://www.instagram.com/tv/<code>/
 *   https://www.instagram.com/<username>/p/<code>/ (username prefix)
 * Query strings and hashes are dropped. Anything else (embed HTML, other
 * hosts, http, profile links, story links) returns null.
 */

export type InstagramKind = 'p' | 'reel' | 'tv';

export interface InstagramLink {
  kind: InstagramKind;
  code: string;
  /** https://www.instagram.com/<kind>/<code>/ */
  canonicalUrl: string;
  /** https://www.instagram.com/<kind>/<code>/embed/captioned/ */
  embedUrl: string;
}

const CODE = /^[A-Za-z0-9_-]{5,64}$/;
const USERNAME = /^[A-Za-z0-9._]{1,30}$/;
const KINDS: Record<string, InstagramKind> = { p: 'p', reel: 'reel', reels: 'reel', tv: 'tv' };

export function parseInstagramUrl(input: unknown): InstagramLink | null {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw || raw.length > 500 || /[\s<>"']/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  if (host !== 'instagram.com' && host !== 'www.instagram.com') return null;

  const parts = url.pathname.split('/').filter(Boolean);
  let segs = parts;
  if (segs.length === 3 && !KINDS[segs[0].toLowerCase()] && USERNAME.test(segs[0])) segs = segs.slice(1);
  if (segs.length !== 2) return null;
  const kind = KINDS[segs[0].toLowerCase()];
  const code = segs[1];
  if (!kind || !CODE.test(code)) return null;

  const canonicalUrl = `https://www.instagram.com/${kind}/${code}/`;
  return { kind, code, canonicalUrl, embedUrl: `${canonicalUrl}embed/captioned/` };
}

/** True when the value is a link {@link parseInstagramUrl} accepts. */
export function isInstagramUrl(input: unknown): boolean {
  return parseInstagramUrl(input) !== null;
}
