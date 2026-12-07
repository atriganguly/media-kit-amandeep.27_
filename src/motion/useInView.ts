import { useCallback, useEffect, useState } from 'react';

export interface InViewOptions {
  rootMargin?: string;
  threshold?: number;
  /** Stop observing after the first hit (default true). */
  once?: boolean;
  /** Do not observe; report `initial` forever. */
  skip?: boolean;
  /** Value before the observer reports (default false). */
  initial?: boolean;
}

/**
 * IntersectionObserver as a hook. `ref` is a callback ref, so observation starts whenever the
 * element appears (also when a component first renders null and later renders the element).
 * Without IntersectionObserver support it reports `true`, so content never stays hidden.
 * StrictMode-safe (observer is disconnected on cleanup).
 */
export function useInView<T extends Element = HTMLElement>(
  options: InViewOptions = {}
): { ref: (node: T | null) => void; inView: boolean } {
  const { rootMargin = '0px', threshold = 0, once = true, skip = false, initial = false } = options;
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(initial);
  const ref = useCallback((el: T | null) => setNode(el), []);

  useEffect(() => {
    if (skip || !node) return;
    if (once && inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin, threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin, threshold, once, skip, inView]);

  return { ref, inView };
}
