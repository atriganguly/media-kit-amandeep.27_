// Expanded pages: dashboard-style deep dives, each opened by a slide header.
import { ContentWall } from '../../../embed';
import { Reveal, imageLoading } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import { AreaChart, Donut, compactNumber, growthSeries } from '../../../ui';
import type { CaseStudy, ExpandedData, MediaKitData } from '../../../types/mediaKit';
import { clampPercent } from '../../../utils/percent';
import { maisonText as t } from '../copy';
import { BigNum, PageHead, Tile, TileTitle } from './Bits';
import { ContactLines, QrBlock } from './Contact';
import { MarketBars } from './OneSheet';

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------------- 02 STORY ---------------- */
export function StoryPage({ x, index }: { x: ExpandedData; index: number }) {
  const paras = x.storyParagraphs.filter(hasText);
  const values = filledItems(x.values);
  const miles = filledItems(x.milestones);
  const recog = x.recognition.filter(hasText);
  return (
    <>
      <PageHead index={index} id="mz-story-h" title={t.story.title} script={t.story.script} />
      <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento">
        {hasText(x.storyHeadline) || paras.length ? (
          <Tile className={`mz-story mz-s-${hasText(x.pullQuote) ? 7 : 12}`}>
            {hasText(x.storyHeadline) ? <h3 className="mz-story__head">{x.storyHeadline}</h3> : null}
            {paras.map((p, i) => (
              <p key={i} className="mz-story__p">
                {p}
              </p>
            ))}
          </Tile>
        ) : null}
        {hasText(x.pullQuote) ? (
          <Tile tone="deep" className="mz-quote mz-s-5">
            <span className="mz-quote__mark" aria-hidden="true">
              &ldquo;
            </span>
            <blockquote className="mz-quote__text">{x.pullQuote}</blockquote>
          </Tile>
        ) : null}
        {values.map((v, i) => (
          <Tile key={i} tone={i === 1 ? 'blush' : 'paper'} className={`mz-value mz-s-${values.length === 2 ? 6 : 4}`}>
            <span className="mz-value__n" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <h3 className="mz-value__t">{v.title}</h3>
            {hasText(v.text) ? <p className="mz-value__p">{v.text}</p> : null}
          </Tile>
        ))}
        {miles.length ? (
          <Tile tone="paper" className="mz-road mz-s-12">
            <TileTitle script={t.story.roadmapScript}>{t.story.roadmapTitle}</TileTitle>
            <ol className="mz-road__list" style={{ ['--mz-steps' as string]: String(miles.length) }}>
              {miles.map((m, i) => (
                <li key={i} className="mz-road__step">
                  <span className="mz-road__year">{m.year}</span>
                  <span className="mz-road__dot" aria-hidden="true" />
                  <span className="mz-road__title">{m.title}</span>
                  {hasText(m.text) ? <span className="mz-road__text">{m.text}</span> : null}
                </li>
              ))}
            </ol>
          </Tile>
        ) : null}
        {recog.length ? (
          <Tile tone="wine" className="mz-recog mz-s-12">
            <TileTitle>{t.story.recognitionTitle}</TileTitle>
            <ul className="mz-recog__list">
              {recog.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Tile>
        ) : null}
      </Reveal>
    </>
  );
}

/* ---------------- 03 NUMBERS ---------------- */
export function NumbersPage({ kitData, x, index }: { kitData: MediaKitData; x: ExpandedData; index: number }) {
  const series = growthSeries(x.growth);
  const metrics = filledItems(x.extendedMetrics, ['value']);
  const formats = kitData.formatPerformance.filter((f) => hasText(f.format)).slice(0, 6);
  const firstV = series[0]?.value ?? 0;
  const lastV = series[series.length - 1]?.value ?? 0;
  const delta = series.length >= 2 && firstV > 0 ? Math.round(((lastV - firstV) / firstV) * 100) : null;
  return (
    <>
      <PageHead index={index} id="mz-num-h" title={t.numbers.title} script={t.numbers.script} />
      <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento">
        {series.length >= 2 ? (
          <>
            <Tile className="mz-growth mz-s-8">
              <TileTitle>{t.numbers.growthTitle}</TileTitle>
              {hasText(x.growthLabel) ? <p className="mz-mini">{x.growthLabel}</p> : null}
              <AreaChart points={series} label={x.growthLabel || t.numbers.growthTitle} format={compactNumber} showValues="last" showDots aspect={3} />
            </Tile>
            <Tile tone="deep" className="mz-now mz-s-4">
              <p className="mz-mini">{t.numbers.nowLabel}</p>
              <BigNum value={compactNumber(lastV)} className="mz-now__v" />
              {delta !== null ? (
                <p className="mz-now__d">
                  <BigNum value={`${delta >= 0 ? '+' : ''}${delta}%`} className="mz-now__dv" />
                  <span>{t.numbers.deltaLabel}</span>
                </p>
              ) : null}
              {hasText(x.growthNote) ? <p className="mz-now__note">{x.growthNote}</p> : null}
            </Tile>
          </>
        ) : null}
        {metrics.length ? (
          <section className="mz-metrics mz-s-12" aria-labelledby="mz-met-t">
            <h3 id="mz-met-t" className="mz-tt mz-tt--onwine">
              <span className="mz-tt__text">{t.numbers.metricsTitle}</span>
            </h3>
            <ul className="mz-metrics__grid">
              {metrics.map((m, i) => (
                <li key={m.id || i} className={`mz-tile avoid-break mz-tile--${i % 5 === 0 ? 'blush' : 'paper'} mz-metric`}>
                  <span className="mz-metric__l">{m.label}</span>
                  <BigNum value={m.value} className="mz-metric__v" />
                  {hasText(m.note) ? <span className="mz-metric__n">{m.note}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {formats.length ? (
          <Tile tone="paper" className="mz-funnel mz-s-12">
            <TileTitle script={t.numbers.funnelScript}>{t.numbers.funnelTitle}</TileTitle>
            <ol className="mz-funnel__list">
              {formats.map((f, i) => (
                <li key={f.format} className="mz-funnel__row" style={{ ['--mz-w' as string]: `${100 - i * (40 / Math.max(1, formats.length - 1))}%` }}>
                  <div className="mz-funnel__band">
                    <span className="mz-funnel__stage">{t.numbers.funnelStages[i] ?? pad(i + 1)}</span>
                    <span className="mz-funnel__fmt">{f.format}</span>
                    <span className="mz-funnel__reach">{f.avgViewsOrReach}</span>
                  </div>
                  <dl className="mz-funnel__kpis">
                    {hasText(f.primaryKpiValue) ? (
                      <div>
                        <dt>{f.primaryKpiLabel}</dt>
                        <dd className="mz-num">{f.primaryKpiValue}</dd>
                      </div>
                    ) : null}
                    {hasText(f.secondaryKpiValue) ? (
                      <div>
                        <dt>{f.secondaryKpiLabel}</dt>
                        <dd className="mz-num">{f.secondaryKpiValue}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {hasText(f.editorialNote) ? <p className="mz-funnel__note">{f.editorialNote}</p> : null}
                </li>
              ))}
            </ol>
          </Tile>
        ) : null}
      </Reveal>
    </>
  );
}

/* ---------------- 04 AUDIENCE ---------------- */
export function AudiencePage({ kitData, x, index }: { kitData: MediaKitData; x: ExpandedData; index: number }) {
  const a = kitData.audience;
  const ages = a.ageBrackets.filter((b) => hasText(b.range));
  const countries = a.topCountries.filter((c) => hasText(c.country) || hasText(c.code));
  const cities = a.topCities.filter(hasText);
  const signals = a.purchasingPowerSignals.filter((s) => hasText(s.label) && hasText(s.value));
  const quotes = filledItems(x.testimonials, ['quote']);
  const g = a.genderSplit;
  const ageMax = Math.max(1, ...ages.map((b) => b.percentage));
  return (
    <>
      <PageHead index={index} id="mz-aud-h" title={t.audience.title} script={t.audience.script} />
      <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento">
        {g.female + g.male + g.other > 0 ? (
          <Tile className="mz-gender mz-s-4">
            <TileTitle>{t.audience.genderTitle}</TileTitle>
            <Donut
              className="mz-donut mz-donut--legend"
              label={t.audience.genderTitle}
              thickness={6}
              unit="%"
              segments={[
                { label: t.audience.female, value: g.female },
                { label: t.audience.male, value: g.male },
                { label: t.audience.other, value: g.other },
              ].filter((s) => s.value > 0)}
              center={<span className="mz-num mz-donut__big">{g.female}%</span>}
            />
          </Tile>
        ) : null}
        {ages.length ? (
          <Tile tone="blush" className="mz-age mz-s-4">
            <TileTitle>{t.audience.ageTitle}</TileTitle>
            <Reveal as="div" variant="fade" className="mz-cols mz-cols--big">
              <ul className="mz-cols__list">
                {ages.map((b) => (
                  <li key={b.range} className="mz-col">
                    <span className="mz-col__pct">{b.percentage}%</span>
                    <span className="mz-col__track">
                      <span className="mz-col__bar" style={{ height: `${(clampPercent(b.percentage) / ageMax) * 100}%` }} />
                    </span>
                    <span className="mz-col__k">{b.range}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </Tile>
        ) : null}
        {countries.length ? (
          <Tile className="mz-markets mz-s-4">
            <TileTitle>{t.audience.countriesTitle}</TileTitle>
            <MarketBars countries={countries} />
          </Tile>
        ) : null}
        {cities.length ? (
          <Tile tone="deep" className={`mz-cities mz-s-${signals.length ? 5 : 12}`}>
            <TileTitle>{t.audience.citiesTitle}</TileTitle>
            <ol className="mz-cities__list">
              {cities.map((c, i) => (
                <li key={c}>
                  <span className="mz-cities__n" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  {c}
                </li>
              ))}
            </ol>
          </Tile>
        ) : null}
        {signals.length ? (
          <Tile className={`mz-signals mz-s-${cities.length ? 7 : 12}`}>
            <TileTitle>{t.audience.signalsTitle}</TileTitle>
            <ul className="mz-signals__list">
              {signals.map((s) => (
                <li key={s.label}>
                  <span className="mz-num mz-signals__v">{s.value}</span>
                  <span className="mz-signals__l">{s.label}</span>
                </li>
              ))}
            </ul>
          </Tile>
        ) : null}
        {quotes.length ? (
          <section className="mz-proof mz-s-12" aria-labelledby="mz-proof-t">
            <h3 id="mz-proof-t" className="mz-tt mz-tt--onwine">
              <span className="mz-tt__text">{t.audience.proofTitle}</span>
            </h3>
            <ul className="mz-proof__grid">
              {quotes.slice(0, 4).map((q, i) => (
                <li key={q.id || i} className={`mz-tile avoid-break mz-tile--${i === 1 ? 'blush' : 'paper'} mz-testi`}>
                  <blockquote className="mz-testi__q">{q.quote}</blockquote>
                  <div className="mz-testi__who">
                    {hasText(q.avatar) ? <img src={q.avatar} alt="" width={44} height={44} loading={imageLoading()} className="mz-testi__av" /> : null}
                    <p>
                      <span className="mz-testi__name">{q.name}</span>
                      <span className="mz-testi__role">{[q.role, q.brand].filter(hasText).join(', ')}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Reveal>
    </>
  );
}

/* ---------------- 05 CAMPAIGNS ---------------- */
export function WorkPage({ cases, index }: { cases: CaseStudy[]; index: number }) {
  return (
    <>
      <PageHead index={index} id="mz-work-h" title={t.work.title} script={t.work.script} />
      <Reveal as="div" variant="fade-up" stagger={90} className="mz-bento">
        {cases.map((c, i) => {
          const metrics = c.metrics.filter((m) => hasText(m.value));
          return (
            <Tile key={c.id} as="article" tone={i % 2 ? 'blush' : 'paper'} className={`mz-case mz-s-12 ${i % 2 ? 'mz-case--flip' : ''}`}>
              {hasText(c.heroImage) ? (
                <div className="mz-case__media">
                  <img src={c.heroImage} alt={c.imageAlt} loading={imageLoading()} width={480} height={600} className="mz-case__img" />
                  {hasText(c.verticalBadge) ? <span className="mz-case__badge">{c.verticalBadge}</span> : null}
                </div>
              ) : null}
              <div className="mz-case__body">
                <p className="mz-case__brand">{c.brandName}</p>
                <h3 className="mz-case__title">{c.campaignTitle}</h3>
                {hasText(c.summary) ? <p className="mz-case__sum">{c.summary}</p> : null}
                {hasText(c.deliverablesSummary) ? (
                  <p className="mz-case__del">
                    <span className="mz-mini">{t.work.deliverables}</span>
                    {c.deliverablesSummary}
                  </p>
                ) : null}
                {hasText(c.clientQuote) ? <blockquote className="mz-case__quote">{c.clientQuote}</blockquote> : null}
              </div>
              {metrics.length ? (
                <dl className="mz-case__metrics" aria-label={t.work.results}>
                  {metrics.map((m) => (
                    <div key={m.label}>
                      <dd>
                        <BigNum value={m.value} />
                      </dd>
                      <dt>{m.label}</dt>
                    </div>
                  ))}
                </dl>
              ) : null}
            </Tile>
          );
        })}
      </Reveal>
    </>
  );
}

/* ---------------- 06 LOOKBOOK ---------------- */
export function LookbookPage({ x, index }: { x: ExpandedData; index: number }) {
  return (
    <>
      <PageHead index={index} id="mz-look-h" title={t.lookbook.title} script={t.lookbook.script} />
      <ContentWall
        items={x.contentWall}
        layout="grid"
        reveal="scale-in"
        label={t.lookbook.wallLabel}
        labels={t.embed}
        className="mz-wall"
        renderImage={(entry) => (
          <figure className="mz-wall__fig">
            <img src={entry.item.image} alt={entry.item.imageAlt} loading={imageLoading()} width={400} height={500} className="mz-wall__img" />
            {hasText(entry.item.caption) ? <figcaption className="mz-wall__cap">{entry.item.caption}</figcaption> : null}
          </figure>
        )}
      />
    </>
  );
}

/* ---------------- 08 BOOK ---------------- */
export function BookPage({ kitData, liveMeta, liveUrl, x, index }: { kitData: MediaKitData; liveMeta: MediaKitData['meta']; liveUrl: string; x: ExpandedData; index: number }) {
  const steps = filledItems(x.process);
  const faqs = filledItems(x.faqs, ['question']);
  return (
    <>
      <PageHead index={index} id="mz-book-h" title={t.book.title} script={t.book.script} />
      <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento">
        {steps.length ? (
          <Tile tone="paper" className="mz-process mz-s-12">
            <TileTitle>{t.book.processTitle}</TileTitle>
            <ol className="mz-process__list">
              {steps.map((s, i) => (
                <li key={i} className="mz-process__step">
                  <span className="mz-process__n" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <span className="mz-process__t">{s.title}</span>
                  {hasText(s.text) ? <span className="mz-process__p">{s.text}</span> : null}
                </li>
              ))}
            </ol>
          </Tile>
        ) : null}
        {faqs.length ? (
          <section className="mz-faq mz-s-12" aria-labelledby="mz-faq-t">
            <h3 id="mz-faq-t" className="mz-tt mz-tt--onwine">
              <span className="mz-tt__text">{t.book.faqTitle}</span>
            </h3>
            <dl className="mz-faq__grid">
              {faqs.map((f, i) => (
                <div key={i} className={`mz-tile avoid-break mz-tile--${i % 3 === 1 ? 'blush' : 'paper'} mz-faq__item`}>
                  <dt>{f.question}</dt>
                  <dd>{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
        <Tile tone="deep" className="mz-close mz-s-12">
          <div className="mz-close__main">
            <h3 className="mz-close__t">
              {t.contact.title}
              <span className="mz-script mz-close__script" aria-hidden="true">
                {t.contact.script}
              </span>
            </h3>
            <ContactLines kitData={kitData} liveMeta={liveMeta} big />
          </div>
          <QrBlock url={liveUrl} handle={kitData.creator.handle} />
        </Tile>
      </Reveal>
    </>
  );
}
