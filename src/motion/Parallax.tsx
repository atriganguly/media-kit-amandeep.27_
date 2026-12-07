import { createElement, useEffect, useLayoutEffect, useRef, type HTMLAttributes, type JSX, type ReactNode } from 'react';
import '../styles/motion.css';
import { bootMotion, motionAllowed } from './env';

export interface ParallaxProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  /** Fraction of the scroll distance to drift (default 0.08). Negative drifts the other way. */
  speed?: number;
  /** Maximum offset in px (default 40). */
  max?: number;
  children?: ReactNode;
}

/**
 * Small vertical drift while the element crosses the viewport (rAF, only while on screen).
 * Uses the `translate` property, so your own `transform` stays. Off under reduced motion,
 * data-motion="off", automation and print (no offset is ever applied there).
 * Use on images and decorative shapes, never on body text.
 */
export function Parallax({ as = 'div', speed = 0.08, max = 40, className, children, ...rest }: ParallaxProps) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(bootMotion, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed() || typeof IntersectionObserver === 'undefined') return;
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      if (!motionAllowed()) {
        el.style.removeProperty('translate');
        return;
      }
      const rect = el.getBoundingClientRect();
      const delta = rect.top + rect.height / 2 - window.innerHeight / 2;
      const offset = Math.max(-max, Math.min(max, -delta * speed));
      el.style.translate = `0 ${offset.toFixed(1)}px`;
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      el.style.removeProperty('translate');
    };
  }, [speed, max]);

  return createElement(
    as,
    { ...rest, ref, className: ['parallax', className].filter(Boolean).join(' ') },
    children
  );
}
