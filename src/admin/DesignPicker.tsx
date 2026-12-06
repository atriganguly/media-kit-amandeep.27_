import { TEMPLATE_METAS } from '../templates/meta.ts';

interface DesignPickerProps {
  activeId: string;
  demoMode: boolean;
  onChoose: (id: string) => void;
}

/** Cards for choosing the look of the kit. The change shows in the live preview straight away. */
export function DesignPicker({ activeId, demoMode, onChoose }: DesignPickerProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-secondary">
        {demoMode
          ? 'Demo mode is on, so picking a design also swaps in that design’s sample content.'
          : 'Your words, numbers and photos stay exactly as they are when you change the design.'}
      </p>
      <div role="radiogroup" aria-label="Choose a design" className="space-y-3">
        {TEMPLATE_METAS.map((t) => {
          const selected = t.id === activeId;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChoose(t.id)}
              className={`block w-full rounded border p-3 text-left focus:outline-none focus:ring-1 focus:ring-bronze ${
                selected ? 'border-bronze bg-surface' : 'border-hairline bg-canvas hover:bg-surface'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink-primary" style={{ fontFamily: t.fonts.heading }}>
                  {t.label}
                </span>
                {selected && (
                  <span className="rounded-full border border-bronze px-2 py-0.5 text-[10px] font-medium text-bronze">
                    In use
                  </span>
                )}
              </span>
              <span className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                {t.swatch.map((color) => (
                  <span
                    key={color}
                    className="h-5 w-5 rounded-full border border-hairline"
                    style={{ backgroundColor: color }}
                  />
                ))}
                <span className="ml-2 text-lg leading-none text-ink-primary" style={{ fontFamily: t.fonts.heading }}>
                  Aa
                </span>
                <span className="text-xs text-ink-secondary" style={{ fontFamily: t.fonts.body }}>
                  Aa
                </span>
              </span>
              <span className="mt-2 block text-xs text-ink-secondary">{t.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
