import { Children, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import '../styles/motion.css';
import { bootMotion } from './env';

export interface MarqueeProps {
  children: ReactNode;
  /** Seconds per loop (default 30). Longer = slower. */
  duration?: number;
  /** Gap between items, any CSS length (default 2.5rem). */
  gap?: string;
  /** Scroll left-to-right instead. */
  reverse?: boolean;
  /** Show a small pause/play button (screen only). Hover and keyboard focus always pause. */
  pausable?: boolean;
  /** Labels for the pause button (design copy). */
  pauseLabel?: string;
  playLabel?: string;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

/**
 * CSS-only infinite ticker. Children are the items (render them as plain elements, e.g. <span>).
 * The moving copy is aria-hidden and inert, so screen readers and Tab see each item once.
 * Static, wrapped row (no animation) in print, under reduced motion, data-motion="off" and no-JS.
 */
export function Marquee({
  children,
  duration = 30,
  gap = '2.5rem',
  reverse = false,
  pausable = false,
  pauseLabel = 'Pause',
  playLabel = 'Play',
  label,
  className,
}: MarqueeProps) {
  const [paused, setPaused] = useState(false);
  useLayoutEffect(bootMotion, []);
  const style = { '--marquee-duration': `${duration}s`, '--marquee-gap': gap } as CSSProperties;
  return (
    <div
      className={['marquee', className].filter(Boolean).join(' ')}
      style={style}
      data-reverse={reverse || undefined}
      data-paused={paused || undefined}
    >
      <div className="marquee__track">
        <div className="marquee__group" role="list" aria-label={label}>
          {wrapItems(children)}
        </div>
        <div className="marquee__group marquee__clone" aria-hidden="true" inert>
          {wrapItems(children)}
        </div>
      </div>
      {pausable && (
        <button
          type="button"
          className="marquee__toggle no-print"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? playLabel : pauseLabel}
        </button>
      )}
    </div>
  );
}

function wrapItems(children: ReactNode): ReactNode {
  return Children.toArray(children).map((child, i) => (
    <div role="listitem" className="marquee__item" key={i}>
      {child}
    </div>
  ));
}
