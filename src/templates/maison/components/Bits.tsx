// Small building blocks of the Maison deck: tiles, tile titles, the script flourish, page heads.
import type { ReactNode } from 'react';
import { CountUp, Reveal } from '../../../motion';
import { hasText } from '../../../pages';

export type Tone = 'paper' | 'wine' | 'deep' | 'blush';

export function Tile({
  tone = 'paper',
  className,
  children,
  as: Tag = 'div',
  labelledBy,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
  as?: 'div' | 'section' | 'article' | 'li' | 'figure';
  labelledBy?: string;
}) {
  return (
    <Tag className={['mz-tile', `mz-tile--${tone}`, 'avoid-break', className].filter(Boolean).join(' ')} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  );
}

/** The script flourish: one word, decorative (hidden from screen readers), wiped in on screen. */
export function ScriptWord({ children, className }: { children: string; className?: string }) {
  if (!hasText(children)) return null;
  return (
    <Reveal as="span" variant="fade" className={['mz-script', className].filter(Boolean).join(' ')} aria-hidden="true">
      {children}
    </Reveal>
  );
}

/** Condensed caps tile title with an optional script word. */
export function TileTitle({
  children,
  script,
  as: Tag = 'h3',
  id,
}: {
  children: ReactNode;
  script?: string;
  as?: 'h2' | 'h3' | 'h4';
  id?: string;
}) {
  return (
    <Tag id={id} className="mz-tt">
      <span className="mz-tt__text">{children}</span>
      {script ? <ScriptWord className="mz-tt__script">{script}</ScriptWord> : null}
    </Tag>
  );
}

/** The slide header that opens every expanded page: page number tile + huge title + script. */
export function PageHead({ index, title, script, id, aside }: { index: number; title: string; script?: string; id: string; aside?: ReactNode }) {
  return (
    <div className="mz-phead section-head">
      <span className="mz-phead__num" aria-hidden="true">
        {String(index).padStart(2, '0')}
      </span>
      <h2 id={id} className="mz-phead__title">
        {title}
      </h2>
      {script ? <ScriptWord className="mz-phead__script">{script}</ScriptWord> : null}
      {aside ? <div className="mz-phead__aside">{aside}</div> : null}
    </div>
  );
}

/** A big condensed number that counts up once on screen; prints the real value. */
export function BigNum({ value, className }: { value: string; className?: string }) {
  return (
    <span className={['mz-num', className].filter(Boolean).join(' ')}>
      <CountUp value={value} duration={1200} />
    </span>
  );
}

export function TikTokGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M16.6 3c.3 2.2 1.6 3.7 3.9 3.9v3.1c-1.4.1-2.7-.3-3.9-1v6.1c0 3.3-2.5 5.9-5.8 5.9S5 18.4 5 15.2s2.7-5.9 6-5.8v3.2c-1.5-.2-2.8.9-2.8 2.6 0 1.5 1.2 2.7 2.7 2.7 1.6 0 2.7-1.2 2.7-2.9V3h3z"
      />
    </svg>
  );
}

/** Splits a full name into a first line and the rest, for the two-line display name. */
export function splitName(fullName: string): [string, string] {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return [parts[0] ?? '', ''];
  return [parts[0], parts.slice(1).join(' ')];
}

/** "https://x.github.io/repo/" -> "x.github.io/repo". */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export function igHref(handle: string, url: string): string {
  if (hasText(url)) return url;
  return `https://instagram.com/${handle.replace(/^@/, '')}`;
}

export function tiktokHref(handle: string): string {
  return `https://www.tiktok.com/@${handle.replace(/^@/, '')}`;
}
