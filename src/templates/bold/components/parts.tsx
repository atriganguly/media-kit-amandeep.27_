// Small building blocks of the Bold design: stickers, giant numerals, section heads, QR tile.
import type { CSSProperties, ReactNode } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CountUp } from '../../../motion';
import { hasText } from '../../../pages';
import { useTemplate } from '../../context';

type Tone = 'lime' | 'pink' | 'ink' | 'line';

/** A tilted, pill-shaped label. Tilt in degrees; tone picks the fill. */
export function Sticker({ children, tone = 'lime', tilt = 0, className }: { children: ReactNode; tone?: Tone; tilt?: number; className?: string }) {
  const style = { '--bx-tilt': `${tilt}deg` } as CSSProperties;
  return (
    <span className={['bx-sticker', `bx-sticker--${tone}`, className].filter(Boolean).join(' ')} style={style}>
      {children}
    </span>
  );
}

/** A giant display numeral that counts up once on screen and prints its real value. */
export function Num({ value, className, count = true }: { value: string; className?: string; count?: boolean }) {
  if (!hasText(value)) return null;
  return <span className={['bx-num', className].filter(Boolean).join(' ')}>{count ? <CountUp value={value} duration={1100} /> : value}</span>;
}

/** Section head: giant outlined page number, sticker eyebrow and a condensed title. */
export function BxHead({
  num,
  eyebrow,
  title,
  blurb,
  as: Tag = 'h2',
  id,
}: {
  num?: number;
  eyebrow?: string;
  title: string;
  blurb?: string;
  as?: 'h2' | 'h3';
  id?: string;
}) {
  return (
    <div className="section-head bx-head">
      {num ? (
        <span className="bx-head__num" aria-hidden="true">
          {String(num).padStart(2, '0')}
        </span>
      ) : null}
      <div className="bx-head__text">
        {hasText(eyebrow) ? <p className="bx-head__eyebrow">{eyebrow}</p> : null}
        <Tag className="bx-head__title" id={id}>
          {title}
        </Tag>
        {hasText(blurb) ? <p className="bx-head__blurb">{blurb}</p> : null}
      </div>
    </div>
  );
}

/** Small uppercase label used inside tiles. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={['bx-label', className].filter(Boolean).join(' ')}>{children}</p>;
}

/** QR code in the design's QR colours (>= 7:1). Nothing when the link is blank. */
export function BxQr({ url, size = 96, title }: { url: string; size?: number; title: string }) {
  const { qr } = useTemplate();
  if (!hasText(url)) return null;
  return (
    <span className="bx-qr" style={{ background: qr.bg }}>
      <QRCodeSVG value={url} size={size} bgColor={qr.bg} fgColor={qr.fg} level="M" title={title} />
    </span>
  );
}

/** Initials from a name, for testimonial monograms. */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

/** "$2,800" style price. */
export function money(symbol: string, amount: number): string {
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
}
