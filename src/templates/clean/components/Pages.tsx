import { ContentWall } from '../../../embed';
import { CountUp, Marquee, Reveal, imageLoading } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import { AreaChart, BarList, Donut } from '../../../ui';
import type { ExpandedData, MediaKitData, NicheVerticalId } from '../../../types/mediaKit';
import { filterByVertical } from '../../../utils/pricing';
import { cleanCopy as copy, cleanExtra as cx } from '../copy';
import { Arch, Head, Sprig, Sun, Wave } from './parts';

type X = ExpandedData;

/* ------------------------------------------------------------------ Story */
export function hasStory(x: X): boolean {
  return hasText(x.storyHeadline) || x.storyParagraphs.some(hasText) || filledItems(x.milestones).length > 0 || filledItems(x.values).length > 0;
}

export function Story({ x }: { x: X }) {
  const paragraphs = x.storyParagraphs.filter(hasText);
  const milestones = filledItems(x.milestones);
  const values = filledItems(x.values);
  // A quiet photo from the creator's own journal sits beside the story (first uploaded image).
  const photo = x.contentWall.find((w) => hasText(w.image) && !hasText(w.instagramUrl));
  return (
    <div className="cl-page cl-story">
      <div className="cl-story__top">
        <Head eyebrow={cx.story.eyebrow} title={hasText(x.storyHeadline) ? x.storyHeadline : cx.story.eyebrow} />
        {paragraphs.length > 0 || hasText(x.pullQuote) || photo ? (
          <div className="cl-story__grid">
            {paragraphs.length > 0 ? (
              <Reveal as="div" variant="blur-in" stagger={90} className="cl-story__text">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </Reveal>
            ) : null}
            {hasText(x.pullQuote) || photo ? (
              <div className={`cl-story__aside${photo ? ' cl-story__aside--photo' : ''}`}>
                {photo ? (
                  <Reveal as="div" variant="blur-in">
                    <Arch src={photo.image} alt={photo.imageAlt} className="cl-story__img" width={800} height={1000} />
                  </Reveal>
                ) : null}
                {hasText(x.pullQuote) ? (
                  <Reveal as="figure" variant="blur-in" delay={160} className="cl-quote avoid-break">
                    <Sun className="cl-quote__sun" />
                    <blockquote>
                      <p>{x.pullQuote}</p>
                    </blockquote>
                  </Reveal>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {milestones.length > 0 ? (
        <section className="cl-block" aria-labelledby="cl-ms-h">
          <h3 id="cl-ms-h" className="cl-subhead section-head">{cx.story.milestonesHeading}</h3>
          <Reveal as="ol" variant="blur-in" stagger={80} className="cl-path">
            {milestones.map((m, i) => (
              <li key={i} className="cl-path__item avoid-break">
                <span className="cl-path__dot" aria-hidden="true" />
                {hasText(m.year) ? <span className="cl-path__year">{m.year}</span> : null}
                {hasText(m.title) ? <span className="cl-path__title">{m.title}</span> : null}
                {hasText(m.text) ? <span className="cl-path__text">{m.text}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}

      {values.length > 0 ? (
        <section className="cl-block" aria-labelledby="cl-val-h">
          <h3 id="cl-val-h" className="cl-subhead section-head">{cx.story.valuesHeading}</h3>
          <Reveal as="ul" variant="blur-in" stagger={90} className="cl-values">
            {values.map((v, i) => (
              <li key={i} className="cl-value avoid-break">
                <span className="cl-value__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {hasText(v.title) ? <span className="cl-value__t">{v.title}</span> : null}
                {hasText(v.text) ? <span className="cl-value__x">{v.text}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- Numbers */
export function hasNumbers(x: X, data: MediaKitData): boolean {
  return (
    filledItems(x.extendedMetrics, ['value']).length > 0 ||
    x.growth.filter((g) => hasText(g.label)).length >= 2 ||
    data.formatPerformance.some((f) => hasText(f.format))
  );
}

function compact(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function Numbers({ x, data }: { x: X; data: MediaKitData }) {
  const metrics = filledItems(x.extendedMetrics, ['value']).slice(0, 8);
  const growth = x.growth.filter((g) => hasText(g.label) && Number.isFinite(g.value));
  const formats = data.formatPerformance.filter((f) => hasText(f.format));
  const firstG = growth[0]?.value ?? 0;
  const lastG = growth[growth.length - 1]?.value ?? 0;
  const delta = growth.length >= 2 && firstG > 0 ? Math.round(((lastG - firstG) / firstG) * 100) : 0;
  return (
    <div className="cl-page cl-numbers">
      <Head eyebrow={cx.numbers.eyebrow} title={cx.numbers.title} />
      {metrics.length > 0 ? (
        <Reveal as="ul" variant="blur-in" stagger={60} className={`cl-figs cl-figs--${metrics.length}`}>
          {metrics.map((m) => (
            <li key={m.id || m.label} className="cl-fig">
              <span className="cl-fig__v">
                <CountUp value={m.value} duration={1400} />
              </span>
              {hasText(m.label) ? <span className="cl-fig__l">{m.label}</span> : null}
              {hasText(m.note) ? <span className="cl-fig__n">{m.note}</span> : null}
            </li>
          ))}
        </Reveal>
      ) : null}

      {growth.length >= 2 ? (
        <Reveal as="section" variant="blur-in" className="cl-growth avoid-break" aria-labelledby="cl-growth-h">
          <div className="cl-growth__text">
            <h3 id="cl-growth-h" className="cl-label">{cx.numbers.growthHeading}</h3>
            <p className="cl-growth__big">
              <span className="cl-num">{compact(lastG)}</span>
              {delta > 0 ? <span className="cl-growth__delta">+{delta}%</span> : null}
            </p>
            {hasText(x.growthLabel) ? <p className="cl-growth__label">{x.growthLabel}</p> : null}
            {hasText(x.growthNote) ? <p className="cl-growth__note">{x.growthNote}</p> : null}
          </div>
          <AreaChart points={growth} label={x.growthLabel || cx.numbers.growthHeading} format={compact} showValues="last" showDots aspect={2.6} className="cl-growth__chart" />
        </Reveal>
      ) : null}

      {formats.length > 0 ? (
        <section className="cl-block" aria-labelledby="cl-fmt-h">
          <h3 id="cl-fmt-h" className="cl-subhead section-head">{cx.numbers.formatsHeading}</h3>
          <Reveal as="ul" variant="blur-in" stagger={60} className="cl-formats">
            {formats.map((f) => (
              <li key={f.format} className="cl-format avoid-break">
                <span className="cl-format__name">{f.format}</span>
                {hasText(f.avgViewsOrReach) ? (
                  <span className="cl-format__kpi">
                    <b>{f.avgViewsOrReach}</b>
                    <span>{cx.numbers.reach}</span>
                  </span>
                ) : null}
                {hasText(f.primaryKpiValue) ? (
                  <span className="cl-format__kpi">
                    <b>{f.primaryKpiValue}</b>
                    <span>{f.primaryKpiLabel}</span>
                  </span>
                ) : null}
                {hasText(f.secondaryKpiValue) ? (
                  <span className="cl-format__kpi">
                    <b>{f.secondaryKpiValue}</b>
                    <span>{f.secondaryKpiLabel}</span>
                  </span>
                ) : null}
                {hasText(f.editorialNote) ? <span className="cl-format__note">{f.editorialNote}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------- Audience */
export function hasAudience(data: MediaKitData): boolean {
  const a = data.audience;
  return a.genderSplit.female + a.genderSplit.male + a.genderSplit.other > 0 || a.ageBrackets.some((b) => b.percentage > 0) || a.topCountries.some((c) => c.percentage > 0);
}

export function Audience({ data }: { data: MediaKitData }) {
  const a = data.audience;
  const g = a.genderSplit;
  const ages = a.ageBrackets.filter((b) => hasText(b.range) && b.percentage > 0);
  const countries = a.topCountries.filter((c) => hasText(c.country) && c.percentage > 0);
  const cities = a.topCities.filter(hasText);
  const signals = a.purchasingPowerSignals.filter((s) => hasText(s.label) && hasText(s.value));
  const L = cx.audience.genderLegend;
  return (
    <div className="cl-page cl-audience">
      <Head eyebrow={copy.audience.eyebrow} title={copy.audience.title} blurb={copy.audience.blurb} />
      <div className="cl-aud__grid">
        {g.female + g.male + g.other > 0 ? (
          <Reveal as="section" variant="blur-in" className="cl-card cl-aud__gender avoid-break" aria-labelledby="cl-g-h">
            <h3 id="cl-g-h" className="cl-label">{copy.audience.genderHeading}</h3>
            <Donut
              label={copy.audience.genderHeading}
              unit="%"
              thickness={4}
              segments={[
                { label: L.female, value: g.female, display: `${g.female}%` },
                { label: L.male, value: g.male, display: `${g.male}%` },
                { label: L.other, value: g.other, display: `${g.other}%` },
              ]}
              center={
                <span className="cl-donut-c">
                  <b>{g.female}%</b>
                  <span>{L.female}</span>
                </span>
              }
            />
          </Reveal>
        ) : null}
        {ages.length > 0 ? (
          <Reveal as="section" variant="blur-in" delay={80} className="cl-card avoid-break" aria-labelledby="cl-age-h">
            <h3 id="cl-age-h" className="cl-label">{copy.audience.ageHeading}</h3>
            <BarList label={copy.audience.ageHeading} unit="%" max={Math.max(50, ...ages.map((b) => b.percentage))} items={ages.map((b) => ({ label: b.range, value: b.percentage }))} />
          </Reveal>
        ) : null}
        {countries.length > 0 ? (
          <Reveal as="section" variant="blur-in" delay={160} className="cl-card avoid-break" aria-labelledby="cl-geo-h">
            <h3 id="cl-geo-h" className="cl-label">{copy.audience.geoHeading}</h3>
            <BarList label={copy.audience.geoHeading} unit="%" max={Math.max(40, ...countries.map((c) => c.percentage))} items={countries.map((c) => ({ label: c.country, value: c.percentage }))} />
            {cities.length > 0 ? (
              <p className="cl-cities">
                <span className="cl-label">{copy.audience.citiesLabel}</span>
                {cities.join(' · ')}
              </p>
            ) : null}
          </Reveal>
        ) : null}
      </div>
      {signals.length > 0 ? (
        <section className="cl-block avoid-break" aria-labelledby="cl-sig-h">
          <h3 id="cl-sig-h" className="cl-subhead section-head">{copy.audience.signalsHeading}</h3>
          <Reveal as="ul" variant="blur-in" stagger={70} className="cl-signals">
            {signals.map((s) => (
              <li key={s.label}>
                <b className="cl-num">{s.value}</b>
                <span>{s.label}</span>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ Case studies */
export function hasWork(data: MediaKitData): boolean {
  return data.caseStudies.some((c) => hasText(c.brandName) || hasText(c.campaignTitle));
}

export function Work({ data, vertical }: { data: MediaKitData; vertical: NicheVerticalId }) {
  const cases = filterByVertical(data.caseStudies, vertical).filter((c) => hasText(c.brandName) || hasText(c.campaignTitle));
  return (
    <div className="cl-page cl-work">
      <Head eyebrow={copy.showcase.eyebrow} title={copy.showcase.title} />
      {cases.length === 0 ? <p className="cl-empty">{copy.showcase.empty}</p> : null}
      <div className="cl-cases">
        {cases.map((c, i) => {
          const metrics = filledItems(c.metrics, ['value']);
          return (
            <Reveal as="article" variant="blur-in" key={c.id} className={`cl-case avoid-break${i % 2 ? ' cl-case--flip' : ''}`}>
              <Arch src={c.heroImage} alt={c.imageAlt} className="cl-case__img" width={800} height={1000} />
              <div className="cl-case__body">
                <p className="cl-case__brand">
                  {hasText(c.verticalBadge) ? <span className="cl-tag cl-tag--clay">{c.verticalBadge}</span> : null}
                  <span>{c.brandName}</span>
                </p>
                {hasText(c.campaignTitle) ? <h3 className="cl-case__title">{c.campaignTitle}</h3> : null}
                {hasText(c.summary) ? <p className="cl-case__summary">{c.summary}</p> : null}
                {hasText(c.deliverablesSummary) ? (
                  <p className="cl-case__deliv">
                    <span className="cl-label">{cx.work.deliverables}</span> {c.deliverablesSummary}
                  </p>
                ) : null}
                {metrics.length > 0 ? (
                  <ul className="cl-case__metrics" aria-label={cx.work.results}>
                    {metrics.map((m) => (
                      <li key={m.label}>
                        <b className="cl-num">
                          <CountUp value={m.value} />
                        </b>
                        <span>{m.label}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {hasText(c.clientQuote) ? (
                  <blockquote className="cl-case__quote">
                    <p>{c.clientQuote}</p>
                  </blockquote>
                ) : null}
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Journal */
export function Journal({ x }: { x: X }) {
  return (
    <div className="cl-page cl-journal">
      <Head eyebrow={cx.journal.eyebrow} title={cx.journal.title} blurb={cx.journal.blurb} />
      <ContentWall
        items={x.contentWall}
        layout="masonry"
        reveal="blur-in"
        label={cx.journal.title}
        labels={cx.embed}
        className="cl-wall"
        renderImage={(entry, i) => (
          <figure className={`cl-tile cl-tile--${i % 3}`}>
            <span className="cl-tile__frame">
              <img src={entry.item.image} alt={entry.item.imageAlt.trim() || entry.item.caption} loading={imageLoading()} decoding="async" />
            </span>
            {hasText(entry.item.caption) ? <figcaption>{entry.item.caption}</figcaption> : null}
          </figure>
        )}
      />
    </div>
  );
}

/* -------------------------------------------------------------- Kind words */
export function hasWords(x: X, data: MediaKitData): boolean {
  return filledItems(x.testimonials, ['quote']).length > 0 || x.recognition.some(hasText) || data.brandPartners.some((b) => hasText(b.name));
}

export function Words({ x, data }: { x: X; data: MediaKitData }) {
  const quotes = filledItems(x.testimonials, ['quote']);
  const recognition = x.recognition.filter(hasText);
  const brands = data.brandPartners.filter((b) => hasText(b.name));
  return (
    <div className="cl-page cl-words">
      {quotes.length > 0 ? <Head eyebrow={cx.words.eyebrow} title={cx.words.title} /> : null}
      {quotes.length > 0 ? (
        <Reveal as="ul" variant="blur-in" stagger={90} className={`cl-quotes cl-quotes--${Math.min(quotes.length, 4)}`}>
          {quotes.map((t) => (
            <li key={t.id || t.name} className="cl-tq avoid-break">
              <span className="cl-tq__mark" aria-hidden="true">“</span>
              <blockquote>
                <p>{t.quote}</p>
              </blockquote>
              <p className="cl-tq__who">
                {hasText(t.avatar) ? <img src={t.avatar} alt="" width={40} height={40} loading={imageLoading()} /> : null}
                <span>
                  <b>{t.name}</b>
                  {[t.role, t.brand].filter(hasText).length > 0 ? <span>{[t.role, t.brand].filter(hasText).join(', ')}</span> : null}
                </span>
              </p>
            </li>
          ))}
        </Reveal>
      ) : null}

      {recognition.length > 0 ? (
        <section className="cl-block cl-recog avoid-break" aria-labelledby="cl-rec-h">
          <h3 id="cl-rec-h" className="cl-subhead section-head">{cx.journal.recognitionHeading}</h3>
          <ul>
            {recognition.map((r, i) => (
              <li key={i}>
                <Sprig />
                {r}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {brands.length > 0 ? (
        <section className="cl-block cl-brandband avoid-break" aria-labelledby="cl-bb-h">
          <h3 id="cl-bb-h" className="cl-label cl-brandband__h">{copy.partners.title}</h3>
          <Marquee duration={46} gap="2.75rem" label={copy.partners.title} className="cl-marquee">
            {brands.map((b) => (
              <span key={b.name} className="cl-brandband__item">
                {b.name}
                <Wave className="cl-brandband__sep" />
              </span>
            ))}
          </Marquee>
        </section>
      ) : null}
    </div>
  );
}
