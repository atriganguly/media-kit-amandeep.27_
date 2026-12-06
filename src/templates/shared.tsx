// Small pieces of page chrome every template layout reuses, so behaviour (skip link, demo
// ribbon, print footer, admin entry) stays identical across designs.
import type { LayoutProps } from './layout';

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink-primary focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-canvas"
    >
      Skip to content
    </a>
  );
}

export function DemoRibbon({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="bg-bronze px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-contrast">
      Demo content &mdash; sample data, not a real creator
    </div>
  );
}

export function PrintFooter({ siteUrl, lastUpdated }: { siteUrl: string; lastUpdated: string }) {
  return (
    <p className="print-only border-t border-hairline pt-3 text-center font-mono text-[9pt] text-ink-secondary">
      {siteUrl} &middot; Updated {lastUpdated}
    </p>
  );
}

export function AdminLink({ onAdmin }: Pick<LayoutProps, 'onAdmin'>) {
  if (!onAdmin) return null;
  return (
    <p className="no-print pb-6 text-center">
      <button
        type="button"
        onClick={onAdmin}
        className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-secondary underline-offset-4 hover:underline"
      >
        Admin login
      </button>
    </p>
  );
}

export interface FeatureItem {
  title: string;
  text: string;
}

/** A short row of highlights. Items with no text are skipped; renders nothing when all are empty. */
export function FeatureStrip({ items }: { items: FeatureItem[] }) {
  const shown = items.filter((i) => i.title.trim() !== '' || i.text.trim() !== '');
  if (shown.length === 0) return null;
  return (
    <section className="border-b border-hairline py-10">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {shown.map((item, index) => (
          <div key={`${index}-${item.title}`} className="avoid-break border border-hairline bg-surface p-5">
            <h3 className="font-serif text-xl font-normal text-ink-primary">{item.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** One line of availability or news. Renders nothing when empty. */
export function NoticeBanner({ text }: { text: string }) {
  if (text.trim() === '') return null;
  return (
    <p className="mt-6 border border-bronze/40 bg-bronze/10 px-4 py-2 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-bronze">
      {text}
    </p>
  );
}
