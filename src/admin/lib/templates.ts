// Switching the design (template) of a kit document. Pure and unit-tested.
//
//  - Demo mode off: only the design changes. Every creator value stays exactly as it is; the
//    new design's extra fields are added from its defaults where missing (never overwritten),
//    and other designs' extra fields are kept so switching back restores earlier work.
//  - Demo mode on: the content is replaced by the new design's sample content.
import { DEFAULT_TEMPLATE_ID, getTemplateMeta, hasTemplate } from '../../templates/meta.ts';
import type { Json } from './jsonTree.ts';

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

/** Adds keys from `defaults` that `existing` lacks. Existing values always win. */
function fillMissing(existing: Json | undefined, defaults: Json): Json {
  if (existing === undefined || existing === null) return clone(defaults);
  if (isObject(defaults) && isObject(existing)) {
    const out: JsonObject = { ...existing };
    for (const key of Object.keys(defaults)) out[key] = fillMissing(existing[key], defaults[key]);
    return out;
  }
  if (Array.isArray(defaults) && !Array.isArray(existing)) return clone(defaults);
  return existing;
}

/** Paths the editor should not show: the design id, and extra fields of designs not in use. */
export function isHiddenPath(path: (string | number)[], activeId: string): boolean {
  if (path.length === 2 && path[0] === 'meta' && path[1] === 'template') return true;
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
    next.meta = meta;
    return next;
  }

  const out = clone(doc);
  out.meta = { ...(isObject(out.meta) ? out.meta : {}), template: nextId };
  if (target.extensionDefaults) {
    const data: JsonObject = isObject(out.templateData) ? { ...out.templateData } : {};
    data[nextId] = fillMissing(data[nextId], target.extensionDefaults as Json);
    out.templateData = data;
  }
  return out;
}
