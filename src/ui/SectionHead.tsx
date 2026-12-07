import type { ReactNode } from 'react';
import { Reveal, type RevealVariant } from '../motion/Reveal';
import './ui.css';

export interface SectionHeadProps {
  /** Small label above the title, e.g. "02 / Audience". */
  eyebrow?: ReactNode;
  /** The heading (may contain <ScriptAccent>). */
  title: ReactNode;
  /** One or two sentences under the title. */
  blurb?: ReactNode;
  /** start (default), center, or split (title left, blurb right on md+). */
  align?: 'start' | 'center' | 'split';
  /** Heading level (default h2). */
  as?: 'h1' | 'h2' | 'h3';
  /** id for the heading (use with aria-labelledby). */
  id?: string;
  /** Reveal variant for the whole head (default 'fade-up'; false = static). */
  reveal?: RevealVariant | false;
  className?: string;
  children?: ReactNode;
}

/**
 * Section heading block. Carries `.section-head`, so print keeps it with the content that
 * follows (no orphaned headings). Restyle via .ui-section-head__eyebrow / __title / __blurb.
 */
export function SectionHead({
  eyebrow,
  title,
  blurb,
  align = 'start',
  as: Heading = 'h2',
  id,
  reveal = 'fade-up',
  className,
  children,
}: SectionHeadProps) {
  const cls = ['section-head', 'ui-section-head', `ui-section-head--${align}`, className].filter(Boolean).join(' ');
  const body = (
    <>
      <div className="ui-section-head__main">
        {eyebrow ? <p className="ui-section-head__eyebrow">{eyebrow}</p> : null}
        <Heading id={id} className="ui-section-head__title">
          {title}
        </Heading>
      </div>
      {blurb ? <p className="ui-section-head__blurb">{blurb}</p> : null}
      {children}
    </>
  );
  return reveal ? (
    <Reveal variant={reveal} className={cls}>
      {body}
    </Reveal>
  ) : (
    <div className={cls}>{body}</div>
  );
}
