import { useLayoutEffect, type CSSProperties, type ReactNode } from 'react';
import { bootMotion } from '../motion/env';
import { useInView } from '../motion/useInView';
import { donutArcs } from './chartMath';
import './ui.css';

export interface DonutSegment {
  label: string;
  value: number;
  /** Text for the legend (default: the value + `unit`). */
  display?: string;
  /** Any CSS colour (default var(--chart-N)). */
  color?: string;
}

export interface DonutProps {
  segments: readonly DonutSegment[];
  /** Accessible name, e.g. "Audience by gender". */
  label: string;
  /** Content in the hole (e.g. a big "86%" and a small caption). */
  center?: ReactNode;
  /** Ring thickness in viewBox units (circle is 42 wide; default 5). */
  thickness?: number;
  /** Show the legend list (default true). Without it a hidden data table is rendered. */
  legend?: boolean;
  unit?: string;
  className?: string;
}

const R = 15.91549430918954; // circumference = 100, so arc lengths are percentages

/**
 * Donut chart in pure SVG. Segments sweep in once when visible; static in print / reduced
 * motion. Colours: --chart-1..6 (or `color`), track --chart-track, size via CSS (--donut-size).
 */
export function Donut({ segments, label, center, thickness = 5, legend = true, unit = '', className }: DonutProps) {
  const rows = segments.filter((s) => s && s.label.trim() !== '' && Number.isFinite(s.value) && s.value > 0);
  const { ref, inView } = useInView<HTMLElement>({ rootMargin: '0px 0px -10% 0px' });
  useLayoutEffect(bootMotion, []);
  if (rows.length === 0) return null;
  const arcs = donutArcs(rows.map((r) => r.value));
  const gap = rows.length > 1 ? 0.6 : 0;
  const colour = (s: DonutSegment, i: number) => s.color ?? `var(--chart-${(i % 6) + 1})`;
  const text = (s: DonutSegment) => s.display ?? `${s.value}${unit}`;

  return (
    <figure ref={ref} className={['ui-donut', inView ? 'is-drawn' : '', className].filter(Boolean).join(' ')}>
      <div className="ui-donut__ring">
        <svg viewBox="0 0 42 42" role="img" aria-label={`${label}: ${rows.map((s) => `${s.label} ${text(s)}`).join(', ')}`}>
          <circle className="ui-donut__track" cx="21" cy="21" r={R} fill="none" strokeWidth={thickness} />
          {rows.map((s, i) => {
            const len = Math.max(0, arcs[i].length - gap);
            return (
              <circle
                key={`${i}-${s.label}`}
                className="ui-donut__seg"
                cx="21"
                cy="21"
                r={R}
                fill="none"
                strokeWidth={thickness}
                style={
                  {
                    stroke: colour(s, i),
                    strokeDasharray: `${len} ${100 - len}`,
                    strokeDashoffset: 25 - arcs[i].start,
                    '--i': i,
                  } as CSSProperties
                }
              />
            );
          })}
        </svg>
        {center ? <div className="ui-donut__center">{center}</div> : null}
      </div>
      {legend ? (
        <ul className="ui-donut__legend">
          {rows.map((s, i) => (
            <li key={`${i}-${s.label}`} className="ui-donut__key">
              <span className="ui-donut__swatch" style={{ background: colour(s, i) }} aria-hidden="true" />
              <span className="ui-donut__key-label">{s.label}</span>
              <span className="ui-donut__key-value">{text(s)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <table className="sr-only">
          <caption>{label}</caption>
          <tbody>
            {rows.map((s, i) => (
              <tr key={i}>
                <th scope="row">{s.label}</th>
                <td>{text(s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}
