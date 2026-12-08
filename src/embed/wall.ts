// Pure content-wall + Instagram embed helpers. Node-importable (tests/embed.test.ts).
import type { ContentWallItem } from '../types/mediaKit.ts';
import { parseInstagramUrl, type InstagramKind, type InstagramLink } from '../utils/instagram.ts';

export const INSTAGRAM_ORIGIN = 'https://www.instagram.com';
export const EMBED_MIN_HEIGHT = 300;
export const EMBED_MAX_HEIGHT = 1100;

export type WallEntry =
  | { kind: 'instagram'; item: ContentWallItem; link: InstagramLink }
  | { kind: 'image'; item: ContentWallItem };

const filled = (s: unknown): s is string => typeof s === 'string' && s.trim() !== '';

/**
 * Items worth showing, in order. A valid Instagram link wins over an image; an item with an
 * invalid link falls back to its image; items with neither (the editor's blank rows) are skipped.
 */
export function wallItems(items: readonly ContentWallItem[] | null | undefined): WallEntry[] {
  if (!Array.isArray(items)) return [];
  const out: WallEntry[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const link = parseInstagramUrl(item.instagramUrl);
    if (link) out.push({ kind: 'instagram', item, link });
    else if (filled(item.image)) out.push({ kind: 'image', item });
  }
  return out;
}

export interface KindLabels {
  post: string;
  reel: string;
  video: string;
}

export const DEFAULT_KIND_LABELS: KindLabels = { post: 'Post', reel: 'Reel', video: 'Video' };

export function kindLabel(kind: InstagramKind, labels: KindLabels = DEFAULT_KIND_LABELS): string {
  return kind === 'reel' ? labels.reel : kind === 'tv' ? labels.video : labels.post;
}

/** Short printable form: "instagram.com/reel/ABC123". */
export function shortInstagramUrl(link: Pick<InstagramLink, 'kind' | 'code'>): string {
  return `instagram.com/${link.kind}/${link.code}`;
}

/** Embed src: the captioned embed (default) or the bare media embed. */
export function instagramEmbedSrc(link: InstagramLink, captioned = true): string {
  return captioned ? link.embedUrl : `${link.canonicalUrl}embed/`;
}

/** Fixed parts of Instagram's uncaptioned embed (px), measured at 326-540px wide. */
export const EMBED_HEADER_HEIGHT = 54;
export const EMBED_FOOTER_HEIGHT = 153;

/**
 * Which slice of the uncaptioned embed is the photo or video, from the height Instagram reports.
 * Null when the result is not a plausible media shape, so the whole embed is shown instead.
 */
export function cropEmbed(height: number, width: number): { top: number; height: number } | null {
  const media = height - EMBED_HEADER_HEIGHT - EMBED_FOOTER_HEIGHT;
  const ratio = media / width;
  return ratio >= 0.5 && ratio <= 1.8 ? { top: EMBED_HEADER_HEIGHT, height: media } : null;
}

/** Height (px) from an Instagram embed `MEASURE` postMessage payload (JSON string or object). */
export function parseMeasureMessage(data: unknown): number | null {
  let msg: unknown = data;
  if (typeof data === 'string') {
    if (data.length > 2000) return null;
    try {
      msg = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!msg || typeof msg !== 'object') return null;
  const { type, details } = msg as { type?: unknown; details?: unknown };
  if (type !== 'MEASURE' || !details || typeof details !== 'object') return null;
  const height = Number((details as { height?: unknown }).height);
  return Number.isFinite(height) && height > 0 ? height : null;
}

export function clampEmbedHeight(height: number): number {
  if (!Number.isFinite(height)) return EMBED_MIN_HEIGHT;
  return Math.round(Math.min(EMBED_MAX_HEIGHT, Math.max(EMBED_MIN_HEIGHT, height)));
}

/** Reasonable first-paint height before Instagram reports its own (avoids layout jumps). */
export function initialEmbedHeight(kind: InstagramKind): number {
  return kind === 'p' ? 640 : 760;
}
