// Pure page-list helpers. Node-importable (tested in tests/motion.test.ts).

export interface PageDef {
  /** DOM id / anchor, e.g. "overview". Must be unique and match /^[a-z][a-z0-9-]*$/. */
  id: string;
  /** Short nav label from the design's copy, e.g. "Audience". */
  label: string;
  /** False hides the page (e.g. its data is all blank). Default true. */
  show?: boolean;
}

export interface PageInfo {
  id: string;
  label: string;
  /** 1-based position among shown pages. */
  index: number;
  total: number;
}

/** Drops hidden pages and numbers the rest 1..n. Page 1 is always the one-sheet summary. */
export function numberPages(defs: readonly PageDef[]): PageInfo[] {
  const shown = defs.filter((d) => d.show !== false);
  return shown.map((d, i) => ({ id: d.id, label: d.label, index: i + 1, total: shown.length }));
}

/** "02 / 05" style folio text. */
export function folio(index: number, total: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(index)} / ${pad(total)}`;
}

/** True when a string has visible text. */
export function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Items with at least one non-blank string (or non-zero number) field. Use it to hide the
 * editor's blank rows: `filledItems(expanded.testimonials)`.
 */
export function filledItems<T extends object>(items: readonly T[] | null | undefined, keys?: readonly (keyof T)[]): T[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    const fields = keys ?? (Object.keys(item) as (keyof T)[]);
    return fields.some((k) => {
      if (k === 'id') return false;
      const v = item[k];
      return hasText(v) || (typeof v === 'number' && v !== 0);
    });
  });
}
