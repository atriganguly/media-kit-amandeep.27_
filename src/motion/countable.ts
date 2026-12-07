// Pure helpers for <CountUp>. Node-importable (tested in tests/motion.test.ts).
// A "countable" string has exactly one number in it ("2.4M", "4.8%", "$1,200", "x3").
// Everything around the number (prefix/suffix), the decimal places and the thousands
// grouping are kept, and the final frame is always the original string, character for character.

export interface Countable {
  prefix: string;
  value: number;
  decimals: number;
  /** The number was written with comma thousands separators ("1,200"). */
  grouped: boolean;
  suffix: string;
  /** The original string. */
  source: string;
}

const NUMBER = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;

/** Parses a display value; returns null when it is not safe to animate (0 or 2+ numbers, odd formats). */
export function parseCountable(input: unknown): Countable | null {
  if (typeof input !== 'string' || input.length > 64) return null;
  const matches = [...input.matchAll(NUMBER)];
  if (matches.length !== 1) return null;
  const raw = matches[0][0];
  const start = matches[0].index ?? 0;
  const plain = raw.replace(/,/g, '');
  const value = Number(plain);
  if (!Number.isFinite(value)) return null;
  const countable: Countable = {
    prefix: input.slice(0, start),
    value,
    decimals: plain.includes('.') ? plain.length - plain.indexOf('.') - 1 : 0,
    grouped: raw.includes(','),
    suffix: input.slice(start + raw.length),
    source: input,
  };
  // Leading zeros ("007") or anything else that would not round-trip stays static.
  return formatCountable(countable, value) === input ? countable : null;
}

/** Renders `n` in the same shape as the source string. */
export function formatCountable(c: Countable, n: number): string {
  const safe = Number.isFinite(n) ? Math.max(0, n) : 0;
  const [int, frac] = safe.toFixed(c.decimals).split('.');
  const grouped = c.grouped ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : int;
  return c.prefix + grouped + (frac === undefined ? '' : `.${frac}`) + c.suffix;
}

/** easeOutExpo, clamped to 0..1. */
export function easeOutExpo(t: number): number {
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  return 1 - 2 ** (-10 * t);
}

/** Frame text at progress `t` (0..1). At t >= 1 this is exactly `c.source`. */
export function countableAt(c: Countable, t: number): string {
  if (t >= 1) return c.source;
  return formatCountable(c, c.value * easeOutExpo(t));
}
