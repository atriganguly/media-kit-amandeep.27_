/** Clamp to 0..100 for CSS/SVG bar widths; non-finite input becomes 0. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 100);
}

/**
 * Lay consecutive percentage segments out on a 0..100 track. Each segment is
 * clamped and never extends past 100, so bad data cannot overflow the bar.
 */
export function stackSegments(values: readonly number[]): Array<{ x: number; width: number }> {
  let x = 0;
  return values.map((value) => {
    const width = Math.min(clampPercent(value), 100 - x);
    const segment = { x, width };
    x += width;
    return segment;
  });
}
