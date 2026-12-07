import { useEffect, useRef, useState, type MouseEvent } from 'react';
import '../styles/pages.css';
import { motionAllowed } from '../motion/env';

export interface PageNavItem {
  id: string;
  label: string;
}

export interface PageNavProps {
  pages: readonly PageNavItem[];
  /** Accessible name of the nav landmark (design copy). */
  label?: string;
  /**
   * bar  = sticky top bar; on small screens a compact, swipeable pill row (default).
   * rail = fixed dots on the right edge with labels on hover/focus; large screens only
   *        (pair it with a `bar` that you hide on lg if you want both).
   */
  variant?: 'bar' | 'rail';
  /** Show "01" style numbers before labels (bar only). */
  numbered?: boolean;
  className?: string;
}

/**
 * Page navigation with scroll-spy. Native links (Tab / Enter work everywhere), aria-current on the
 * active page, smooth scroll unless reduced motion, focus moves to the page for screen readers.
 * Screen only (.no-print .no-og). Renders nothing with fewer than two pages.
 */
export function PageNav({ pages, label = 'Pages', variant = 'bar', numbered = false, className }: PageNavProps) {
  const [active, setActive] = useState(pages[0]?.id ?? '');
  const list = useRef<HTMLOListElement>(null);
  const ids = pages.map((p) => p.id).join('|');

  // Scroll-spy: the active page is the one crossing a thin band ~30% down the viewport.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const els = ids
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-30% 0px -65% 0px', threshold: 0 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  // Keep the active pill visible in the compact (scrollable) bar without moving the page.
  useEffect(() => {
    const ol = list.current;
    if (!ol || variant !== 'bar' || ol.scrollWidth <= ol.clientWidth) return;
    const item = ol.querySelector<HTMLElement>('[aria-current]');
    if (!item) return;
    const left = item.offsetLeft - (ol.clientWidth - item.offsetWidth) / 2;
    ol.scrollTo({ left, behavior: motionAllowed() ? 'smooth' : 'auto' });
  }, [active, variant]);

  if (pages.length < 2) return null;

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto', block: 'start' });
    target.focus({ preventScroll: true });
    history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
    setActive(id);
  };

  return (
    <nav
      aria-label={label}
      className={['page-nav', `page-nav--${variant}`, 'no-print', 'no-og', className].filter(Boolean).join(' ')}
    >
      <ol ref={list} className="page-nav__list">
        {pages.map((page, i) => (
          <li key={page.id} className="page-nav__item">
            <a
              href={`#${page.id}`}
              className="page-nav__link"
              aria-current={page.id === active ? 'location' : undefined}
              onClick={(e) => go(e, page.id)}
            >
              {variant === 'rail' ? <span className="page-nav__dot" aria-hidden="true" /> : null}
              {numbered && variant === 'bar' ? (
                <span className="page-nav__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              ) : null}
              <span className="page-nav__label">{page.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
