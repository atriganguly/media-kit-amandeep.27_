import { useEffect, useRef } from 'react';
import '../styles/motion.css';

/**
 * Thin reading-progress bar fixed to the top of the viewport. Decorative (aria-hidden),
 * screen only. Colour: --scroll-progress-color (default: the design accent); height:
 * --scroll-progress-height (default 3px).
 */
export function ScrollProgress({ className }: { className?: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = bar.current;
      if (!el) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.setProperty('--scroll-progress', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return <div ref={bar} className={['scroll-progress no-print no-og', className].filter(Boolean).join(' ')} aria-hidden="true" />;
}
