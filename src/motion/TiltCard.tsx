import {
  createElement,
  useEffect,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type JSX,
  type ReactNode,
} from 'react';
import '../styles/motion.css';
import { bootMotion, motionAllowed } from './env';

export interface TiltCardProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  /** Maximum tilt in degrees (default 6). */
  max?: number;
  children?: ReactNode;
}

/**
 * Gentle 3D tilt that follows a mouse/trackpad pointer (fine pointers only; never on touch).
 * Writes --tilt-x / --tilt-y; the CSS applies `transform` on this element, so put your own
 * transforms on a child. Flat in print, under reduced motion and data-motion="off".
 */
export function TiltCard({ as = 'div', max = 6, className, children, ...rest }: TiltCardProps) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(bootMotion, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    let next = { x: 0, y: 0 };
    const apply = () => {
      raf = 0;
      el.style.setProperty('--tilt-x', `${next.x.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${next.y.toFixed(2)}deg`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !motionAllowed()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      next = { x: -py * 2 * max, y: px * 2 * max };
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      next = { x: 0, y: 0 };
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);

  return createElement(
    as,
    { ...rest, ref, className: ['tilt-card', className].filter(Boolean).join(' ') },
    children
  );
}
