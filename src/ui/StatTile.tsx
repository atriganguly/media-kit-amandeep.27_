import type { ReactNode } from 'react';
import { CountUp } from '../motion/CountUp';
import './ui.css';

export interface StatTileProps {
  label: ReactNode;
  /** Display string, e.g. "2.4M". Counted up on first view when it holds one number. */
  value: string;
  note?: ReactNode;
  /** Optional icon / sparkline slot above the value. */
  icon?: ReactNode;
  /** Disable the count-up (default true = animate). */
  countUp?: boolean;
  as?: 'div' | 'li';
  className?: string;
}

/**
 * One KPI tile. Renders nothing when value is blank. Restyle via .stat-tile, .stat-tile__value
 * (uses --font-numeric), .stat-tile__label, .stat-tile__note. Never splits across printed pages.
 */
export function StatTile({ label, value, note, icon, countUp = true, as: Tag = 'div', className }: StatTileProps) {
  if (value.trim() === '') return null;
  return (
    <Tag className={['stat-tile', 'avoid-break', className].filter(Boolean).join(' ')}>
      {icon ? <span className="stat-tile__icon">{icon}</span> : null}
      <span className="stat-tile__value">{countUp ? <CountUp value={value} /> : value}</span>
      <span className="stat-tile__label">{label}</span>
      {note ? <span className="stat-tile__note">{note}</span> : null}
    </Tag>
  );
}
