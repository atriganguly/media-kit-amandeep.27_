// Switching the design (template) of a kit document. Pure and unit-tested.
//
//  - Demo mode off: only the design changes. Every creator value stays exactly as it is; the
//    new design's extra fields are added from its defaults where missing (never overwritten),
//    and other designs' extra fields are kept so switching back restores earlier work.
//  - Demo mode on: the content is replaced by the new design's sample content.
//  - Colour palette (`meta.palette`): kept when the new design offers it, otherwise the new
//    design's default palette is used. Designs without palettes leave the value untouched.
import { EMPTY_EXPANDED } from '../../data/expanded.ts';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateMeta,
  hasTemplate,
  resolvePaletteId,
  templatePalettes,
} from '../../templates/meta.ts';
import { cloneTemplate, type Json } from './jsonTree.ts';

type JsonObject = { [k: string]: Json };

/** Site plumbing that the build needs and that is not part of a design's sample content. */
const SITE_FIELDS = ['liveUrl', 'pdfFileName', 'canonicalPdfPath'] as const;

const clone = <T extends Json>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function isObject(v: unknown): v is JsonObject {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** The design a document is using (missing or unknown ids use the default design). */
export function activeTemplateId(doc: Json): string {
  const id = isObject(doc) && isObject(doc.meta) ? doc.meta.template : undefined;
  return hasTemplate(id) ? id : DEFAULT_TEMPLATE_ID;
}

/**
 * Adds keys from `defaults` that `existing` lacks. Existing values always win. List items that
 * are objects gain the keys of the defaults' first item (blank), so older items stay editable.
 */
export function fillMissing(existing: Json | undefined, defaults: Json): Json {
  if (existing === undefined || existing === null) return clone(defaults);
  if (isObject(defaults) && isObject(existing)) {
    const out: JsonObject = { ...existing };
    for (const key of Object.keys(defaults)) out[key] = fillMissing(existing[key], defaults[key]);
    return out;
  }
  if (Array.isArray(defaults) && !Array.isArray(existing)) return clone(defaults);
  if (Array.isArray(defaults) && Array.isArray(existing) && isObject(defaults[0])) {
    const blank = cloneTemplate(defaults[0]);
    return existing.map((item) => (isObject(item) ? fillMissing(item, blank) : item));
  }
  return existing;
}

/**
 * Brings a kit (committed file or a saved draft) up to the shape this version of the editor
 * expects: adds the shared `expanded` block and the active design's extra fields where missing.
 * Never changes or removes existing values.
 */
export function normalizeKit(doc: Json): Json {
  if (!isObject(doc)) return doc;
  const out: JsonObject = { ...doc };
  out.expanded = fillMissing(doc.expanded, EMPTY_EXPANDED as unknown as Json);
  const active = getTemplateMeta(activeTemplateId(doc));
  if (active.extensionDefaults) {
    const data: JsonObject = isObject(out.templateData) ? { ...out.templateData } : {};
    data[active.id] = fillMissing(data[active.id], active.extensionDefaults as Json);
    out.templateData = data;
  }
  return orderLike(out, doc);
}

/** Keeps the original key order and slots a new `expanded` block in before `pricing`. */
function orderLike(out: JsonObject, original: JsonObject): JsonObject {
  if ('expanded' in original || !('pricing' in out)) return out;
  const ordered: JsonObject = {};
  for (const key of Object.keys(out)) {
    if (key === 'expanded') continue;
    if (key === 'pricing') ordered.expanded = out.expanded;
    ordered[key] = out[key];
  }
  return ordered;
}

/**
 * Adds keys that exist in `newer` (e.g. the live file, saved by a newer editor) but not in `doc`,
 * so publishing an older-shaped draft never drops them. Values in `doc` always win. Other
 * designs' extra fields that the editor removed on purpose (switching in demo mode) stay removed.
 */
export function keepNewerShape(doc: Json, newer: Json): Json {
  if (!isObject(doc) || !isObject(newer)) return doc;
  const out = fillMissing(doc, newer) as JsonObject;
  const had = isObject(doc.templateData) ? doc.templateData : {};
  if (isObject(out.templateData)) {
    const kept = Object.entries(out.templateData).filter(([id]) => id in had || !hasTemplate(id));
    if (kept.length === 0 && !('templateData' in doc)) delete out.templateData;
    else out.templateData = Object.fromEntries(kept);
  }
  return out;
}

/** The palette the kit currently renders with (null when the design has no palette choice). */
export function activePaletteId(doc: Json): string | null {
  const meta = isObject(doc) && isObject(doc.meta) ? doc.meta : {};
  return resolvePaletteId(activeTemplateId(doc), meta.palette);
}

/** Sets the colour palette. Only palettes the active design offers are accepted. */
export function switchPalette(doc: Json, paletteId: string): Json {
  if (!isObject(doc)) throw new Error('Nothing to change: the kit is empty.');
  if (!templatePalettes(activeTemplateId(doc)).includes(paletteId)) {
    throw new Error('That colour palette is not available for this design.');
  }
  const meta = isObject(doc.meta) ? doc.meta : {};
  if (meta.palette === paletteId) return doc;
  return { ...doc, meta: { ...meta, palette: paletteId } };
}

/** Palette for `meta` after switching to `nextId`: kept when offered, else the design default. */
function paletteAfterSwitch(meta: JsonObject, nextId: string, preferred: Json | undefined): void {
  const offered = templatePalettes(nextId);
  if (offered.length === 0) return;
  meta.palette = typeof preferred === 'string' && offered.includes(preferred) ? preferred : offered[0];
}

/** Paths the editor should not show: the design and palette ids, and other designs' extras. */
export function isHiddenPath(path: (string | number)[], activeId: string): boolean {
  if (path.length === 2 && path[0] === 'meta' && (path[1] === 'template' || path[1] === 'palette')) return true;
  if (path[0] !== 'templateData') return false;
  if (path.length === 1) return !getTemplateMeta(activeId).extensionDefaults;
  return path[1] !== activeId;
}

export function isDemoMode(doc: Json): boolean {
  return isObject(doc) && isObject(doc.meta) && doc.meta.demoMode === true;
}

export function switchTemplate(doc: Json, nextId: string): Json {
  if (!hasTemplate(nextId)) throw new Error(`Unknown design: ${nextId}`);
  if (!isObject(doc)) throw new Error('Nothing to switch: the kit is empty.');
  if (activeTemplateId(doc) === nextId) {
    if (isObject(doc.meta) && doc.meta.template === nextId) return doc;
    // Already using this design through the default: just make the choice explicit.
    return { ...doc, meta: { ...(isObject(doc.meta) ? doc.meta : {}), template: nextId } };
  }

  const target = getTemplateMeta(nextId);

  if (isDemoMode(doc)) {
    const next = clone(target.demo as unknown as JsonObject);
    const meta: JsonObject = isObject(next.meta) ? next.meta : {};
    meta.template = nextId;
    meta.demoMode = true;
    const current = isObject(doc.meta) ? doc.meta : {};
    for (const field of SITE_FIELDS) {
      const value = current[field];
      if (typeof value === 'string' && value.trim() !== '') meta[field] = value;
    }
    // The sample's own palette, or the design default; designs without palettes drop it.
    if (templatePalettes(nextId).length === 0) delete meta.palette;
    else paletteAfterSwitch(meta, nextId, meta.palette);
    next.meta = meta;
    return normalizeKit(next);
  }

  const out = clone(doc);
  const meta: JsonObject = { ...(isObject(out.meta) ? out.meta : {}), template: nextId };
  paletteAfterSwitch(meta, nextId, meta.palette);
  out.meta = meta;
  if (target.extensionDefaults) {
    const data: JsonObject = isObject(out.templateData) ? { ...out.templateData } : {};
    data[nextId] = fillMissing(data[nextId], target.extensionDefaults as Json);
    out.templateData = data;
  }
  return out;
}
