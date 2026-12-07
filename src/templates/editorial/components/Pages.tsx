// Expanded pages 2..N: story, numbers, reader, features, portfolio.
import { ContentWall, type WallEntry } from '../../../embed';
import { imageLoading, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { CaseStudy, ExpandedData, MediaKitData, Testimonial } from '../../../types/mediaKit';
import { AreaChart } from '../../../ui';
import { compactNumber } from '../../../ui';
import { editorialCopy as c } from '../copy';
import { DeptHead, Figure, PullQuote } from './parts';

type Num = { num: number };

/* ------------------------------------------------------------------ story */
export function hasStory(x: ExpandedData) {
  return (
    hasText(x.storyHeadline) ||
    x.storyParagraphs.some(hasText) ||
    hasText(x.pullQuote) ||
    filledItems(x.milestones).length > 0
  );
}

export function StoryPage({ x, num, portrait, portraitAlt }: { x: ExpandedData; portrait: string; portraitAlt: string } & Num) {
  const paras = x.storyParagraphs.filter(hasText);
  const milestones = filledItems(x.milestones);
  const values = filledItems(x.values);
  const press = x.recognition.filter(hasText);
  return (
    <div className="ed-wrap ed-story">
      <DeptHead num={num} dept={c.story.eyebrow} title={x.storyHeadline} />
      <div className="ed-story__spread">
        <div className="ed-story__body">
          {paras.map((p, i) => (
            <p key={i} className={i === 0 ? 'ed-story__lede ed-dropcap' : 'ed-story__p'}>
              {p}
            </p>
          ))}
        </div>
        <aside className="ed-story__aside">
          {hasText(portrait) ? (
            <Reveal variant="fade" duration={1400} className="ed-curtain ed-story__img">
              <img src={portrait} alt={portraitAlt} loading={imageLoading()} decoding="async" width={600} height={800} />
            </Reveal>
          ) : null}
          {hasText(x.pullQuote) ? <PullQuote>{x.pullQuote}</PullQuote> : null}
        </aside>
      </div>

      {values.length > 0 ? (
        <section className="ed-story__values" aria-labelledby="ed-values">
          <h3 id="ed-values" className="ed-caps ed-minihead">
            {c.story.values}
          </h3>
          <Reveal as="ul" variant="fade-up" stagger={80} className="ed-values">
            {values.map((v, i) => (
              <li key={i} className="ed-value avoid-break">
                <span className="ed-value__num">{['i', 'ii', 'iii', 'iv', 'v', 'vi'][i] ?? i + 1}</span>
                <p className="ed-value__title">{v.title}</p>
                <p className="ed-value__text">{v.text}</p>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}

      {milestones.length > 0 ? (
        <section className="ed-story__miles" aria-labelledby="ed-miles">
          <h3 id="ed-miles" className="ed-caps ed-minihead">
            {c.story.milestones}
          </h3>
          <Reveal as="ol" variant="fade-up" stagger={70} className="ed-miles">
            {milestones.map((m, i) => (
              <li key={i} className="ed-mile avoid-break">
                <span className="ed-mile__year ed-num">{m.year}</span>
                <p className="ed-mile__title">{m.title}</p>
                {hasText(m.text) ? <p className="ed-mile__text">{m.text}</p> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}

      {press.length > 0 ? (
        <section className="ed-story__press avoid-break" aria-labelledby="ed-press">
          <h3 id="ed-press" className="ed-caps ed-minihead">
            {c.story.press}
          </h3>
          <ul className="ed-press">
            {press.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- numbers */
export function hasNumbers(x: ExpandedData, data: MediaKitData) {
  const pts = x.growth.filter((p) => hasText(p.label));
  return pts.length >= 2 || filledItems(x.extendedMetrics, ['value']).length > 0 || filledItems(data.formatPerformance, ['format']).length > 0;
}

export function NumbersPage({ x, data, num }: { x: ExpandedData; data: MediaKitData } & Num) {
  const pts = x.growth.filter((p) => hasText(p.label));
  const metrics = filledItems(x.extendedMetrics, ['value']);
  const formats = filledItems(data.formatPerformance, ['format']);
  const first = pts[0]?.value ?? 0;
  const last = pts[pts.length - 1]?.value ?? 0;
  const delta = pts.length >= 2 && first > 0 ? Math.round(((last - first) / first) * 100) : null;
  return (
    <div className="ed-wrap ed-numbers">
      <DeptHead num={num} dept={c.numbers.eyebrow} title={c.numbers.title} tone="noir" />
      {pts.length >= 2 ? (
        <section className="ed-growth avoid-break" aria-label={x.growthLabel || c.numbers.growth}>
          <div className="ed-growth__aside">
            <p className="ed-caps ed-minihead">{c.numbers.growth}</p>
            <Figure size="xl" value={compactNumber(last)} label={x.growthLabel} countUp />
            {delta !== null ? (
              <p className="ed-growth__delta">
                <span className="ed-num">{delta > 0 ? '+' : ''}{delta}%</span> {pts[0].label}–{pts[pts.length - 1].label}
              </p>
            ) : null}
            {hasText(x.growthNote) ? <p className="ed-growth__note">{x.growthNote}</p> : null}
          </div>
          <AreaChart points={pts} label={x.growthLabel || c.numbers.growth} showValues="none" showDots={false} aspect={2.4} className="ed-growth__chart" />
        </section>
      ) : null}

      {metrics.length > 0 ? (
        <section className="ed-more" aria-labelledby="ed-more">
          <h3 id="ed-more" className="ed-caps ed-minihead">
            {c.numbers.more}
          </h3>
          <Reveal as="ul" variant="fade-up" stagger={60} className="ed-metrics">
            {metrics.map((m) => (
              <Figure key={m.id} as="li" size="sm" value={m.value} label={m.label} note={m.note} />
            ))}
          </Reveal>
        </section>
      ) : null}

      {formats.length > 0 ? (
        <section className="ed-formats avoid-break" aria-labelledby="ed-formats">
          <h3 id="ed-formats" className="ed-caps ed-minihead">
            {c.numbers.formats}
          </h3>
          <table className="ed-ftable">
            <tbody>
              {formats.map((f, i) => (
                <tr key={i}>
                  <th scope="row">
                    <span className="ed-ftable__name">{f.format}</span>
                    {hasText(f.editorialNote) ? <span className="ed-ftable__note">{f.editorialNote}</span> : null}
                  </th>
                  <td>
                    <span className="ed-num ed-ftable__big">{f.avgViewsOrReach.split(' ')[0]}</span>
                    <span className="ed-ftable__lab">{f.avgViewsOrReach.split(' ').slice(1).join(' ')}</span>
                  </td>
                  <td>
                    {hasText(f.primaryKpiValue) ? (
                      <>
                        <span className="ed-num ed-ftable__big">{f.primaryKpiValue}</span>
                        <span className="ed-ftable__lab">{f.primaryKpiLabel}</span>
                      </>
                    ) : null}
                  </td>
                  <td>
                    {hasText(f.secondaryKpiValue) ? (
                      <>
                        <span className="ed-num ed-ftable__big">{f.secondaryKpiValue}</span>
                        <span className="ed-ftable__lab">{f.secondaryKpiLabel}</span>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- reader */
export function hasReader(data: MediaKitData) {
  const a = data.audience;
  return (
    a.genderSplit.female + a.genderSplit.male + a.genderSplit.other > 0 ||
    a.ageBrackets.some((b) => b.percentage > 0) ||
    a.topCountries.some((b) => b.percentage > 0)
  );
}

function Bars({ items, label }: { items: Array<{ label: string; value: number }>; label: string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <Reveal as="ul" variant="fade" stagger={70} className="ed-bars" aria-label={label}>
      {items.map((i) => (
        <li key={i.label} className="ed-bar">
          <span className="ed-bar__label">{i.label}</span>
          <span className="ed-bar__track" aria-hidden="true">
            <span className="ed-bar__fill" style={{ width: `${(i.value / max) * 100}%` }} />
          </span>
          <span className="ed-bar__value ed-num">{i.value}%</span>
        </li>
      ))}
    </Reveal>
  );
}

export function ReaderPage({ data, num }: { data: MediaKitData } & Num) {
  const a = data.audience;
  const g = a.genderSplit;
  const ages = a.ageBrackets.filter((b) => hasText(b.range) && b.percentage > 0);
  const countries = a.topCountries.filter((b) => hasText(b.country) && b.percentage > 0);
  const cities = a.topCities.filter(hasText);
  const signals = a.purchasingPowerSignals.filter((s) => hasText(s.value));
  return (
    <div className="ed-wrap ed-reader">
      <DeptHead num={num} dept={c.reader.eyebrow} title={c.reader.title} />
      <div className="ed-reader__top">
        {g.female + g.male + g.other > 0 ? (
          <section className="ed-reader__gender avoid-break" aria-labelledby="ed-gender">
            <h3 id="ed-gender" className="ed-caps ed-minihead">
              {c.audience.genderHeading}
            </h3>
            <Figure size="xl" value={`${g.female}%`} label={c.reader.women} />
            <div className="ed-split" aria-hidden="true">
              <span style={{ flexGrow: g.female }} />
              <span style={{ flexGrow: g.male }} />
              <span style={{ flexGrow: g.other }} />
            </div>
            <p className="ed-split__legend">
              <span>
                {c.reader.women} <b className="ed-num">{g.female}%</b>
              </span>
              <span>
                {c.reader.men} <b className="ed-num">{g.male}%</b>
              </span>
              {g.other > 0 ? (
                <span>
                  {c.reader.other} <b className="ed-num">{g.other}%</b>
                </span>
              ) : null}
            </p>
          </section>
        ) : null}
        {ages.length > 0 ? (
          <section className="ed-reader__ages avoid-break" aria-labelledby="ed-ages">
            <h3 id="ed-ages" className="ed-caps ed-minihead">
              {c.audience.ageHeading}
            </h3>
            <Bars items={ages.map((b) => ({ label: b.range, value: b.percentage }))} label={c.audience.ageHeading} />
          </section>
        ) : null}
      </div>
      <div className="ed-reader__mid">
        {countries.length > 0 ? (
          <section className="ed-reader__geo avoid-break" aria-labelledby="ed-geo">
            <h3 id="ed-geo" className="ed-caps ed-minihead">
              {c.audience.geoHeading}
            </h3>
            <ol className="ed-geo">
              {countries.map((x, i) => (
                <li key={x.country}>
                  <span className="ed-geo__rank ed-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ed-geo__name">{x.country}</span>
                  <span className="ed-geo__pct ed-num">{x.percentage}%</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {cities.length > 0 ? (
          <section className="ed-reader__cities avoid-break" aria-labelledby="ed-cities">
            <h3 id="ed-cities" className="ed-caps ed-minihead">
              {c.reader.cities}
            </h3>
            <p className="ed-cities">
              {cities.map((city) => (
                <span key={city}>{city}</span>
              ))}
            </p>
          </section>
        ) : null}
      </div>
      {signals.length > 0 ? (
        <section className="ed-reader__signals" aria-labelledby="ed-signals">
          <h3 id="ed-signals" className="ed-caps ed-minihead">
            {c.audience.signalsHeading}
          </h3>
          <Reveal as="ul" variant="fade-up" stagger={70} className="ed-signals">
            {signals.map((s) => (
              <Figure key={s.label} as="li" size="md" value={s.value} label={s.label} />
            ))}
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------- features */
export function FeaturesPage({
  cases,
  testimonials,
  num,
}: {
  cases: CaseStudy[];
  testimonials: Testimonial[];
  num: number;
}) {
  const quotes = new Set(cases.map((cs) => (cs.clientQuote ?? '').trim()).filter(Boolean));
  const extra = testimonials.filter((t) => hasText(t.quote) && !quotes.has(t.quote.trim()));
  return (
    <div className="ed-wrap ed-features">
      <DeptHead num={num} dept={c.features.eyebrow} title={c.features.title} />
      {cases.map((cs, i) => (
        <article key={cs.id} className={`ed-spread ${i % 2 ? 'ed-spread--flip' : ''}`} aria-labelledby={`ed-cs-${cs.id}`}>
          {hasText(cs.heroImage) ? (
            <Reveal variant="fade" duration={1400} className="ed-curtain ed-spread__img">
              <img src={cs.heroImage} alt={cs.imageAlt} loading={imageLoading()} decoding="async" width={800} height={1000} />
            </Reveal>
          ) : null}
          <div className="ed-spread__text">
            <p className="ed-caps ed-spread__kicker">
              <span className="ed-num">{c.features.feature} {String(i + 1).padStart(2, '0')}</span>
              {hasText(cs.verticalBadge) ? <span>{cs.verticalBadge}</span> : null}
            </p>
            <p className="ed-spread__brand">{cs.brandName}</p>
            <h3 id={`ed-cs-${cs.id}`} className="ed-spread__title">
              {cs.campaignTitle}
            </h3>
            {hasText(cs.summary) ? <p className="ed-spread__summary">{cs.summary}</p> : null}
            {hasText(cs.deliverablesSummary) ? (
              <p className="ed-spread__brief">
                <span className="ed-caps">{c.features.brief}</span> {cs.deliverablesSummary}
              </p>
            ) : null}
            {cs.metrics.some((m) => hasText(m.value)) ? (
              <ul className="ed-spread__stats" aria-label={c.features.results}>
                {cs.metrics.map((m, k) => (
                  <Figure key={k} as="li" size="sm" value={m.value} label={m.label} />
                ))}
              </ul>
            ) : null}
            {hasText(cs.clientQuote) ? <PullQuote className="ed-spread__quote">{cs.clientQuote}</PullQuote> : null}
          </div>
        </article>
      ))}
      {extra.length > 0 ? (
        <section className="ed-voices avoid-break" aria-labelledby="ed-voices">
          <h3 id="ed-voices" className="ed-caps ed-minihead">
            {c.features.testimonials}
          </h3>
          <Reveal as="ul" variant="fade-up" stagger={90} className="ed-voices__list">
            {extra.map((t) => (
              <li key={t.id} className="ed-voice">
                <blockquote className="ed-voice__quote">{t.quote}</blockquote>
                <p className="ed-voice__who">
                  {hasText(t.avatar) ? <img src={t.avatar} alt="" className="ed-voice__avatar" loading={imageLoading()} width={40} height={40} /> : null}
                  <span>
                    <b>{t.name}</b>
                    {[t.role, t.brand].filter(hasText).join(', ')}
                  </span>
                </p>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- portfolio */
export function PortfolioPage({ x, num }: { x: ExpandedData } & Num) {
  return (
    <div className="ed-wrap ed-portfolio">
      <DeptHead num={num} dept={c.portfolio.eyebrow} title={c.portfolio.title} />
      <ContentWall
        items={x.contentWall}
        layout="grid"
        reveal="fade-up"
        labels={c.embed}
        label={c.portfolio.title}
        className="ed-wall"
        renderImage={(entry: Extract<WallEntry, { kind: 'image' }>) => (
          <figure className="ed-plate">
            <div className="ed-plate__img">
              <img src={entry.item.image} alt={entry.item.imageAlt} loading={imageLoading()} decoding="async" width={600} height={750} />
            </div>
            {hasText(entry.item.caption) ? <figcaption className="ed-plate__cap">{entry.item.caption}</figcaption> : null}
          </figure>
        )}
      />
    </div>
  );
}
