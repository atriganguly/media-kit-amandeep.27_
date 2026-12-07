import { useId, useLayoutEffect } from 'react';
import { bootMotion } from '../motion/env';
import { useInView } from '../motion/useInView';
import type { GrowthPoint } from '../types/mediaKit';
import { areaPath, compactNumber, growthSeries, linePath, scalePoints, type Box } from './chartMath';
import './ui.css';

export interface AreaChartProps {
  points: readonly GrowthPoint[];
  /** What is measured, e.g. "Instagram followers". Accessible name + table caption. */
  label: string;
  /** Formats values for the labels and the hidden table (default 12.5K style). */
  format?: (value: number) => string;
  /** Show x labels under the chart (default true). */
  showLabels?: boolean;
  /** Value labels: only the last point (default), every point, or none. */
  showValues?: 'last' | 'all' | 'none';
  /** Dots on every point (default true). */
  showDots?: boolean;
  /** Start the y axis at zero (default false: fit the data). */
  fromZero?: boolean;
  /** viewBox aspect, width/height (default 3). */
  aspect?: number;
  className?: string;
}

const W = 600;

/**
 * Growth curve for GrowthPoint[] (pure SVG, themeable via --chart-line / --chart-area /
 * --chart-1, colours follow the design). Draws in once when visible; static in print and with
 * reduced motion. role="img" with a summary label, plus a visually hidden data table.
 * Renders nothing with fewer than two real points.
 */
export function AreaChart({
  points,
  label,
  format = compactNumber,
  showLabels = true,
  showValues = 'last',
  showDots = true,
  fromZero = false,
  aspect = 3,
  className,
}: AreaChartProps) {
  const series = growthSeries(points);
  const { ref, inView } = useInView<HTMLElement>({ rootMargin: '0px 0px -10% 0px' });
  useLayoutEffect(bootMotion, []);
  const gradient = useId().replace(/:/g, '');
  if (series.length < 2) return null;

  const H = Math.round(W / aspect);
  const box: Box = { width: W, height: H, top: 18, right: 10, bottom: 10, left: 10 };
  const pts = scalePoints(series.map((p) => p.value), box, { fromZero });
  const first = series[0];
  const last = series[series.length - 1];
  const summary = `${label}: ${format(first.value)} (${first.label}) to ${format(last.value)} (${last.label})`;

  return (
    <figure ref={ref} className={['ui-chart', inView ? 'is-drawn' : '', className].filter(Boolean).join(' ')}>
      <div className="ui-chart__plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="ui-chart__svg">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="ui-chart__stop-top" />
              <stop offset="100%" className="ui-chart__stop-bottom" />
            </linearGradient>
          </defs>
          <path className="ui-chart__area" d={areaPath(pts, H)} fill={`url(#${gradient})`} />
          <path className="ui-chart__line" d={linePath(pts)} pathLength={1} fill="none" />
          {showDots &&
            pts.map((p, i) => <circle key={i} className="ui-chart__dot" cx={p.x} cy={p.y} r={4} style={{ ['--i' as string]: i }} />)}
        </svg>
        {showValues !== 'none' && (
          <div className="ui-chart__values" aria-hidden="true">
            {pts.map((p, i) =>
              showValues === 'all' || i === pts.length - 1 ? (
                <span key={i} className="ui-chart__value" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}>
                  {format(series[i].value)}
                </span>
              ) : null
            )}
          </div>
        )}
      </div>
      {showLabels && (
        <div className="ui-chart__labels" aria-hidden="true">
          {pts.map((p, i) => (
            <span key={i} className="ui-chart__label" style={{ left: `${(p.x / W) * 100}%` }}>
              {series[i].label}
            </span>
          ))}
        </div>
      )}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {series.map((p, i) => (
            <tr key={i}>
              <th scope="row">{p.label}</th>
              <td>{format(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export interface SparklineProps {
  values: readonly number[];
  /** Accessible summary, e.g. "Followers, last 6 months, rising". */
  label: string;
  className?: string;
}

/** Tiny inline trend line (no labels). currentColor by default. */
export function Sparkline({ values, label, className }: SparklineProps) {
  const clean = values.filter((v) => Number.isFinite(v));
  const { ref, inView } = useInView<HTMLSpanElement>();
  useLayoutEffect(bootMotion, []);
  if (clean.length < 2) return null;
  const box: Box = { width: 120, height: 32, top: 3, right: 3, bottom: 3, left: 3 };
  const pts = scalePoints(clean, box);
  return (
    <span ref={ref} className={['ui-spark', 'ui-chart', inView ? 'is-drawn' : '', className].filter(Boolean).join(' ')}>
      <svg viewBox="0 0 120 32" role="img" aria-label={label} className="ui-spark__svg">
        <path className="ui-chart__area ui-spark__area" d={areaPath(pts, 32)} />
        <path className="ui-chart__line" d={linePath(pts)} pathLength={1} fill="none" />
      </svg>
    </span>
  );
}
