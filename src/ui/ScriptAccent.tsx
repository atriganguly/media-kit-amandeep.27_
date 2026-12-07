import type { ReactNode } from 'react';
import './ui.css';

/**
 * One word or short phrase in the design's script face (var(--font-script)). Use sparingly:
 * one accent per section. Size with --script-scale (default 1.25em relative to the heading).
 */
export function ScriptAccent({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={['script-accent', className].filter(Boolean).join(' ')}>{children}</span>;
}
