import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  DEFAULT_PALETTE_ID,
  PALETTE_CSS_VARS,
  PALETTE_ROLES,
  WINE_PALETTES,
  getPalette,
  hasPalette,
  paletteSwatch,
  type PaletteRole,
} from '../src/templates/palettes.ts';

// WCAG relative luminance contrast ratio.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground, background, minimum ratio]
const RULES: [PaletteRole, PaletteRole, number][] = [
  ['onWine', 'wine', 4.5],
  ['onWine', 'wineDeep', 4.5],
  ['onWine', 'wineMid', 4.5],
  ['onWineSoft', 'wineDeep', 4.5],
  ['onWineSoft', 'wine', 4.5],
  ['ink', 'cream', 7],
  ['ink', 'blush', 7],
  ['inkSoft', 'cream', 4.5],
  ['accent', 'wineDeep', 3],
  ['accent', 'cream', 3],
  ['wine', 'cream', 7],
];

/** Parses palettes.css into selector -> { --var: value }. */
function parseCss(css: string): Map<string, Record<string, string>> {
  const out = new Map<string, Record<string, string>>();
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const vars: Record<string, string> = {};
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[d[1]] = d[2].trim();
    out.set(m[1].trim(), vars);
  }
  return out;
}

const expectedVars = (roles: Record<PaletteRole, string>) =>
  Object.fromEntries(PALETTE_ROLES.map((r) => [PALETTE_CSS_VARS[r], roles[r]]));

describe('wine palettes', () => {
  it('has unique kebab-case ids, labels and a valid default', () => {
    const ids = WINE_PALETTES.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, 'duplicate palette id');
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, `id "${id}" is not kebab-case`);
    const labels = WINE_PALETTES.map((p) => p.label);
    assert.equal(new Set(labels).size, labels.length, 'duplicate palette label');
    assert.ok(hasPalette(DEFAULT_PALETTE_ID));
    assert.ok(WINE_PALETTES.length >= 7);
  });

  it('defines every role as a 6-digit hex and has distinct brand colours', () => {
    const vars = Object.values(PALETTE_CSS_VARS);
    assert.equal(new Set(vars).size, vars.length, 'duplicate CSS variable');
    for (const p of WINE_PALETTES) {
      assert.ok(p.mood.trim(), `${p.id}: mood is empty`);
      assert.deepEqual(Object.keys(p.roles).sort(), [...PALETTE_ROLES].sort(), `${p.id}: roles mismatch`);
      for (const r of PALETTE_ROLES) assert.match(p.roles[r], /^#[0-9A-F]{6}$/, `${p.id}.${r}`);
    }
    for (const role of ['wine', 'accent'] as const) {
      const v = WINE_PALETTES.map((p) => p.roles[role]);
      assert.equal(new Set(v).size, v.length, `two palettes share the same ${role}`);
    }
  });

  for (const p of WINE_PALETTES) {
    it(`${p.id}: meets the contrast contract`, () => {
      for (const [fg, bg, min] of RULES) {
        const ratio = contrast(p.roles[fg], p.roles[bg]);
        assert.ok(ratio >= min, `${p.id}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
      }
    });
  }

  it('getPalette falls back to the default; hasPalette rejects unknowns', () => {
    assert.equal(getPalette().id, DEFAULT_PALETTE_ID);
    assert.equal(getPalette('nope').id, DEFAULT_PALETTE_ID);
    assert.equal(getPalette(42).id, DEFAULT_PALETTE_ID);
    for (const p of WINE_PALETTES) assert.equal(getPalette(p.id), p);
    assert.equal(hasPalette('nope'), false);
    assert.equal(hasPalette(undefined), false);
  });

  it('paletteSwatch returns deep, brand, accent, canvas', () => {
    const p = getPalette();
    assert.deepEqual(paletteSwatch(p), [p.roles.wineDeep, p.roles.wine, p.roles.accent, p.roles.cream]);
  });

  it('palettes.css matches palettes.ts exactly', () => {
    const css = readFileSync(new URL('../src/templates/palettes.css', import.meta.url), 'utf8');
    const blocks = parseCss(css);
    const expected = new Map<string, Record<string, string>>([[':root', expectedVars(getPalette().roles)]]);
    for (const p of WINE_PALETTES) expected.set(`html[data-palette="${p.id}"]`, expectedVars(p.roles));
    assert.deepEqual([...blocks.keys()].sort(), [...expected.keys()].sort(), 'palettes.css selectors drifted');
    for (const [sel, vars] of expected) assert.deepEqual(blocks.get(sel), vars, `${sel} drifted from palettes.ts`);
    assert.doesNotMatch(css, /@media/, 'palettes are plain variable sets; no media overrides');
  });
});
