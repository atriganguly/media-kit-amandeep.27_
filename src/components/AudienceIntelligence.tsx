import type { DemographicBreakdown } from '../types/mediaKit';
import { clampPercent, stackSegments } from '../utils/percent';
import { useTemplateCopy } from '../templates/context';

interface AudienceIntelligenceProps {
  audience: DemographicBreakdown;
}

export function AudienceIntelligence({ audience }: AudienceIntelligenceProps) {
  const copy = useTemplateCopy();
  const [femaleBar, maleBar, otherBar] = stackSegments([
    audience.genderSplit.female,
    audience.genderSplit.male,
    audience.genderSplit.other,
  ]);

  return (
    <section className="border-b border-hairline py-12">
      <div className="section-head mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-bronze">
            {copy.audience.eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
            {copy.audience.title}
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-ink-secondary">
          {copy.audience.blurb}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Gender & Age */}
        <div className="avoid-break border border-hairline bg-surface p-6 lg:col-span-4">
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-ink-secondary">
            {copy.audience.genderHeading}
          </h3>

          <div className="mt-4">
            <svg
              viewBox="0 0 100 6"
              className="h-2.5 w-full overflow-hidden rounded-full bg-hairline"
              role="img"
              aria-label={`Female ${audience.genderSplit.female}%, Male ${audience.genderSplit.male}%, Other ${audience.genderSplit.other}%`}
            >
              <rect x={femaleBar.x} y="0" width={femaleBar.width} height="6" className="fill-ink-primary" />
              <rect x={maleBar.x} y="0" width={maleBar.width} height="6" className="fill-bronze" />
              <rect x={otherBar.x} y="0" width={otherBar.width} height="6" className="fill-hairline" />
            </svg>
            <div className="mt-3 flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
              <span>Female {audience.genderSplit.female}%</span>
              <span className="text-bronze">Male {audience.genderSplit.male}%</span>
              <span className="text-ink-secondary">Other {audience.genderSplit.other}%</span>
            </div>
          </div>

          <h3 className="mt-8 text-xs font-medium uppercase tracking-[0.18em] text-ink-secondary">
            {copy.audience.ageHeading}
          </h3>
          <div className="mt-4 space-y-3">
            {audience.ageBrackets.map((bracket, index) => (
              <div key={`${index}-${bracket.range}`}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-ink-primary">{bracket.range}</span>
                  <span className="font-mono tabular-nums text-ink-primary">
                    {bracket.percentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-hairline">
                  <div
                    className="h-full bg-ink-primary"
                    style={{ width: `${clampPercent(bracket.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tier-1 Geo Split */}
        <div className="avoid-break border border-hairline bg-surface p-6 lg:col-span-4">
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-ink-secondary">
            {copy.audience.geoHeading}
          </h3>
          <div className="mt-4 space-y-3.5">
            {audience.topCountries.map((item, index) => (
              <div key={`${index}-${item.code}`}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-ink-primary">
                    {item.country}{' '}
                    <span className="font-mono text-[10px] text-ink-secondary">
                      ({item.code})
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-ink-primary">
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-hairline">
                  <div
                    className="h-full bg-bronze"
                    style={{ width: `${clampPercent(item.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-hairline pt-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink-secondary">
              {copy.audience.citiesLabel}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-primary">
              {audience.topCities.join(' · ')}
            </p>
          </div>
        </div>

        {/* Purchasing Power Signals */}
        <div className="avoid-break border border-hairline bg-surface p-6 lg:col-span-4">
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-ink-secondary">
            {copy.audience.signalsHeading}
          </h3>
          <div className="mt-4 divide-y divide-hairline">
            {audience.purchasingPowerSignals.map((signal, index) => (
              <div
                key={`${index}-${signal.label}`}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <span className="text-xs leading-snug text-ink-primary">
                  {signal.label}
                </span>
                <span className="shrink-0 font-mono text-base font-medium tabular-nums text-bronze">
                  {signal.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
