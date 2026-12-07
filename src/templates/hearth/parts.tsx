import type { CSSProperties, ReactNode } from 'react';
import { imageLoading, Reveal } from '../../motion';
import { hasText } from '../../pages';
import type { SlideTitle } from './copy';

export type Tone = 'red' | 'cream' | 'blush';

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

/** One "slide" card: textured red, warm cream or blush. */
export function Slide({
  tone,
  num,
  className,
  children,
  keep = true,
  style,
}: {
  tone: Tone;
  /** Small numbered chip in the top corner (decorative). */
  num?: string;
  className?: string;
  children: ReactNode;
  /** Keep the whole slide on one printed sheet (default true). */
  keep?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={cx('hh-slide', `hh-slide--${tone}`, keep && 'avoid-break', className)} style={style}>
      {num ? (
        <span className="hh-slide__num" aria-hidden="true">
          {num}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** Script word over a giant condensed title; one heading element so it reads as one phrase. */
export function Head({
  t,
  as: Tag = 'h2',
  id,
  className,
  size,
}: {
  t: SlideTitle;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  size?: 'xl' | 'lg' | 'md' | 'sm';
}) {
  if (!hasText(t.title) && !hasText(t.script)) return null;
  return (
    <Tag id={id} className={cx('hh-head section-head', size && `hh-head--${size}`, className)}>
      {hasText(t.script) ? <span className="hh-head__script">{t.script} </span> : null}
      <Reveal as="span" variant="mask-up" className="hh-head__title">
        {t.title}
      </Reveal>
    </Tag>
  );
}

/** A tilted snapshot with a white border; settles into its tilt as it scrolls in. */
export function Polaroid({
  src,
  alt,
  caption,
  tilt = -3,
  className,
  eager = false,
  delay = 0,
}: {
  src: string;
  alt: string;
  caption?: string;
  tilt?: number;
  className?: string;
  eager?: boolean;
  delay?: number;
}) {
  if (!hasText(src)) return null;
  return (
    <Reveal
      as="figure"
      variant="fade-up"
      delay={delay}
      className={cx('hh-polaroid avoid-break', className)}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      <span className="hh-polaroid__frame">
        <img src={src} alt={alt} loading={eager ? 'eager' : imageLoading()} decoding="async" />
      </span>
      {hasText(caption) ? <figcaption className="hh-polaroid__cap">{caption}</figcaption> : null}
    </Reveal>
  );
}

export function money(symbol: string, n: number): string {
  return `${symbol}${Math.round(n).toLocaleString('en-US')}`;
}

/** "+25%" for a 1.25 multiplier, '' for 1. */
export function plusPercent(m: number): string {
  const p = Math.round((m - 1) * 100);
  return p === 0 ? '' : `${p > 0 ? '+' : ''}${p}%`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export { cx };
