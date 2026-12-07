import { templatePalettes, TEMPLATE_METAS } from '../templates/meta.ts';
import { getPalette, paletteSwatch } from '../templates/palettes.ts';

interface DesignPickerProps {
  activeId: string;
  demoMode: boolean;
  onChoose: (id: string) => void;
  /** Colours in use (null when the active design has no colour choice). */
  paletteId?: string | null;
  onChoosePalette?: (id: string) => void;
}

/** Cards for choosing the look of the kit. The change shows in the live preview straight away. */
export function DesignPicker({ activeId, demoMode, onChoose, paletteId, onChoosePalette }: DesignPickerProps) {
  const palettes = templatePalettes(activeId);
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
            <div key={t.id} className="space-y-2">
              <button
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
                <span className="mt-1 block text-[11px] font-medium text-ink-secondary">Made for: {t.niche}</span>
                <span className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                  {t.swatch.map((color, i) => (
                    <span
                      key={`${color}-${i}`}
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
              {selected && palettes.length > 0 && onChoosePalette && (
                <PalettePicker ids={palettes} activeId={paletteId ?? palettes[0]} onChoose={onChoosePalette} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PalettePicker({ ids, activeId, onChoose }: { ids: string[]; activeId: string; onChoose: (id: string) => void }) {
  return (
    <div className="rounded border border-hairline bg-canvas p-3">
      <p id="palette-picker-label" className="text-xs font-medium text-ink-primary">
        Colours
      </p>
      <p className="mb-2 text-[11px] text-ink-secondary">Pick the colour mood for this design. Your content stays the same.</p>
      <div role="radiogroup" aria-labelledby="palette-picker-label" className="grid grid-cols-1 gap-2">
        {ids.map((id) => {
          const p = getPalette(id);
          const selected = id === activeId;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChoose(id)}
              title={p.mood}
              className={`flex items-center gap-2 rounded border px-2 py-1.5 text-left focus:outline-none focus:ring-1 focus:ring-bronze ${
                selected ? 'border-bronze bg-surface' : 'border-hairline hover:bg-surface'
              }`}
            >
              <span className="flex shrink-0" aria-hidden="true">
                {paletteSwatch(p).map((color, i) => (
                  <span
                    key={`${color}-${i}`}
                    className="-ml-1 h-5 w-5 rounded-full border border-white first:ml-0"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-ink-primary">{p.label}</span>
                <span className="block truncate text-[11px] text-ink-secondary">{p.mood}</span>
              </span>
              {selected && <span className="ml-auto text-[10px] font-medium text-bronze">In use</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
