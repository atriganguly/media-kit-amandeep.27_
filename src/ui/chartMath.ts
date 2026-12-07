// Pure geometry for the SVG charts in src/ui. Node-importable (tested in tests/motion.test.ts).
import type { GrowthPoint } from '../types/mediaKit.ts';

export interface Pt {
  x: number;
  y: number;
}

export interface Box {
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Points worth plotting: a label and a finite value (the editor's blank row is dropped). */
export function growthSeries(points: readonly GrowthPoint[] | null | undefined): GrowthPoint[] {
  if (!Array.isArray(points)) return [];
  return points.filter(
    (p) => p && typeof p.label === 'string' && p.label.trim() !== '' && typeof p.value === 'number' && Number.isFinite(p.value)
  );
}

/** Maps values to evenly spaced points inside the box. Flat series sit in the middle. */
export function scalePoints(values: readonly number[], box: Box, opts: { fromZero?: boolean } = {}): Pt[] {
  if (values.length === 0) return [];
  const innerW = box.width - box.left - box.right;
  const innerH = box.height - box.top - box.bottom;
  let min = Math.min(...values);
  const max = Math.max(...values);
  if (opts.fromZero) min = Math.min(0, min);
  const range = max - min;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;
  return values.map((v, i) => ({
    x: r2(box.left + (values.length > 1 ? i * step : innerW / 2)),
    y: r2(range === 0 ? box.top + innerH / 2 : box.top + innerH - ((v - min) / range) * innerH),
  }));
}

/** Smooth path through the points without overshoot (monotone cubic, Fritsch-Carlson). */
export function linePath(pts: readonly Pt[], smooth = true): string {
  if (pts.length === 0) return '';
  const head = `M${pts[0].x},${pts[0].y}`;
  if (pts.length === 1) return head;
  if (!smooth || pts.length === 2) return head + pts.slice(1).map((p) => `L${p.x},${p.y}`).join('');
  const n = pts.length;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    m[i] = dx[i] === 0 ? 0 : (pts[i + 1].y - pts[i].y) / dx[i];
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * m[i];
      t[i + 1] = tau * b * m[i];
    }
  }
  let d = head;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const h = dx[i] / 3;
    d += `C${r2(p0.x + h)},${r2(p0.y + t[i] * h)} ${r2(p1.x - h)},${r2(p1.y - t[i + 1] * h)} ${p1.x},${p1.y}`;
  }
  return d;
}

/** Closed area under the line down to `baseline` (a y coordinate). */
export function areaPath(pts: readonly Pt[], baseline: number, smooth = true): string {
  if (pts.length < 2) return '';
  const last = pts[pts.length - 1];
  return `${linePath(pts, smooth)}L${last.x},${baseline}L${pts[0].x},${baseline}Z`;
}

/** Bar fill in percent of `max` (default: the largest value), clamped 0..100. */
export function barPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return r2(Math.min(100, Math.max(0, (value / max) * 100)));
}

export interface DonutArc {
  /** Start position, 0..100 (percent of the circle). */
  start: number;
  /** Length, 0..100. */
  length: number;
}

/** Donut arcs (percent of the circle) for the positive values; others get length 0. */
export function donutArcs(values: readonly number[]): DonutArc[] {
  const clean = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = clean.reduce((a, b) => a + b, 0);
  let start = 0;
  return clean.map((v) => {
    const length = total > 0 ? r2((v / total) * 100) : 0;
    const arc = { start: r2(start), length };
    start += length;
    return arc;
  });
}

/** 12500 -> "12.5K". Used for chart labels when no formatter is given. */
export function compactNumber(n: number): string {
  if (!Number.isFinite(n)) return '';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}
