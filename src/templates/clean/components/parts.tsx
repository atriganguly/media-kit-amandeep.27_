import type { ReactNode } from 'react';
import { Reveal, imageLoading } from '../../../motion';
import { hasText } from '../../../pages';

/** Arch-masked photo with an offset hand-drawn outline. Hidden when there is no image. */
export function Arch({
  src,
  alt,
  className,
  eager = false,
  width = 800,
  height = 1000,
  shape = 'arch',
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  width?: number;
  height?: number;
  shape?: 'arch' | 'pebble' | 'round';
}) {
  if (!hasText(src)) return null;
  return (
    <figure className={['cl-arch', `cl-arch--${shape}`, className].filter(Boolean).join(' ')}>
      <span className="cl-arch__frame">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : imageLoading()}
          decoding="async"
          {...(eager ? { fetchPriority: 'high' as const } : {})}
        />
      </span>
    </figure>
  );
}

/** Small rounded label used as the section eyebrow. */
export function Tag({ children, tone = 'sage' }: { children: ReactNode; tone?: 'sage' | 'clay' | 'light' }) {
  return <span className={`cl-tag cl-tag--${tone}`}>{children}</span>;
}

/** A soft, hand-drawn looking wave. Decorative. */
export function Wave({ className }: { className?: string }) {
  return (
    <svg className={['cl-wave', className].filter(Boolean).join(' ')} viewBox="0 0 240 12" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path d="M1 7.5c14-6 24-6 38 .5s25 5.5 39-.5 25-6 39 0 25 6.5 40 .5 24-6 39-.6 25 5 42 .6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Rising-sun mark (half circle with rays). Decorative. */
export function Sun({ className }: { className?: string }) {
  return (
    <svg className={['cl-sun', className].filter(Boolean).join(' ')} viewBox="0 0 64 40" aria-hidden="true" focusable="false">
      <path d="M12 36a20 20 0 0 1 40 0" fill="currentColor" opacity=".9" />
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M32 4v6M10 13l4 4M54 13l-4 4M3 30h5M56 30h5" />
      </g>
      <path d="M2 38.5h60" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** A small leaf/sprig. Decorative bullet. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg className={['cl-sprig', className].filter(Boolean).join(' ')} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 13C4 7 8 3.5 13.5 2.5 13 8 9.5 12 3 13Z" fill="currentColor" opacity=".85" />
      <path d="M3 13 9 7" stroke="var(--cl-oat)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/** Section heading: soft pill eyebrow, light serif title, optional blurb. Kept with what follows in print. */
export function Head({
  eyebrow,
  title,
  blurb,
  as: H = 'h2',
  id,
  tone,
  align = 'start',
}: {
  eyebrow?: string;
  title: string;
  blurb?: string;
  as?: 'h2' | 'h3';
  id?: string;
  tone?: 'sage' | 'clay' | 'light';
  align?: 'start' | 'center';
}) {
  if (!hasText(title)) return null;
  return (
    <Reveal as="div" variant="blur-in" className={`section-head cl-head cl-head--${align}`}>
      {hasText(eyebrow) ? <Tag tone={tone}>{eyebrow}</Tag> : null}
      <H id={id} className="cl-head__title">
        {title}
      </H>
      {hasText(blurb) ? <p className="cl-head__blurb">{blurb}</p> : null}
      <Wave className="cl-head__wave" />
    </Reveal>
  );
}

/** Splits "Move: pilates and gentle strength" into a lead word and the rest. */
export function splitPillar(text: string): { lead: string; rest: string } {
  const m = /^\s*([^:–—-]{1,24})\s*[:–—-]\s*(.+)$/.exec(text);
  return m ? { lead: m[1].trim(), rest: m[2].trim() } : { lead: '', rest: text.trim() };
}

/** "Freya Lindqvist" -> ["Freya", "Lindqvist"] (last word on its own line, set in italic). */
export function splitName(full: string): [string, string] {
  const parts = full.trim().split(/\s+/);
  if (parts.length < 2) return [full.trim(), ''];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}
