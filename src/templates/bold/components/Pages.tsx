// Pages 2..n of the Bold design. Each block renders nothing when its data is blank.
import { ContentWall, InstagramGlyph } from '../../../embed';
import { imageLoading, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { BrandPartner, CaseStudy, ExpandedData, MediaKitData } from '../../../types/mediaKit';
import { AreaChart, BarList, Donut } from '../../../ui';
import { boldExtra } from '../copy';
import type { BoldData } from '../schema';
import { BxHead, initialsOf, Label, Num, Sticker } from './parts';

const c = boldExtra;

function Sub({ children }: { children: string }) {
  return <h3 className="section-head bx-sub">{children}</h3>;
}

/* ---------------------------------------------------------------- Story */
export function storyHas(x: ExpandedData, extra: BoldData): boolean {
  return (
    hasText(x.storyHeadline) ||
    x.storyParagraphs.some(hasText) ||
    hasText(x.pullQuote) ||
    filledItems(x.values).length > 0 ||
    filledItems(x.milestones).length > 0 ||
    filledItems(extra.highlights).length > 0 ||
    x.recognition.some(hasText)
  );
}

export function StoryPage({ num, x, extra }: { num: number; x: ExpandedData; extra: BoldData }) {
  const paragraphs = x.storyParagraphs.filter(hasText);
  const values = filledItems(x.values);
  const milestones = filledItems(x.milestones);
  const gear = filledItems(extra.highlights);
  const recognition = x.recognition.filter(hasText);
  return (
    <>
      <BxHead num={num} eyebrow={c.story.eyebrow} title={c.story.title} />
      {hasText(x.storyHeadline) || paragraphs.length || hasText(x.pullQuote) ? (
        <div className="bx-story">
          <Reveal className="bx-story__text" variant="fade-up">
            {hasText(x.storyHeadline) ? <p className="bx-story__headline">{x.storyHeadline}</p> : null}
            {paragraphs.map((p, i) => (
              <p key={i} className="bx-body">
                {p}
              </p>
            ))}
          </Reveal>
          {hasText(x.pullQuote) ? (
            <Reveal as="blockquote" className="bx-tile bx-quote avoid-break" variant="scale-in" delay={100}>
              <span className="bx-quote__mark" aria-hidden="true">
                “
              </span>
              <p>{x.pullQuote}</p>
            </Reveal>
          ) : null}
        </div>
      ) : null}

      {milestones.length ? (
        <section className="bx-block" aria-label={c.story.milestones}>
          <Sub>{c.story.milestones}</Sub>
          <Reveal as="ol" className="bx-log" variant="slide-left" stagger={60}>
            {milestones.map((m, i) => (
              <li key={i} className="bx-log__row avoid-break">
                <span className="bx-log__year">{m.year}</span>
                <span className="bx-log__title">{m.title}</span>
                <span className="bx-log__text">{m.text}</span>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}

      {values.length || gear.length ? (
        <div className="bx-two">
          {values.length ? (
            <section className="bx-block" aria-label={c.story.values}>
              <Sub>{c.story.values}</Sub>
              <Reveal as="ol" className="bx-rules" variant="fade-up" stagger={60}>
                {values.map((v, i) => (
                  <li key={i} className="bx-tile bx-rule avoid-break">
                    <span className="bx-rule__n" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="bx-rule__title">{v.title}</span>
                    {hasText(v.text) ? <span className="bx-body-sm">{v.text}</span> : null}
                  </li>
                ))}
              </Reveal>
            </section>
          ) : null}
          {gear.length ? (
            <section className="bx-block" aria-label={c.story.gear}>
              <Sub>{c.story.gear}</Sub>
              <Reveal as="ul" className="bx-gear" variant="fade-up" stagger={60}>
                {gear.map((g, i) => (
                  <li key={i} className="bx-gear__item avoid-break">
                    <Sticker tone={i % 2 ? 'pink' : 'lime'} tilt={i % 2 ? 2 : -2}>
                      {g.title}
                    </Sticker>
                    {hasText(g.text) ? <span className="bx-body-sm">{g.text}</span> : null}
                  </li>
                ))}
              </Reveal>
            </section>
          ) : null}
        </div>
      ) : null}

      {recognition.length ? (
        <section className="bx-block avoid-break" aria-label={c.story.recognition}>
          <Sub>{c.story.recognition}</Sub>
          <ul className="bx-press">
            {recognition.map((r, i) => (
              <li key={i}>
                <span aria-hidden="true">✱</span>
                {r}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------------- Numbers */
const realGrowth = (x: ExpandedData) => x.growth.filter((p) => hasText(p.label) && p.value > 0);

export function numbersHas(x: ExpandedData): boolean {
  return realGrowth(x).length >= 2 || filledItems(x.extendedMetrics, ['value']).length > 0;
}

function growthChange(points: { value: number }[]): string {
  const first = points[0]?.value ?? 0;
  const last = points[points.length - 1]?.value ?? 0;
  if (first <= 0) return '';
  const pct = Math.round(((last - first) / first) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

const compact = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '')}M` : `${v}K`);

export function NumbersPage({ num, x }: { num: number; x: ExpandedData }) {
  const growth = realGrowth(x);
  const metrics = filledItems(x.extendedMetrics, ['value']);
  const change = growthChange(growth);
  return (
    <>
      <BxHead num={num} eyebrow={c.numbers.eyebrow} title={c.numbers.title} />
      {growth.length >= 2 ? (
        <Reveal className="bx-tile bx-growth avoid-break" variant="fade-up">
          <div className="bx-growth__head">
            <div>
              <Label>{c.numbers.growth}</Label>
              {hasText(x.growthLabel) ? <p className="bx-body-sm">{x.growthLabel}</p> : null}
            </div>
            {change ? <Num value={change} className="bx-num--xl bx-num--lime" /> : null}
          </div>
          <AreaChart points={growth} label={x.growthLabel || c.numbers.growth} format={compact} showLabels showValues="last" showDots aspect={2.8} />
          {hasText(x.growthNote) ? <p className="bx-body-sm bx-growth__note">{x.growthNote}</p> : null}
        </Reveal>
      ) : null}

      {metrics.length ? (
        <section className="bx-block" aria-label={c.numbers.metrics}>
          <Sub>{c.numbers.metrics}</Sub>
          <Reveal as="ul" className="bx-metrics" variant="scale-in" stagger={50}>
            {metrics.map((m, i) => (
              <li key={m.id || i} className={`bx-tile bx-metric avoid-break${i === 0 ? ' bx-metric--lime' : ''}`}>
                <Num value={m.value} className="bx-num--metric" />
                <span className="bx-metric__label">{m.label}</span>
                {hasText(m.note) ? <span className="bx-metric__note">{m.note}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------------- Audience */
export function audienceHas(data: MediaKitData): boolean {
  const a = data.audience;
  const g = a.genderSplit;
  return (
    g.female + g.male + g.other > 0 ||
    a.ageBrackets.some((x) => x.percentage > 0) ||
    a.topCountries.some((x) => hasText(x.country) || hasText(x.code)) ||
    data.formatPerformance.some((f) => hasText(f.format))
  );
}

export function AudiencePage({ num, data }: { num: number; data: MediaKitData }) {
  const a = data.audience;
  const g = a.genderSplit;
  const gTotal = g.female + g.male + g.other;
  const ages = a.ageBrackets.filter((x) => hasText(x.range) && x.percentage > 0);
  const countries = a.topCountries.filter((x) => hasText(x.country) || hasText(x.code));
  const cities = a.topCities.filter(hasText);
  const signals = a.purchasingPowerSignals.filter((s) => hasText(s.value));
  const formats = data.formatPerformance.filter((f) => hasText(f.format));
  const segments = [
    {
      label: c.audience.women,
      value: g.female,
      display: `${g.female}%`,
      color: 'var(--bx-lime)',
    },
    {
      label: c.audience.men,
      value: g.male,
      display: `${g.male}%`,
      color: 'var(--bx-pink)',
    },
    {
      label: c.audience.other,
      value: g.other,
      display: `${g.other}%`,
      color: 'var(--bx-grey)',
    },
  ].filter((s) => s.value > 0);
  return (
    <>
      <BxHead num={num} eyebrow={c.audience.eyebrow} title={c.audience.title} blurb={c.audience.blurb} />
      {gTotal > 0 || ages.length || countries.length ? (
        <div className="bx-aud-grid">
          {gTotal > 0 ? (
            <Reveal className="bx-tile bx-aud-gender avoid-break" variant="scale-in">
              <Label>{c.audience.gender}</Label>
              <Donut
                segments={segments}
                label={c.audience.gender}
                unit="%"
                thickness={7}
                center={<span className="bx-num bx-num--donut">{Math.round((g.female / gTotal) * 100)}%</span>}
              />
            </Reveal>
          ) : null}
          {ages.length ? (
            <Reveal className="bx-tile bx-aud-age avoid-break" variant="fade-up" delay={80}>
              <Label>{c.audience.age}</Label>
              <BarList
                items={ages.map((x) => ({
                  label: x.range,
                  value: x.percentage,
                  display: `${x.percentage}%`,
                }))}
                max={100}
                unit="%"
                label={c.audience.age}
              />
            </Reveal>
          ) : null}
          {countries.length ? (
            <Reveal className="bx-tile bx-aud-geo avoid-break" variant="fade-up" delay={140}>
              <Label>{c.audience.countries}</Label>
              <ol className="bx-geo">
                {countries.map((x, i) => (
                  <li key={i}>
                    <span className="bx-geo__code">{hasText(x.code) ? x.code : String(i + 1)}</span>
                    <span className="bx-geo__name">{x.country}</span>
                    <span className="bx-geo__pct">{x.percentage}%</span>
                  </li>
                ))}
              </ol>
              {cities.length ? (
                <>
                  <Label className="bx-label--gap">{c.audience.cities}</Label>
                  <ul className="bx-chips">
                    {cities.map((city, i) => (
                      <li key={i}>
                        <Sticker tone="line">{city}</Sticker>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </Reveal>
          ) : null}
        </div>
      ) : null}
      {signals.length ? (
        <section className="bx-block" aria-label={c.audience.signals}>
          <Sub>{c.audience.signals}</Sub>
          <Reveal as="ul" className="bx-signals" variant="scale-in" stagger={60}>
            {signals.map((s, i) => (
              <li key={i} className={`bx-tile bx-signal avoid-break${i === 0 ? ' bx-signal--pink' : ''}`}>
                <Num value={s.value} className="bx-num--metric" />
                <span className="bx-metric__label">{s.label}</span>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
      {formats.length ? (
        <section className="bx-block" aria-label={c.numbers.formats}>
          <Sub>{c.numbers.formats}</Sub>
          <Reveal as="ul" className="bx-formats" variant="fade-up" stagger={60}>
            {formats.map((f, i) => (
              <li key={i} className="bx-tile bx-format avoid-break">
                <span className="bx-format__name">{f.format}</span>
                {hasText(f.avgViewsOrReach) ? <span className="bx-format__views">{f.avgViewsOrReach}</span> : null}
                <dl className="bx-format__kpis">
                  {hasText(f.primaryKpiValue) ? (
                    <div>
                      <dt>{f.primaryKpiLabel}</dt>
                      <dd>{f.primaryKpiValue}</dd>
                    </div>
                  ) : null}
                  {hasText(f.secondaryKpiValue) ? (
                    <div>
                      <dt>{f.secondaryKpiLabel}</dt>
                      <dd>{f.secondaryKpiValue}</dd>
                    </div>
                  ) : null}
                </dl>
                {hasText(f.editorialNote) ? <span className="bx-body-sm">{f.editorialNote}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------------- Work (case studies + brands) */
export function WorkPage({ num, cases, partners }: { num: number; cases: CaseStudy[]; partners: BrandPartner[] }) {
  const names = partners.map((p) => p.name).filter(hasText);
  return (
    <>
      <BxHead num={num} eyebrow={c.work.eyebrow} title={c.work.title} />
      {cases.length ? (
        <ol className="bx-cases">
          {cases.map((cs, i) => {
            const metrics = cs.metrics.filter((m) => hasText(m.value));
            return (
              <Reveal as="li" key={cs.id || i} className="bx-case avoid-break" variant="fade-up">
                {hasText(cs.heroImage) ? (
                  <figure className="bx-case__frame">
                    <img src={cs.heroImage} alt={cs.imageAlt} loading={imageLoading()} decoding="async" />
                    <span className="bx-case__glyph" aria-hidden="true">
                      <InstagramGlyph size={16} />
                    </span>
                  </figure>
                ) : null}
                <div className="bx-case__body">
                  <div className="bx-stickers">
                    {hasText(cs.verticalBadge) ? (
                      <Sticker tone="line" tilt={-1}>
                        {cs.verticalBadge}
                      </Sticker>
                    ) : null}
                    {hasText(cs.brandName) ? (
                      <Sticker tone="lime" tilt={2}>
                        {cs.brandName}
                      </Sticker>
                    ) : null}
                  </div>
                  <h3 className="bx-case__title">{cs.campaignTitle}</h3>
                  {hasText(cs.summary) ? <p className="bx-body">{cs.summary}</p> : null}
                  {hasText(cs.deliverablesSummary) ? (
                    <p className="bx-case__deliv">
                      <span className="bx-label">{c.work.deliverables}</span> {cs.deliverablesSummary}
                    </p>
                  ) : null}
                  {metrics.length ? (
                    <dl className="bx-case__metrics">
                      {metrics.map((m, j) => (
                        <div key={j}>
                          <dd>
                            <Num value={m.value} className="bx-num--case" />
                          </dd>
                          <dt>{m.label}</dt>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {hasText(cs.clientQuote) ? <p className="bx-case__quote">“{cs.clientQuote}”</p> : null}
                </div>
              </Reveal>
            );
          })}
        </ol>
      ) : null}
      {names.length ? (
        <section className="bx-block avoid-break" aria-label={c.work.brands}>
          <Sub>{c.work.brands}</Sub>
          <ul className="bx-brandwall">
            {names.map((n, i) => (
              <li key={i} className={i % 3 === 1 ? 'is-outline' : i % 3 === 2 ? 'is-lime' : ''}>
                {n}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------------- Feed (wall + testimonials) */
export function FeedPage({ num, x }: { num: number; x: ExpandedData }) {
  const quotes = filledItems(x.testimonials, ['quote']);
  return (
    <>
      <BxHead num={num} eyebrow={c.feed.eyebrow} title={c.feed.title} blurb={c.feed.blurb} />
      <ContentWall
        items={x.contentWall}
        layout="grid"
        className="bx-wall"
        reveal="scale-in"
        label={c.feed.title}
        labels={c.embed}
        renderImage={(entry) => {
          const [title, stat] = entry.item.caption.split('·').map((s) => s.trim());
          return (
            <figure className="bx-reel">
              <img src={entry.item.image} alt={entry.item.imageAlt.trim() || entry.item.caption} loading={imageLoading()} decoding="async" />
              <span className="bx-reel__glyph" aria-hidden="true">
                <InstagramGlyph size={14} />
              </span>
              {hasText(entry.item.caption) ? (
                <figcaption className="bx-reel__cap">
                  {hasText(stat) ? <span className="bx-reel__stat">{stat}</span> : null}
                  <span>{title}</span>
                </figcaption>
              ) : null}
            </figure>
          );
        }}
      />
      {quotes.length ? (
        <section className="bx-block" aria-label={c.feed.proof}>
          <Sub>{c.feed.proof}</Sub>
          <Reveal as="ul" className="bx-quotes" variant="fade-up" stagger={80}>
            {quotes.map((t, i) => (
              <li key={t.id || i} className="bx-said avoid-break">
                <p className={`bx-said__bubble${i % 2 ? ' is-pink' : ''}`}>{t.quote}</p>
                <p className="bx-said__who">
                  {hasText(t.avatar) ? (
                    <img src={t.avatar} alt="" className="bx-said__avatar" loading={imageLoading()} />
                  ) : (
                    <span className="bx-said__avatar" aria-hidden="true">
                      {initialsOf(t.name || t.brand)}
                    </span>
                  )}
                  <span>
                    <strong>{t.name}</strong>
                    {[t.role, t.brand].filter(hasText).length ? (
                      <span className="bx-said__role">{[t.role, t.brand].filter(hasText).join(', ')}</span>
                    ) : null}
                  </span>
                </p>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </>
  );
}
