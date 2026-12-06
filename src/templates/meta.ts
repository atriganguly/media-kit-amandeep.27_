// Registry of template metadata. Pure data: importable from Node and the browser.
// To add a template: create src/templates/<id>/ (meta.ts, copy.ts, Layout.tsx, theme.css,
// demo.json), then list its meta here and its runtime parts in registry.tsx.
import { boldMeta } from './bold/meta.ts';
import { cleanMeta } from './clean/meta.ts';
import { editorialMeta } from './editorial/meta.ts';
import type { TemplateMeta } from './types.ts';

export const DEFAULT_TEMPLATE_ID = 'editorial';

export const TEMPLATE_METAS: TemplateMeta[] = [editorialMeta, boldMeta, cleanMeta];

export function hasTemplate(id: unknown): id is string {
  return typeof id === 'string' && TEMPLATE_METAS.some((t) => t.id === id);
}

/** The template for `id`, or the default when `id` is missing or unknown. */
export function getTemplateMeta(id?: unknown): TemplateMeta {
  return TEMPLATE_METAS.find((t) => t.id === id) ?? TEMPLATE_METAS.find((t) => t.id === DEFAULT_TEMPLATE_ID)!;
}
