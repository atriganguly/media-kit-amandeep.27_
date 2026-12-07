import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import '../styles/motion.css';
import { countableAt, parseCountable } from './countable';
import { bootMotion, motionAllowed } from './env';
import { useInView } from './useInView';

export interface CountUpProps {
  /** Display string, e.g. "2.4M", "4.8%", "$1,200". Non-numeric strings render as-is. */
  value: string;
  /** Animation length in ms (default 1400). */
  duration?: number;
  className?: string;
}

/**
 * Counts the number inside `value` up from 0 the first time it scrolls into view (rAF,
 * easeOutExpo). The real string is always in the DOM (readable by screen readers, and the
 * only thing shown in print); the moving digits are an aria-hidden overlay on top of it, so
 * the width never jumps. Under reduced motion, data-motion="off", automation or print the
 * final value renders immediately.
 */
export function CountUp({ value, duration = 1400, className }: CountUpProps) {
  const countable = useMemo(() => parseCountable(value), [value]);
  const { ref, inView } = useInView<HTMLSpanElement>({ skip: !countable });
  // null = not animating (show the real value only).
  const [frame, setFrame] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    bootMotion();
    // Before paint: start from zero only when we will actually animate.
    if (countable && !done && motionAllowed() && countable.value > 0) setFrame(countableAt(countable, 0));
    else setFrame(null);
  }, [countable, done]);

  useEffect(() => {
    if (!countable || !inView || done || !motionAllowed()) return;
    let raf = 0;
    let start = 0;
    const finish = () => {
      setFrame(null);
      setDone(true);
    };
    const tick = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / Math.max(1, duration);
      if (t >= 1) return finish();
      setFrame(countableAt(countable, t));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('beforeprint', finish);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('beforeprint', finish);
    };
  }, [countable, inView, done, duration]);

  // After the first run, new values (live editor preview) simply show: no re-animation.
  const classes = ['count-up', frame !== null ? 'is-counting' : '', className].filter(Boolean).join(' ');
  return (
    <span ref={ref} className={classes}>
      <span className="count-up__final">{value}</span>
      {frame !== null && (
        <span className="count-up__frame" aria-hidden="true">
          {frame}
        </span>
      )}
    </span>
  );
}
