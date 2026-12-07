// Stops "Go live" from silently replacing changes made elsewhere (another device, a direct
// edit) after a draft was started. Pure and unit-tested.
import type { Json } from './jsonTree.ts';
import { keepNewerShape, normalizeKit } from './templates.ts';

export interface Draft {
  doc: Json;
  /** The published kit these edits started from; null for drafts saved before it was kept. */
  base: Json | null;
}

const isObject = (v: unknown): v is { [k: string]: Json } =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/** Reads a stored draft: `{ doc, base }`, or the bare kit older versions saved. */
export function parseDraft(raw: string): Draft | null {
  try {
    const parsed = JSON.parse(raw) as Json;
    if (!isObject(parsed)) return null;
    if (isObject(parsed.doc)) {
      return {
        doc: normalizeKit(parsed.doc),
        base: isObject(parsed.base) ? normalizeKit(parsed.base) : null,
      };
    }
    return { doc: normalizeKit(parsed), base: null };
  } catch {
    return null;
  }
}

/** Equality of two kits, ignoring the order of keys. */
function sameJson(a: Json, b: Json): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => sameJson(v, b[i]))
    );
  }
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length && keys.every((k) => k in b && sameJson(a[k], b[k]))
  );
}

/**
 * The document to publish: the draft, plus any sections the live file has that the draft
 * lacks (saved by a newer version of the editor), so going live never drops them.
 */
export function withLiveShape(doc: Json, liveText: string | undefined): Json {
  if (liveText === undefined) return doc;
  try {
    return keepNewerShape(doc, JSON.parse(liveText) as Json);
  } catch {
    return doc;
  }
}

/** True when publishing `doc` would undo something the live kit gained since `base`. */
export function liveHasNewerChanges(base: Json | null, liveText: string, doc: Json): boolean {
  let live: Json;
  try {
    live = normalizeKit(JSON.parse(liveText) as Json);
  } catch {
    return true;
  }
  if (sameJson(live, normalizeKit(withLiveShape(doc, liveText)))) return false;
  return base === null || !sameJson(live, normalizeKit(base));
}
