// Kindred building blocks: the script-over-condensed heading, the "family circles" motif,
// arch-masked photos and small pure helpers. Everything renders its final state without JS.
import type { ReactNode } from 'react';
import { Reveal } from '../../../motion';
import type { DemographicBreakdown } from '../../../types/mediaKit';

export const has = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

/** "Raise: gentle parenting" -> ["Raise", "gentle parenting"]; no separator -> ["", text]. */
export function splitLead(text: string): [string, string] {
  const m = /^\s*([^:—–]{2,18}?)\s*(?::|\s[—–-]\s)\s*(.+)$/.exec(text);
  return m ? [m[1], m[2]] : ['', text.trim()];
}

/** Parses "61%" / "61" into 61 (0-100), else null. */
export function percentOf(value: string): number | null {
  const m = /^\s*(\d{1,3}(?:\.\d+)?)\s*%\s*$/.exec(value);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 0 && n <= 100 ? n : null;
}

/** The core age band: the largest bracket, merged with the next largest when they touch (25-34 + 35-44 = 25-44). */
export function coreAge(brackets: DemographicBreakdown['ageBrackets']): { range: string; pct: number } | null {
  const list = brackets.filter((b) => has(b.range) && b.percentage > 0).sort((a, b) => b.percentage - a.percentage);
  if (list.length === 0) return null;
  const [a, b] = list;
  const ends = (r: string) => /^(\d+)\s*-\s*(\d+)$/.exec(r.trim());
  if (b) {
    const [lo, hi] = [ends(a.range), ends(b.range)].sort((x, y) => Number(x?.[1] ?? 0) - Number(y?.[1] ?? 0));
    if (lo && hi && Number(hi[1]) === Number(lo[2]) + 1) {
      return { range: `${lo[1]}-${hi[2]}`, pct: Math.min(100, a.percentage + b.percentage) };
    }
  }
  return { range: a.range.trim(), pct: a.percentage };
}

export function firstWordSplit(name: string): [string, string] {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? [parts[0], parts.slice(1).join(' ')] : [parts[0] ?? '', ''];
}

/** Section heading: a signed script lead-in tucked over a condensed title, plus a page number. */
export function KHead({
  script,
  title,
  num,
  blurb,
  id,
  as: H = 'h2',
  className,
}: {
  script?: string;
  title: string;
  num?: string;
  blurb?: ReactNode;
  id?: string;
  as?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <Reveal variant="fade-up" className={['section-head', 'k-head', className].filter(Boolean).join(' ')}>
      {num ? (
        <p className="k-head__num" aria-hidden="true">
          {num}
        </p>
      ) : null}
      <H id={id} className="k-head__title">
        {has(script) ? <span className="k-script k-head__script">{script} </span> : null}
        <span className="k-head__word">{title}</span>
      </H>
      <Swash className="k-head__swash" />
      {blurb ? <p className="k-head__blurb">{blurb}</p> : null}
    </Reveal>
  );
}

/** The hand-drawn underline under a script word; draws in on screen, static in print. */
export function Swash({ className }: { className?: string }) {
  return (
    <svg className={['k-swash', className].filter(Boolean).join(' ')} viewBox="0 0 220 18" aria-hidden="true" focusable="false">
      <path d="M3 13 C 50 3, 120 2, 217 9" pathLength={1} />
    </svg>
  );
}

/** "Family circles": concentric rings with one satellite dot. Decorative. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg className={['k-rings', className].filter(Boolean).join(' ')} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="97" />
      <circle cx="100" cy="100" r="74" />
      <circle cx="100" cy="100" r="51" />
      <circle className="k-rings__dot" cx="168.6" cy="31.4" r="6" />
    </svg>
  );
}

/** A circular percentage ring (static SVG; the arc is the real value, so it prints). */
export function RingStat({ pct, value, label }: { pct: number; value: string; label: string }) {
  const r = 15.9155;
  return (
    <figure className="k-ring">
      <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
        <circle className="k-ring__track" cx="18" cy="18" r={r} />
        <circle className="k-ring__arc" cx="18" cy="18" r={r} strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset="25" />
      </svg>
      <figcaption>
        <span className="k-ring__value">{value}</span>
        <span className="k-ring__label">{label}</span>
      </figcaption>
    </figure>
  );
}

/** Arch-topped photo frame (the design's signature mask). */
export function Arch({
  src,
  alt,
  className,
  loading,
  priority = false,
  width = 800,
  height = 1000,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  if (!has(src)) return null;
  return (
    <figure className={['k-arch', className].filter(Boolean).join(' ')}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : loading}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
      />
    </figure>
  );
}

/** Small uppercase label used on every tile. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={['k-label', className].filter(Boolean).join(' ')}>{children}</p>;
}
