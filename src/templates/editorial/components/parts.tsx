// Small Editorial building blocks: department heads, hairline rules, numerals, the top bar.
import type { ReactNode } from 'react';
import { CountUp, Reveal } from '../../../motion';
import { hasText } from '../../../pages';
import { ALL_VERTICALS } from '../../../types/mediaKit';
import { downloadVCard } from '../../../utils/vcard';
import type { LayoutProps } from '../../layout';
import { editorialCopy as c } from '../copy';

/** Two-digit folio number, "02". */
export const pad2 = (n: number) => String(n).padStart(2, '0');

/** A hairline that draws itself in from the left (static in print / reduced motion). */
export function Rule({ className = '', double = false }: { className?: string; double?: boolean }) {
  return (
    <Reveal
      variant="fade"
      duration={1200}
      className={`ed-rule ${double ? 'ed-rule--double' : ''} ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Department head: a numbered department line between hairlines and a large serif headline.
 * Renders nothing when both the department and the title are blank.
 */
export function DeptHead({
  num,
  dept,
  title,
  dek,
  id,
  as: Tag = 'h2',
  align = 'start',
  tone,
}: {
  num?: number;
  dept: string;
  title?: string;
  dek?: string;
  id?: string;
  as?: 'h2' | 'h3';
  align?: 'start' | 'center';
  tone?: 'noir';
}) {
  if (!hasText(dept) && !hasText(title)) return null;
  return (
    <div className={`section-head ed-head ed-head--${align} ${tone ? `ed-head--${tone}` : ''}`}>
      <Reveal variant="fade" className="ed-head__dept">
        {num ? <span className="ed-head__num">{pad2(num)}</span> : null}
        <span>{dept}</span>
      </Reveal>
      {hasText(title) ? (
        <Reveal as={Tag} variant="mask-up" id={id} className="ed-head__title">
          {title}
        </Reveal>
      ) : (
        <Tag id={id} className="sr-only">
          {dept}
        </Tag>
      )}
      {hasText(dek) ? <p className="ed-head__dek">{dek}</p> : null}
    </div>
  );
}

/** A big serif numeral with a small-caps label underneath; nothing when the value is blank. */
export function Figure({
  value,
  label,
  note,
  size = 'md',
  as: Tag = 'div',
  countUp = true,
}: {
  value: string;
  label: string;
  note?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  as?: 'div' | 'li';
  countUp?: boolean;
}) {
  if (!hasText(value)) return null;
  return (
    <Tag className={`ed-figure ed-figure--${size}`}>
      <span className="ed-figure__value">{countUp ? <CountUp value={value} duration={1600} /> : value}</span>
      {hasText(label) ? <span className="ed-figure__label">{label}</span> : null}
      {hasText(note) ? <span className="ed-figure__note">{note}</span> : null}
    </Tag>
  );
}

/** Italic serif pull quote with a hanging quotation mark. */
export function PullQuote({ children, cite, className = '' }: { children: ReactNode; cite?: string; className?: string }) {
  return (
    <figure className={`ed-pull avoid-break ${className}`}>
      <blockquote className="ed-pull__quote">
        <span className="ed-pull__mark" aria-hidden="true">
          &ldquo;
        </span>
        {children}
      </blockquote>
      {hasText(cite) ? <figcaption className="ed-pull__cite">{cite}</figcaption> : null}
    </figure>
  );
}

/** Screen-only top bar: monogram, the vertical filter, save contact and PDF. */
export function TopBar(props: LayoutProps) {
  const { kitData, liveMeta, activeVertical, onSelectVertical, isCustomView } = props;
  const { creator, verticals, meta } = kitData;
  const initials =
    creator.initials?.trim() ||
    creator.fullName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 3);
  const pdfHref = meta.canonicalPdfPath;
  const shown = verticals.filter((v) => hasText(v.shortLabel) || hasText(v.label));
  return (
    <div className="ed-topbar no-print no-og">
      <div className="ed-topbar__inner">
        <a href="#overview" className="ed-topbar__mark" aria-label={creator.fullName}>
          <span className="ed-topbar__mono" aria-hidden="true">
            {initials}
          </span>
          <span className="ed-topbar__label">{c.utilityLabel}</span>
        </a>
        {shown.length > 1 ? (
          <div className="ed-topbar__filters" role="group" aria-label={c.showcase.eyebrow}>
            {shown.map((v) => (
              <button
                key={v.id}
                type="button"
                className="ed-topbar__filter"
                aria-pressed={v.id === activeVertical}
                title={v.description || undefined}
                onClick={() => onSelectVertical(v.id)}
              >
                {v.shortLabel || v.label}
              </button>
            ))}
          </div>
        ) : null}
        <div className="ed-topbar__actions">
          <button type="button" className="ed-btn ed-btn--ghost" onClick={() => downloadVCard({ ...kitData, meta: liveMeta })}>
            {c.closing.saveContact}
          </button>
          {isCustomView || activeVertical !== ALL_VERTICALS ? (
            <button type="button" className="ed-btn ed-btn--ink" onClick={() => window.print()}>
              {c.closing.pdf}
            </button>
          ) : hasText(pdfHref) ? (
            <a className="ed-btn ed-btn--ink" href={pdfHref} download={meta.pdfFileName || undefined}>
              {c.closing.pdf}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
