// The dashboard pages: Growth (dark bento), Audience (cream bento) and Pillars + funnel.
import { CountUp, Reveal } from '../../../motion';
import { KitPage, filledItems, type PageInfo } from '../../../pages';
import { AreaChart, BarList, Donut, compactNumber } from '../../../ui';
import { ALL_VERTICALS, type DemographicBreakdown, type ExpandedData, type FormatMetric, type MediaKitData } from '../../../types/mediaKit';
import type { KindredCopy } from '../copy';
import { KHead, Label, has, splitLead } from './parts';

const pad = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ Growth */

export function growthHasContent(x: ExpandedData, formats: FormatMetric[]): boolean {
  const pts = x.growth.filter((g) => has(g.label) && g.value > 0);
  return pts.length > 1 || filledItems(x.extendedMetrics).some((m) => has(m.value)) || formats.some((f) => has(f.format));
}

export function GrowthPage({ page, copy, x, formats }: { page: PageInfo; copy: KindredCopy; x: ExpandedData; formats: FormatMetric[] }) {
  const pts = x.growth.filter((g) => has(g.label) && g.value > 0);
  const first = pts[0];
  const last = pts[pts.length - 1];
  const delta = first && last && pts.length > 1 && first.value > 0 ? Math.round(((last.value - first.value) / first.value) * 100) : null;
  const metrics = filledItems(x.extendedMetrics).filter((m) => has(m.value));
  const fmts = formats.filter((f) => has(f.format));

  return (
    <KitPage {...page} theme="wine" className="k-page k-page--wine k-growth">
      <KHead script={copy.growth.script} title={copy.growth.title} num={pad(page.index)} blurb={copy.growth.blurb} className="k-head--split" />
      {pts.length > 1 ? (
        <Reveal variant="scale-in" className="k-growth__top">
          <div className="k-tile k-tile--paper k-growth__chart avoid-break">
            <div className="k-growth__chart-head">
              <Label>{x.growthLabel}</Label>
              <p className="k-growth__now">
                <CountUp value={compactNumber(last.value)} />
              </p>
            </div>
            <AreaChart points={pts} label={x.growthLabel || copy.growth.title} showValues="none" aspect={3.1} fromZero={false} />
          </div>
          <div className="k-growth__side">
            {delta !== null ? (
              <div className="k-tile k-tile--blush k-growth__delta">
                <p className="k-growth__delta-value">
                  <CountUp value={`${delta >= 0 ? '+' : ''}${delta}%`} />
                </p>
                <Label>
                  {first.label} – {last.label}
                </Label>
              </div>
            ) : null}
            {has(x.growthNote) ? <p className="k-tile k-tile--mid k-growth__note">{x.growthNote}</p> : null}
          </div>
        </Reveal>
      ) : null}

      {metrics.length ? (
        <div className="k-growth__metrics avoid-break">
          <Label className="k-on-dark">{copy.growth.metricsLabel}</Label>
          <Reveal as="ul" variant="scale-in" stagger={60} className="k-metric-grid">
            {metrics.map((m, i) => (
              <li key={m.id || i} className="k-tile k-tile--mid k-metric">
                <p className="k-metric__value">
                  <CountUp value={m.value} />
                </p>
                <p className="k-metric__label">{m.label}</p>
                {has(m.note) ? <p className="k-metric__note">{m.note}</p> : null}
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}

      {fmts.length ? (
        <div className="k-growth__formats avoid-break">
          <Label className="k-on-dark">{copy.growth.formatsLabel}</Label>
          <Reveal as="ul" variant="fade-up" stagger={70} className="k-format-grid">
            {fmts.map((f, i) => (
              <li key={i} className="k-tile k-tile--paper k-format">
                <p className="k-format__name">{f.format}</p>
                {has(f.avgViewsOrReach) ? <p className="k-format__reach">{f.avgViewsOrReach}</p> : null}
                <dl className="k-format__kpis">
                  {has(f.primaryKpiValue) ? (
                    <div>
                      <dt>{f.primaryKpiLabel}</dt>
                      <dd>{f.primaryKpiValue}</dd>
                    </div>
                  ) : null}
                  {has(f.secondaryKpiValue) ? (
                    <div>
                      <dt>{f.secondaryKpiLabel}</dt>
                      <dd>{f.secondaryKpiValue}</dd>
                    </div>
                  ) : null}
                </dl>
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
    </KitPage>
  );
}

/* ---------------------------------------------------------------- Audience */

export function audienceHasContent(a: DemographicBreakdown): boolean {
  const g = a.genderSplit;
  return g.female + g.male + g.other > 0 || a.ageBrackets.some((b) => b.percentage > 0) || a.topCountries.some((c) => c.percentage > 0);
}

export function AudiencePage({ page, copy, audience }: { page: PageInfo; copy: KindredCopy; audience: DemographicBreakdown }) {
  const g = audience.genderSplit;
  const gender = [
    { label: copy.people.women, value: g.female, color: 'var(--wine)' },
    { label: copy.people.men, value: g.male, color: 'var(--accent-wine)' },
    { label: copy.people.other, value: g.other, color: 'var(--ink-wine-soft)' },
  ].filter((s) => s.value > 0);
  const ages = audience.ageBrackets.filter((b) => has(b.range) && b.percentage > 0);
  const maxAge = Math.max(1, ...ages.map((b) => b.percentage));
  const countries = audience.topCountries.filter((c) => has(c.country) && c.percentage > 0);
  const cities = audience.topCities.filter(has);
  const signals = audience.purchasingPowerSignals.filter((s) => has(s.value));
  const top = gender.slice().sort((a, b) => b.value - a.value)[0];

  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-aud">
      <KHead script={copy.people.script} title={copy.people.title} num={pad(page.index)} blurb={copy.people.blurb} className="k-head--split" />
      <Reveal variant="scale-in" stagger={70} className="k-aud__grid">
        {gender.length ? (
          <div className="k-tile k-tile--paper k-aud__gender avoid-break">
            <Label>{copy.people.genderLabel}</Label>
            <Donut
              segments={gender}
              label={copy.people.genderLabel}
              unit="%"
              thickness={6}
              center={
                top ? (
                  <span className="k-aud__donut-center">
                    <b>{top.value}%</b>
                    <span>{top.label}</span>
                  </span>
                ) : undefined
              }
            />
          </div>
        ) : null}
        {ages.length ? (
          <div className="k-tile k-tile--blush k-aud__age avoid-break">
            <Label>{copy.people.ageLabel}</Label>
            <ol className="k-columns" aria-label={copy.people.ageLabel}>
              {ages.map((b) => (
                <li key={b.range} className={b.percentage === maxAge ? 'is-top' : undefined}>
                  <span className="k-columns__value">{b.percentage}%</span>
                  <span className="k-columns__bar" style={{ height: `${Math.max(6, (b.percentage / maxAge) * 100)}%` }} aria-hidden="true" />
                  <span className="k-columns__label">{b.range}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {signals.length ? (
          <div className="k-tile k-tile--wine k-aud__signals avoid-break">
            <Label>{copy.people.insightsLabel}</Label>
            <ul>
              {signals.map((s, i) => (
                <li key={i}>
                  <span className="k-aud__signal-value">
                    <CountUp value={s.value} />
                  </span>
                  <span className="k-aud__signal-label">{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {countries.length ? (
          <div className="k-tile k-tile--paper k-aud__countries avoid-break">
            <Label>{copy.people.countriesLabel}</Label>
            <BarList items={countries.map((c) => ({ label: c.country, value: c.percentage }))} max={100} unit="%" label={copy.people.countriesLabel} />
          </div>
        ) : null}
        {cities.length ? (
          <div className="k-tile k-tile--paper k-aud__cities avoid-break">
            <Label>{copy.people.citiesLabel}</Label>
            <ol className="k-cities">
              {cities.map((c, i) => (
                <li key={c}>
                  <span className="k-cities__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </Reveal>
    </KitPage>
  );
}

/* ----------------------------------------------------------------- Pillars */

interface Pillar {
  word: string;
  text: string;
}

export function pillarList(data: MediaKitData): Pillar[] {
  const fromVerticals = data.verticals
    .filter((v) => v.id !== ALL_VERTICALS && (has(v.shortLabel) || has(v.label)))
    .map((v) => ({ word: v.shortLabel || v.label, text: v.description }));
  if (fromVerticals.length) return fromVerticals.slice(0, 6);
  return data.creator.pillarsList.filter(has).map((p) => {
    const [word, text] = splitLead(p);
    return { word, text };
  });
}

export function PillarsPage({ page, copy, pillars, formats }: { page: PageInfo; copy: KindredCopy; pillars: Pillar[]; formats: FormatMetric[] }) {
  const fmts = formats.filter((f) => has(f.format)).slice(0, 5);
  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-pil">
      <KHead script={copy.pillars.script} title={copy.pillars.title} num={pad(page.index)} blurb={copy.pillars.blurb} className="k-head--split" />
      {pillars.length ? (
        <Reveal as="ol" variant="scale-in" stagger={80} className="k-pil__grid" data-count={pillars.length}>
          {pillars.map((p, i) => (
            <li key={i} className={`k-tile ${i % 2 ? 'k-tile--blush' : 'k-tile--paper'} k-pil__item avoid-break`}>
              <span className="k-pil__num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              {has(p.word) ? <p className="k-pil__word">{p.word}</p> : null}
              {has(p.text) ? <p className="k-pil__text">{p.text}</p> : null}
            </li>
          ))}
        </Reveal>
      ) : null}

      {fmts.length ? (
        <div className="k-funnel avoid-break">
          <Label>{copy.pillars.funnelLabel}</Label>
          <Reveal as="ol" variant="fade-up" stagger={90} className="k-funnel__list">
            {fmts.map((f, i) => (
              <li key={i} className="k-funnel__row" style={{ ['--k-funnel-i' as string]: i, ['--k-funnel-n' as string]: fmts.length }}>
                <div className="k-funnel__bar">
                  <span className="k-funnel__stage">{copy.pillars.stages[i] ?? pad(i + 1)}</span>
                  <span className="k-funnel__format">{f.format}</span>
                  {has(f.avgViewsOrReach) ? <span className="k-funnel__reach">{f.avgViewsOrReach}</span> : null}
                </div>
                <div className="k-funnel__detail">
                  {has(f.primaryKpiValue) ? (
                    <p className="k-funnel__kpi">
                      <b>{f.primaryKpiValue}</b> {f.primaryKpiLabel}
                    </p>
                  ) : null}
                  {has(f.editorialNote) ? <p className="k-funnel__note">{f.editorialNote}</p> : null}
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
    </KitPage>
  );
}
