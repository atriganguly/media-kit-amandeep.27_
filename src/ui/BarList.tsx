import { useLayoutEffect, type CSSProperties } from 'react';
import { bootMotion } from '../motion/env';
import { useInView } from '../motion/useInView';
import { barPercent } from './chartMath';
import './ui.css';

export interface BarItem {
  label: string;
  value: number;
  /** Text shown for the value (default: the number, plus `unit`). */
  display?: string;
}

export interface BarListProps {
  items: readonly BarItem[];
  /** Value that fills a bar completely (default: the largest value; use 100 for percentages). */
  max?: number;
  /** Appended to plain values, e.g. "%". */
  unit?: string;
  /** Accessible name of the list (design copy). */
  label?: string;
  className?: string;
}

/**
 * Horizontal bars (cities, age bands, formats). Real text rows, so screen readers read
 * "label, value" naturally. Bars grow in once when visible; static in print / reduced motion.
 * Themeable: --bar-fill (default --chart-1), --bar-track, --bar-height. Blank rows are skipped.
 */
export function BarList({ items, max, unit = '', label, className }: BarListProps) {
  const rows = items.filter((i) => i && i.label.trim() !== '' && Number.isFinite(i.value));
  const { ref, inView } = useInView<HTMLUListElement>({ rootMargin: '0px 0px -10% 0px' });
  useLayoutEffect(bootMotion, []);
  if (rows.length === 0) return null;
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <ul ref={ref} aria-label={label} className={['ui-barlist', inView ? 'is-drawn' : '', className].filter(Boolean).join(' ')}>
      {rows.map((row, i) => (
        <li key={`${i}-${row.label}`} className="ui-bar" style={{ '--bar': `${barPercent(row.value, top)}%`, '--i': i } as CSSProperties}>
          <span className="ui-bar__label">{row.label}</span>
          <span className="ui-bar__value">{row.display ?? `${row.value}${unit}`}</span>
          <span className="ui-bar__track" aria-hidden="true">
            <span className="ui-bar__fill" />
          </span>
        </li>
      ))}
    </ul>
  );
}
