import {
  createElement,
  useLayoutEffect,
  type CSSProperties,
  type HTMLAttributes,
  type JSX,
  type ReactNode,
} from 'react';
import '../styles/motion.css';
import { bootMotion } from './env';
import { useInView } from './useInView';

export type RevealVariant =
  | 'fade-up'
  | 'fade'
  | 'scale-in'
  | 'slide-left'
  | 'slide-right'
  | 'mask-up'
  | 'blur-in';

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** Element to render (default div). */
  as?: keyof JSX.IntrinsicElements;
  variant?: RevealVariant;
  /** Delay in ms before this element (or the first child, with `stagger`) starts. */
  delay?: number;
  /** Animate direct children one after another, `stagger` ms apart (first 12 children). */
  stagger?: number;
  /** Overrides --reveal-duration for this element, in ms. */
  duration?: number;
  /** Overrides --reveal-distance, e.g. "40px". */
  distance?: string;
  /** IntersectionObserver rootMargin (default: trigger a little before fully in view). */
  rootMargin?: string;
  children?: ReactNode;
}

/**
 * Reveals its content once, when scrolled into view. Pure CSS states (src/styles/motion.css):
 * hidden states apply only on screen, with motion allowed and `html.js-motion` present, so
 * no-JS, print/PDF, reduced motion and `data-motion="off"` always show the final layout.
 * Uses the `translate` / `scale` / `clip-path` / `filter` / `opacity` properties only, so your
 * own `transform` (e.g. a rotated collage photo) is never overwritten.
 */
export function Reveal({
  as = 'div',
  variant = 'fade-up',
  delay,
  stagger,
  duration,
  distance,
  rootMargin = '0px 0px -10% 0px',
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>({ rootMargin });
  useLayoutEffect(bootMotion, []);

  const vars: Record<string, string> = {};
  if (delay) vars[stagger ? '--reveal-base' : '--reveal-delay'] = `${delay}ms`;
  if (stagger) vars['--reveal-stagger'] = `${stagger}ms`;
  if (duration) vars['--reveal-duration'] = `${duration}ms`;
  if (distance) vars['--reveal-distance'] = distance;

  return createElement(
    as,
    {
      ...rest,
      ref,
      className: [className, inView ? 'is-revealed' : ''].filter(Boolean).join(' ') || undefined,
      style: { ...vars, ...style } as CSSProperties,
      [stagger ? 'data-reveal-group' : 'data-reveal']: variant,
    },
    children
  );
}
