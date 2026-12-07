import type { CSSProperties, ReactNode } from 'react';
import '../styles/pages.css';
import { folio as folioText } from './pages';

export interface KitPageProps {
  /** Anchor id (from numberPages). */
  id: string;
  /** Accessible name + printed folio label. */
  label: string;
  /** 1-based index; index 1 is the one-sheet summary. */
  index: number;
  total: number;
  /** Free-form theme hook, rendered as data-page-theme (e.g. "dark", "wine", "cream"). */
  theme?: string;
  /** Opt into the compact print scale (--print-scale, default .9) to help a page fit one A4 sheet. */
  compact?: boolean;
  /**
   * Full-bleed printed page (no white page margin). Uses the named page `kit-bleed`; Chromium
   * starts a new sheet when the named page changes, so only use it for whole pages (cover, back).
   */
  bleed?: boolean;
  /** Print the small "02 / 05 · Label" folio at the end of the page (default true). */
  folio?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * One page of the kit. On screen: a section with scroll-margin for the sticky nav. In print:
 * every KitPage after the first starts a new sheet, backgrounds print, and a folio prints at the end.
 */
export function KitPage({
  id,
  label,
  index,
  total,
  theme,
  compact = false,
  bleed = false,
  folio = true,
  className,
  style,
  children,
}: KitPageProps) {
  const classes = [
    'kit-page',
    `kit-page-${index}`,
    index === 1 ? 'kit-page--first' : '',
    index === 1 && total > 1 ? 'kit-page--lead' : '',
    compact ? 'print-compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <section
      id={id}
      className={classes}
      style={style}
      aria-label={label}
      tabIndex={-1}
      data-page={index}
      data-page-theme={theme}
      data-bleed={bleed || undefined}
    >
      {children}
      {folio && total > 1 ? (
        <p className="kit-page__folio" aria-hidden="true">
          <span className="kit-page__folio-num">{folioText(index, total)}</span>
          <span className="kit-page__folio-label">{label}</span>
        </p>
      ) : null}
    </section>
  );
}
