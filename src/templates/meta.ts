// Registry of template metadata. Pure data: importable from Node and the browser.
// To add a template: create src/templates/<id>/ (meta.ts, copy.ts, Layout.tsx, theme.css,
// demo.json), then list its meta here and its runtime parts in registry.tsx.
import { boldMeta } from './bold/meta.ts';
import { cleanMeta } from './clean/meta.ts';
import { editorialMeta } from './editorial/meta.ts';
import { hearthMeta } from './hearth/meta.ts';
import { kindredMeta } from './kindred/meta.ts';
import { maisonMeta } from './maison/meta.ts';
import { getPalette, hasPalette, type WinePalette } from './palettes.ts';
import type { TemplateMeta } from './types.ts';

export const DEFAULT_TEMPLATE_ID = 'editorial';

export const TEMPLATE_METAS: TemplateMeta[] = [
  editorialMeta,
  boldMeta,
  cleanMeta,
  maisonMeta,
  hearthMeta,
  kindredMeta,
];

export function hasTemplate(id: unknown): id is string {
  return typeof id === 'string' && TEMPLATE_METAS.some((t) => t.id === id);
}

/** The template for `id`, or the default when `id` is missing or unknown. */
export function getTemplateMeta(id?: unknown): TemplateMeta {
  return TEMPLATE_METAS.find((t) => t.id === id) ?? TEMPLATE_METAS.find((t) => t.id === DEFAULT_TEMPLATE_ID)!;
}

/** Palette ids the design offers (first = its default). Empty when it has no colour choice. */
export function templatePalettes(templateId?: unknown): string[] {
  return (getTemplateMeta(templateId).palettes ?? []).filter(hasPalette);
}

/**
 * The palette id a kit renders with: `paletteId` when the design offers it, else the design's
 * default palette, else null (the design has no palette choice).
 */
export function resolvePaletteId(templateId?: unknown, paletteId?: unknown): string | null {
  const offered = templatePalettes(templateId);
  if (offered.length === 0) return null;
  return typeof paletteId === 'string' && offered.includes(paletteId) ? paletteId : offered[0];
}

export interface KitColors {
  themeColor: string;
  faviconBg: string;
  faviconFg: string;
  qr: { fg: string; bg: string };
  palette: WinePalette | null;
}

/** Head, favicon and QR colours for a design + palette choice (palette wins when offered). */
export function kitColors(templateId?: unknown, paletteId?: unknown): KitColors {
  const t = getTemplateMeta(templateId);
  const id = resolvePaletteId(t.id, paletteId);
  if (id === null) {
    return { themeColor: t.themeColor, faviconBg: t.faviconBg, faviconFg: t.faviconFg, qr: t.qr, palette: null };
  }
  const p = getPalette(id);
  return {
    themeColor: p.roles.wine,
    faviconBg: p.roles.wine,
    faviconFg: p.roles.onWine,
    qr: { fg: p.roles.ink, bg: '#FFFFFF' },
    palette: p,
  };
}
