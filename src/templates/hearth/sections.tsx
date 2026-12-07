import { QRCodeSVG } from 'qrcode.react';
import type { CSSProperties } from 'react';
import { ContentWall } from '../../embed';
import { CountUp, imageLoading, Marquee, Parallax, Reveal } from '../../motion';
import { filledItems, hasText } from '../../pages';
import { AreaChart, BarList, Donut } from '../../ui';
import { ALL_VERTICALS, type MediaKitData } from '../../types/mediaKit';
import type { ExpandedData } from '../../types/mediaKit';
import { estimateTotal, filterByVertical, packagesForVertical } from '../../utils/pricing';
import { safeHref } from '../../utils/url';
import { useTemplate } from '../context';
import type { LayoutProps } from '../layout';
import type { HearthCopy } from './copy';
import { cx, Head, money, pad2, plusPercent, Polaroid, Slide } from './parts';

type Kit = MediaKitData;

/* ------------------------------------------------------------------ page 1: the one-sheet */

/** Name split for the giant heading: one line when short, two lines when long. */
function nameLines(fullName: string): string[] {
  const name = fullName.trim();
  const words = name.split(/\s+/).filter(Boolean);
  if (name.length <= 16 || words.length < 2) return [name];
  return [words[0], words.slice(1).join(' ')];
}

/** Phone layout: first word over the rest, so the name stays big beside the portrait. */
function stackedLines(fullName: string): string[] {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  return words.length < 2 ? [words.join(' ')] : [words[0], words.slice(1).join(' ')];
}

export function HeroSlide({ kit, copy }: { kit: Kit; copy: HearthCopy }) {
  const c = kit.creator;
  const lines = nameLines(c.fullName);
  const stacked = stackedLines(c.fullName);
  const chars = Math.max(6, ...lines.map((l) => l.length));
  const charsNarrow = Math.max(5, ...stacked.map((l) => l.length));
  const hasPortrait = hasText(c.heroPortraitUrl);
  const set = (ls: string[], cls: string) => (
    <span className={cx('hh-hero__name-inner', cls, ls.length > 1 && 'hh-hero__name-inner--two')}>
      {ls.map((l, i) => (
        <span key={i} className="hh-hero__line">
          {l}
        </span>
      ))}
    </span>
  );
  // Two renderings of the same name; CSS shows exactly one (display:none hides the other from AT).
  const name = () => (
    <>
      {set(lines, 'hh-hero__wide')}
      {set(stacked, 'hh-hero__narrow')}
    </>
  );
  return (
    <Slide tone="red" className="hh-hero" keep style={{ '--chars': chars, '--chars-n': charsNarrow } as CSSProperties}>
      <div className="hh-hero__top">
        {hasText(kit.meta.editionLabel) ? <span className="hh-chip">{kit.meta.editionLabel}</span> : <span />}
        {hasText(c.handle) ? <span className="hh-hero__handle">{c.handle}</span> : null}
        <span className="hh-chip hh-chip--solid" aria-hidden="true">
          01
        </span>
      </div>
      <div
        className={cx('hh-hero__stage', !hasPortrait && 'hh-hero__stage--plain')}
      >
        <h1 className="hh-hero__title">
          {hasText(copy.sheet.heroScript) ? <span className="hh-hero__script">{copy.sheet.heroScript} </span> : null}
          <Reveal as="span" variant="mask-up" duration={900} className="hh-hero__name">
            {name()}
          </Reveal>
        </h1>
        {hasPortrait ? (
          <Reveal as="figure" variant="fade-up" delay={150} className="hh-hero__portrait">
            <img src={c.heroPortraitUrl} alt={c.heroPortraitAlt} width={600} height={800} loading="eager" fetchPriority="high" />
          </Reveal>
        ) : null}
        {hasPortrait ? (
          <span className="hh-hero__title hh-hero__title--front" aria-hidden="true">
            {hasText(copy.sheet.heroScript) ? <span className="hh-hero__script">{copy.sheet.heroScript} </span> : null}
            <span className="hh-hero__name">{name()}</span>
          </span>
        ) : null}
      </div>
      <div className="hh-hero__foot">
        {hasText(c.tagline) ? <p className="hh-hero__tagline">{c.tagline}</p> : <span />}
        <ul className="hh-hero__meta" aria-label={copy.hero.pillarsHeading}>
          {c.locations.filter(hasText).map((l, i) => (
            <li key={i} className="hh-chip">
              {l}
            </li>
          ))}
        </ul>
      </div>
    </Slide>
  );
}

function kpis(kit: Kit) {
  return kit.headlineMetrics.filter((m) => hasText(m.value) && hasText(m.label));
}

export function SheetNumbers({ kit, copy }: { kit: Kit; copy: HearthCopy }) {
  const list = kpis(kit).slice(0, 6);
  const a = kit.audience;
  const ages = [...a.ageBrackets].filter((b) => b.percentage > 0).sort((x, y) => y.percentage - x.percentage);
  const topTwo = ages.slice(0, 2);
  const countries = a.topCountries.filter((x) => hasText(x.country) && x.percentage > 0).slice(0, 3);
  const showAudience = a.genderSplit.female > 0 || topTwo.length > 0 || countries.length > 0;
  if (list.length === 0 && !showAudience) return null;
  return (
    <Slide tone="cream" num="02" className="hh-sheet-numbers">
      {list.length > 0 ? (
        <div className="hh-sheet-numbers__kpis">
          <Head t={copy.sheet.numbers} size="md" />
          <Reveal as="ul" stagger={60} variant="fade-up" className="hh-kpis">
            {list.map((m) => (
              <li key={m.id} className="hh-kpi">
                <span className="hh-kpi__value">
                  <CountUp value={m.value} />
                </span>
                <span className="hh-kpi__label">{m.label}</span>
                {hasText(m.sublabel) ? <span className="hh-kpi__note">{m.sublabel}</span> : null}
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
      {showAudience ? (
        <div className="hh-sheet-numbers__aud">
          <Head t={copy.sheet.audience} size="md" as="h3" />
          <div className="hh-aud-mini">
            {a.genderSplit.female > 0 ? (
              <p className="hh-aud-mini__big">
                <span className="hh-num">{a.genderSplit.female}%</span>
                <span>{copy.sheet.women}</span>
              </p>
            ) : null}
            {topTwo.length > 0 ? (
              <p className="hh-aud-mini__big">
                <span className="hh-num">{topTwo.reduce((s, b) => s + b.percentage, 0)}%</span>
                <span>
                  {copy.sheet.topAge} {topTwo.map((b) => b.range).join(' & ')}
                </span>
              </p>
            ) : null}
          </div>
          {countries.length > 0 ? (
            <div className="hh-aud-mini__geo">
              <p className="hh-label">{copy.sheet.topMarkets}</p>
              <BarList
                items={countries.map((x) => ({ label: x.country, value: x.percentage, display: `${x.percentage}%` }))}
                max={100}
                label={copy.sheet.topMarkets}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </Slide>
  );
}

export function SheetPillars({ kit, copy }: { kit: Kit; copy: HearthCopy }) {
  const pillars = kit.creator.pillarsList.filter(hasText);
  const brands = kit.brandPartners.filter((b) => hasText(b.name));
  if (pillars.length === 0 && brands.length === 0) return null;
  return (
    <Slide tone="cream" num="03" className="hh-sheet-pillars">
      {pillars.length > 0 ? (
        <>
          <Head t={copy.sheet.pillars} size="sm" />
          <Reveal as="ol" stagger={60} className="hh-pillars">
            {pillars.map((p, i) => (
              <li key={i}>
                <span className="hh-pillars__n">{pad2(i + 1)}</span>
                <span>{p}</span>
              </li>
            ))}
          </Reveal>
        </>
      ) : null}
      {brands.length > 0 ? (
        <div className="hh-sheet-brands">
          <p className="hh-label">{copy.sheet.brandsLabel}</p>
          <p className="hh-brandline">
            {brands.map((b, i) => (
              <span key={i}>{b.name}</span>
            ))}
          </p>
        </div>
      ) : null}
    </Slide>
  );
}

/** Three snapshots: case-study covers first, then content-wall photos. */
function featuredShots(kit: Kit, x: ExpandedData) {
  const fromCases = kit.caseStudies
    .filter((c) => hasText(c.heroImage))
    .map((c) => ({ src: c.heroImage, alt: c.imageAlt, caption: c.campaignTitle || c.brandName }));
  const fromWall = x.contentWall
    .filter((w) => hasText(w.image))
    .map((w) => ({ src: w.image, alt: w.imageAlt, caption: w.caption }));
  return [...fromCases, ...fromWall].slice(0, 3);
}

export function SheetFeatured({ kit, x, copy }: { kit: Kit; x: ExpandedData; copy: HearthCopy }) {
  const shots = featuredShots(kit, x);
  if (shots.length === 0) return null;
  const tilts = [-4, 3, -2];
  return (
    <Slide tone="red" num="04" className="hh-sheet-featured">
      <Head t={copy.sheet.featured} size="sm" />
      <div className="hh-sheet-featured__row">
        {shots.map((s, i) => (
          <Polaroid key={i} {...s} tilt={tilts[i]} delay={i * 90} />
        ))}
      </div>
    </Slide>
  );
}

function fromPrice(kit: Kit): number {
  const prices = kit.pricing.packages.map((p) => p.startingPriceUsd).filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : 0;
}

function ContactLines({ kit, copy, liveUrl }: { kit: Kit; copy: HearthCopy; liveUrl: string }) {
  const k = kit.contact;
  return (
    <ul className="hh-contact-lines">
      {hasText(k.bookingEmail) ? (
        <li>
          <span className="hh-label">{copy.contactPage.booking}</span>
          <a className="hh-pill" href={`mailto:${k.bookingEmail}`}>
            {k.bookingEmail}
          </a>
        </li>
      ) : null}
      {hasText(k.phoneDisplay) ? (
        <li>
          <span className="hh-label">{copy.contactPage.phone}</span>
          <a className="hh-pill" href={`tel:${k.phoneDisplay.replace(/[^\d+]/g, '')}`}>
            {k.phoneDisplay}
          </a>
        </li>
      ) : null}
      {hasText(liveUrl) ? (
        <li className="hh-contact-lines__url">
          <span className="hh-label">{copy.footer.qrTitle}</span>
          <a className="hh-pill" href={safeHref(liveUrl)}>
            {liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          </a>
        </li>
      ) : null}
    </ul>
  );
}

function Qr({ value, size, caption }: { value: string; size: number; caption?: string }) {
  const { qr } = useTemplate();
  if (!hasText(value)) return null;
  return (
    <figure className="hh-qr">
      <span className="hh-qr__box" style={{ background: qr.bg }}>
        <QRCodeSVG value={value} size={size} bgColor={qr.bg} fgColor={qr.fg} level="M" />
      </span>
      {hasText(caption) ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function SheetContact({ props, copy }: { props: LayoutProps; copy: HearthCopy }) {
  const kit = props.kitData;
  const from = fromPrice(kit);
  const showRates = props.rateVisibility.isVisible && !props.rateVisibility.isLoading && from > 0;
  return (
    <Slide tone="red" num="05" className="hh-sheet-contact">
      <div className="hh-sheet-contact__head">
        <Head t={copy.sheet.contact} size="md" />
        <p className="hh-sheet-contact__rate">
          <span className="hh-label">{showRates ? copy.sheet.ratesFrom : copy.sheet.ratesPrivate}</span>
          {showRates ? <span className="hh-num">{money(kit.pricing.currencySymbol, from)}</span> : null}
        </p>
      </div>
      <ContactLines kit={kit} copy={copy} liveUrl={props.liveMeta.liveUrl} />
      <Qr value={props.liveMeta.liveUrl} size={76} caption={copy.footer.qrHint} />
    </Slide>
  );
}

/* ------------------------------------------------------------------ About */

export function AboutSlide({ kit, x, copy }: { kit: Kit; x: ExpandedData; copy: HearthCopy }) {
  const paras = x.storyParagraphs.filter(hasText);
  const c = kit.creator;
  return (
    <Slide tone="cream" num="06" className="hh-about">
      <div className="hh-about__art">
        <Head t={copy.about.head} size="xl" className="hh-about__head" />
        {hasText(c.heroPortraitUrl) ? (
          <Parallax speed={0.04} max={16} className="hh-about__portrait">
            <img src={c.heroPortraitUrl} alt={c.heroPortraitAlt} loading={imageLoading()} />
          </Parallax>
        ) : null}
        {hasText(c.heroPortraitUrl) && hasText(copy.about.head.title) ? (
          // Outline copy of the title in front of the portrait: the covered letters still read.
          <span className="hh-head hh-head--xl hh-about__head hh-about__ghost" aria-hidden="true">
            {hasText(copy.about.head.script) ? <span className="hh-head__script">{copy.about.head.script} </span> : null}
            <span className="hh-head__title">{copy.about.head.title}</span>
          </span>
        ) : null}
      </div>
      <div className="hh-about__text">
        <p className="hh-about__name">
          <span className="hh-head__script">{c.fullName.split(' ')[0]}</span>
          <span className="hh-about__surname">{c.fullName.split(' ').slice(1).join(' ')}</span>
        </p>
        {hasText(x.storyHeadline) ? <p className="hh-lede">{x.storyHeadline}</p> : null}
        <Reveal stagger={80} className="hh-prose">
          {(paras.length ? paras : [c.editorialBio].filter(hasText)).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>
      </div>
    </Slide>
  );
}

export function ValuesSlide({ x, copy }: { x: ExpandedData; copy: HearthCopy }) {
  const values = filledItems(x.values);
  if (values.length === 0 && !hasText(x.pullQuote)) return null;
  return (
    <Slide tone="red" num="07" className="hh-values">
      {hasText(x.pullQuote) ? (
        <figure className="hh-quote">
          <span className="hh-head__script">{copy.about.quoteLabel}</span>
          <blockquote>{x.pullQuote}</blockquote>
        </figure>
      ) : null}
      {values.length > 0 ? (
        <>
          <Head t={copy.about.values} size="sm" as="h3" className="hh-values__head" />
          <Reveal as="ul" stagger={70} className="hh-cards">
            {values.map((v, i) => (
              <li key={i} className="hh-card">
                <span className="hh-card__n">{pad2(i + 1)}</span>
                <h4>{v.title}</h4>
                {hasText(v.text) ? <p>{v.text}</p> : null}
              </li>
            ))}
          </Reveal>
        </>
      ) : null}
    </Slide>
  );
}

export function JourneySlide({ x, copy }: { x: ExpandedData; copy: HearthCopy }) {
  const ms = filledItems(x.milestones);
  const rec = x.recognition.filter(hasText);
  if (ms.length === 0 && rec.length === 0) return null;
  return (
    <Slide tone="cream" num="08" className="hh-journey">
      <Head t={copy.journey.head} size="lg" />
      {ms.length > 0 ? (
        <Reveal as="ol" stagger={80} variant="slide-left" className="hh-timeline">
          {ms.map((m, i) => (
            <li key={i}>
              {hasText(m.year) ? <span className="hh-datepill">{m.year}</span> : null}
              <h3>{m.title}</h3>
              {hasText(m.text) ? <p>{m.text}</p> : null}
            </li>
          ))}
        </Reveal>
      ) : null}
      {rec.length > 0 ? (
        <div className="hh-recog">
          <p className="hh-label">{copy.about.recognition}</p>
          <ul>
            {rec.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </Slide>
  );
}

/* ------------------------------------------------------------------ Numbers */

export function GrowthSlide({ x, copy }: { x: ExpandedData; copy: HearthCopy }) {
  const pts = x.growth.filter((p) => hasText(p.label) && p.value > 0);
  if (pts.length < 2) return null;
  const first = pts[0].value;
  const last = pts[pts.length - 1].value;
  const change = first > 0 ? Math.round(((last - first) / first) * 100) : 0;
  return (
    <Slide tone="red" num="09" className="hh-growth">
      <div className="hh-growth__head">
        <Head t={copy.journey.growth} size="lg" />
        {change > 0 ? (
          <p className="hh-growth__big">
            <span className="hh-num">
              <CountUp value={`+${change}%`} />
            </span>
            {hasText(x.growthLabel) ? <span className="hh-label">{x.growthLabel}</span> : null}
          </p>
        ) : null}
      </div>
      <div className="hh-growth__chart">
        <AreaChart points={pts} label={x.growthLabel || copy.journey.growth.title} showLabels showValues="last" showDots />
      </div>
      {hasText(x.growthNote) ? <p className="hh-growth__note">{x.growthNote}</p> : null}
    </Slide>
  );
}

export function MetricsSlide({ x, copy }: { x: ExpandedData; copy: HearthCopy }) {
  const ms = x.extendedMetrics.filter((m) => hasText(m.value) && hasText(m.label));
  if (ms.length === 0) return null;
  return (
    <Slide tone="cream" num="10" className="hh-metrics">
      <Head t={copy.journey.metrics} size="md" />
      <Reveal as="ul" stagger={50} className="hh-metric-grid">
        {ms.map((m) => (
          <li key={m.id}>
            <span className="hh-num">
              <CountUp value={m.value} />
            </span>
            <span className="hh-metric-grid__label">{m.label}</span>
            {hasText(m.note) ? <span className="hh-metric-grid__note">{m.note}</span> : null}
          </li>
        ))}
      </Reveal>
    </Slide>
  );
}

export function AudienceSlide({ kit, copy }: { kit: Kit; copy: HearthCopy }) {
  const a = kit.audience;
  const g = a.genderSplit;
  const gender = [
    { label: copy.audienceFull.women, value: g.female, color: 'var(--wine)' },
    { label: copy.audienceFull.men, value: g.male, color: 'var(--accent-wine)' },
    { label: copy.audienceFull.other, value: g.other, color: 'var(--ink-wine-soft)' },
  ].filter((s) => s.value > 0);
  const ages = a.ageBrackets.filter((b) => hasText(b.range) && b.percentage > 0);
  const countries = a.topCountries.filter((c) => hasText(c.country) && c.percentage > 0);
  const cities = a.topCities.filter(hasText);
  const signals = a.purchasingPowerSignals.filter((s) => hasText(s.label) && hasText(s.value));
  if (!gender.length && !ages.length && !countries.length && !signals.length) return null;
  const ah = copy.audience;
  return (
    <Slide tone="cream" num="11" className="hh-audience">
      <Head t={copy.audienceFull.head} size="lg" />
      <div className="hh-audience__grid">
        {gender.length > 0 ? (
          <div className="hh-audience__cell avoid-break">
            <p className="hh-label">{ah.genderHeading}</p>
            <Donut
              segments={gender.map((s) => ({ ...s, display: `${s.value}%` }))}
              label={ah.genderHeading}
              center={<span className="hh-num">{g.female}%</span>}
              legend
              unit="%"
            />
          </div>
        ) : null}
        {ages.length > 0 ? (
          <div className="hh-audience__cell avoid-break">
            <p className="hh-label">{ah.ageHeading}</p>
            <BarList items={ages.map((b) => ({ label: b.range, value: b.percentage, display: `${b.percentage}%` }))} max={60} label={ah.ageHeading} />
          </div>
        ) : null}
        {countries.length > 0 ? (
          <div className="hh-audience__cell avoid-break">
            <p className="hh-label">{ah.geoHeading}</p>
            <BarList items={countries.map((c) => ({ label: c.country, value: c.percentage, display: `${c.percentage}%` }))} max={60} label={ah.geoHeading} />
            {cities.length > 0 ? (
              <>
                <p className="hh-label hh-label--gap">{ah.citiesLabel}</p>
                <ul className="hh-tags">
                  {cities.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      {signals.length > 0 ? (
        <div className="hh-signals avoid-break">
          <p className="hh-label">{ah.signalsHeading}</p>
          <ul>
            {signals.map((s, i) => (
              <li key={i}>
                <span className="hh-num">{s.value}</span>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Slide>
  );
}

/* ------------------------------------------------------------------ Projects */

export function ProjectsIntro({ kit, x, copy }: { kit: Kit; x: ExpandedData; copy: HearthCopy }) {
  const shots = x.contentWall.filter((w) => hasText(w.image)).slice(-2);
  void kit;
  return (
    <Slide tone="red" num="12" className="hh-projects-intro">
      {shots[0] ? <Polaroid src={shots[0].image} alt={shots[0].imageAlt} tilt={-7} className="hh-projects-intro__a" /> : null}
      <Head t={copy.projects.head} size="xl" />
      {shots[1] ? <Polaroid src={shots[1].image} alt={shots[1].imageAlt} tilt={6} className="hh-projects-intro__b" delay={120} /> : null}
    </Slide>
  );
}

export function CaseSlide({ cs, i, copy }: { cs: Kit['caseStudies'][number]; i: number; copy: HearthCopy }) {
  const metrics = cs.metrics.filter((m) => hasText(m.value) && hasText(m.label));
  const ordinal = copy.projects.ordinals[i] ?? '';
  return (
    <Slide tone="cream" num={pad2(13 + i)} className={cx('hh-case', i % 2 === 1 && 'hh-case--flip')}>
      {hasText(cs.heroImage) ? (
        <div className="hh-case__img">
          <Parallax speed={0.05} max={18} className="hh-case__parallax">
            <img src={cs.heroImage} alt={cs.imageAlt} loading={imageLoading()} />
          </Parallax>
        </div>
      ) : null}
      <div className="hh-case__body">
        <Head t={{ script: ordinal, title: copy.projects.projectWord }} size="md" as="h3" />
        <p className="hh-case__title">
          {hasText(cs.brandName) ? <span className="hh-chip hh-chip--wine">{cs.brandName}</span> : null}
          {hasText(cs.campaignTitle) ? <span className="hh-case__campaign">{cs.campaignTitle}</span> : null}
        </p>
        {hasText(cs.summary) ? <p className="hh-case__summary">{cs.summary}</p> : null}
        {hasText(cs.deliverablesSummary) ? (
          <p className="hh-case__deliv">
            <span className="hh-label">{copy.projects.deliverables}</span>
            {cs.deliverablesSummary}
          </p>
        ) : null}
        {metrics.length > 0 ? (
          <ul className="hh-case__metrics" aria-label={copy.projects.results}>
            {metrics.map((m, k) => (
              <li key={k}>
                <span className="hh-num">
                  <CountUp value={m.value} />
                </span>
                <span>{m.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {hasText(cs.clientQuote) ? <blockquote className="hh-case__quote">{cs.clientQuote}</blockquote> : null}
      </div>
    </Slide>
  );
}

export function visibleCases(props: LayoutProps) {
  return filterByVertical(props.kitData.caseStudies, props.activeVertical).filter(
    (c) => hasText(c.campaignTitle) || hasText(c.brandName) || hasText(c.summary)
  );
}

/* ------------------------------------------------------------------ Kitchen (formats + wall) */

export function FormatsSlide({ kit, copy }: { kit: Kit; copy: HearthCopy }) {
  const f = kit.formatPerformance.filter((x) => hasText(x.format));
  if (f.length === 0) return null;
  return (
    <Slide tone="red" num="16" className="hh-formats">
      <Head t={copy.audienceFull.formats} size="md" />
      <Reveal as="ul" stagger={70} className="hh-format-cards">
        {f.map((x, i) => (
          <li key={i} className="hh-card">
            <h3>{x.format}</h3>
            {hasText(x.avgViewsOrReach) ? <p className="hh-format-cards__reach">{x.avgViewsOrReach}</p> : null}
            <dl>
              {hasText(x.primaryKpiValue) ? (
                <div>
                  <dt>{x.primaryKpiLabel}</dt>
                  <dd className="hh-num">{x.primaryKpiValue}</dd>
                </div>
              ) : null}
              {hasText(x.secondaryKpiValue) ? (
                <div>
                  <dt>{x.secondaryKpiLabel}</dt>
                  <dd className="hh-num">{x.secondaryKpiValue}</dd>
                </div>
              ) : null}
            </dl>
            {hasText(x.editorialNote) ? <p className="hh-card__note">{x.editorialNote}</p> : null}
          </li>
        ))}
      </Reveal>
    </Slide>
  );
}

export function WallSlide({ x, copy }: { x: ExpandedData; copy: HearthCopy }) {
  return (
    <Slide tone="red" num="17" className="hh-wall" keep={false}>
      <Head t={copy.wall.head} size="lg" />
      <ContentWall
        items={x.contentWall}
        layout="grid"
        reveal="scale-in"
        label={copy.wall.label}
        labels={copy.embed}
        renderImage={(entry) => (
          <figure className="hh-tile">
            <img src={entry.item.image} alt={entry.item.imageAlt} loading={imageLoading()} />
            {hasText(entry.item.caption) ? <figcaption>{entry.item.caption}</figcaption> : null}
          </figure>
        )}
      />
    </Slide>
  );
}

/* ------------------------------------------------------------------ Clients + process */

export function ClientsSlide({ kit, x, copy }: { kit: Kit; x: ExpandedData; copy: HearthCopy }) {
  const ts = x.testimonials.filter((t) => hasText(t.quote));
  const brands = kit.brandPartners.filter((b) => hasText(b.name));
  if (ts.length === 0 && brands.length === 0) return null;
  return (
    <Slide tone="cream" num="18" className="hh-clients">
      {ts.length > 0 ? (
        <>
          <Head t={copy.clients.head} size="lg" />
          <Reveal as="ul" stagger={80} className="hh-quotes">
            {ts.map((t, i) => (
              <li key={t.id || i} className="hh-quote-card">
                <span className="hh-quote-card__mark" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote>{t.quote}</blockquote>
                <p className="hh-quote-card__who">
                  {hasText(t.avatar) ? <img src={t.avatar} alt="" loading={imageLoading()} /> : <span className="hh-quote-card__initial" aria-hidden="true">{t.name.trim().charAt(0)}</span>}
                  <span>
                    <strong>{t.name}</strong>
                    <span>{[t.role, t.brand].filter(hasText).join(', ')}</span>
                  </span>
                </p>
              </li>
            ))}
          </Reveal>
        </>
      ) : null}
      {brands.length > 0 ? (
        <div className="hh-partners">
          <p className="hh-label">{copy.sheet.brandsLabel}</p>
          <Marquee duration={36} gap="2.5rem" label={copy.sheet.brandsLabel}>
            {brands.map((b, i) => (
              <span key={i} className="hh-partners__name">
                {b.name}
              </span>
            ))}
          </Marquee>
        </div>
      ) : null}
    </Slide>
  );
}

export function ProcessSlide({ x, copy, part }: { x: ExpandedData; copy: HearthCopy; part?: 'steps' | 'faq' }) {
  const steps = part === 'faq' ? [] : filledItems(x.process);
  const faqs = part === 'steps' ? [] : x.faqs.filter((f) => hasText(f.question));
  if (!steps.length && !faqs.length) return null;
  return (
    <Slide tone={part === 'steps' ? 'cream' : 'red'} num={part === 'steps' ? '22' : '19'} className={cx('hh-process', part && 'hh-process--single')}>
      {steps.length > 0 ? (
        <div className="hh-process__steps">
          <Head t={copy.ratesPage.process} size="md" />
          <Reveal as="ol" stagger={70} className="hh-steps">
            {steps.map((s, i) => (
              <li key={i}>
                <span className="hh-datepill">{pad2(i + 1)}</span>
                <h3>{s.title}</h3>
                {hasText(s.text) ? <p>{s.text}</p> : null}
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
      {faqs.length > 0 ? (
        <div className="hh-process__faq">
          <Head t={copy.ratesPage.faq} size="md" />
          <dl className="hh-faq">
            {faqs.map((f, i) => (
              <div key={i} className="avoid-break">
                <dt>{f.question}</dt>
                {hasText(f.answer) ? <dd>{f.answer}</dd> : null}
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </Slide>
  );
}

/* ------------------------------------------------------------------ Rates */

export function RatesSlide({ props, copy }: { props: LayoutProps; copy: HearthCopy }) {
  const kit = props.kitData;
  const p = kit.pricing;
  const rc = copy.ratesPage;
  const rv = props.rateVisibility;
  if (rv.isLoading) {
    return (
      <Slide tone="cream" className="hh-rates" keep={false}>
        <div className="hh-rates__loading" aria-busy="true" />
      </Slide>
    );
  }
  if (!rv.isVisible) {
    return (
      <Slide tone="cream" num="20" className="hh-rates hh-rates--private">
        <Head t={{ script: rc.head.script, title: copy.rates.privateTitle }} size="lg" />
        <p className="hh-lede">{hasText(p.privateInquiryMessage) ? p.privateInquiryMessage : rc.privateBody}</p>
        {hasText(kit.contact.bookingEmail) ? (
          <a className="hh-button" href={`mailto:${kit.contact.bookingEmail}`}>
            {rc.requestButton}
          </a>
        ) : null}
      </Slide>
    );
  }
  const pkgs = packagesForVertical(p.packages, props.activeVertical).filter((k) => hasText(k.name));
  const sel = pkgs.find((k) => k.id === props.selectedPackageId) ?? pkgs[0];
  const usage = p.usageRightsMultipliers.filter((u) => hasText(u.label));
  const excl = p.exclusivityMultipliers.filter((u) => hasText(u.label));
  const u = usage.find((k) => k.id === props.selectedUsageId) ?? usage[0];
  const e = excl.find((k) => k.id === props.selectedExclusivityId) ?? excl[0];
  const total = sel ? estimateTotal(sel.startingPriceUsd, u?.multiplier ?? 1, e?.multiplier ?? 1) : 0;
  const sym = p.currencySymbol;
  return (
    <>
      <Slide tone="cream" num="20" className="hh-rates" keep={false}>
        <Head t={rc.head} size="lg" />
        <Reveal as="ul" stagger={70} className="hh-menu">
          {pkgs.map((k) => (
            <li key={k.id} className="hh-menu__item avoid-break">
              <div className="hh-menu__top">
                <h3>{k.name}</h3>
                <span className="hh-menu__leader" aria-hidden="true" />
                {k.startingPriceUsd > 0 ? (
                  <p className="hh-menu__price">
                    <span className="hh-label">{rc.from}</span>
                    <span className="hh-num">{money(sym, k.startingPriceUsd)}</span>
                  </p>
                ) : null}
              </div>
              <ul className="hh-menu__list">
                {k.deliverables.filter(hasText).map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
              <p className="hh-menu__foot">
                {hasText(k.idealFor) ? (
                  <span>
                    <strong>{rc.idealFor}:</strong> {k.idealFor}
                  </span>
                ) : null}
                {k.turnaroundDays > 0 ? (
                  <span className="hh-chip hh-chip--wine">
                    {k.turnaroundDays} {rc.turnaround}
                  </span>
                ) : null}
              </p>
            </li>
          ))}
        </Reveal>
      </Slide>
      {usage.length + excl.length > 0 ? (
        <Slide tone="red" num="21" className="hh-addons">
          <Head t={rc.addOns} size="md" />
          <div className="hh-addons__grid">
            {[
              { title: rc.usage, rows: usage, current: u?.id, on: props.onSelectUsage },
              { title: rc.exclusivity, rows: excl, current: e?.id, on: props.onSelectExclusivity },
            ]
              .filter((g) => g.rows.length > 0)
              .map((g) => (
                <div key={g.title} className="hh-addons__group">
                  <h3 className="hh-label">{g.title}</h3>
                  <ul>
                    {g.rows.map((r) => (
                      <li key={r.id}>
                        <button
                          type="button"
                          className="hh-addon"
                          aria-pressed={g.current === r.id}
                          onClick={() => g.on(r.id)}
                        >
                          <span className="hh-addon__label">{r.label}</span>
                          <span className="hh-addon__pct">{plusPercent(r.multiplier) || rc.base}</span>
                          {hasText(r.description) ? <span className="hh-addon__desc">{r.description}</span> : null}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
          {pkgs.length > 0 ? (
            <div className="hh-estimate no-print">
              <label className="hh-estimate__pick">
                <span className="hh-label">{rc.choosePackage}</span>
                <select value={sel?.id ?? ''} onChange={(ev) => props.onSelectPackage(ev.target.value)}>
                  {pkgs.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="hh-estimate__total" aria-live="polite">
                <span className="hh-label">{rc.estimate}</span>
                <span className="hh-num">{money(sym, total)}</span>
              </p>
              <p className="hh-estimate__note">{rc.estimateNote}</p>
            </div>
          ) : null}
        </Slide>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ Thank you */

export function ThankYouSlide({ props, copy }: { props: LayoutProps; copy: HearthCopy }) {
  const kit = props.kitData;
  const c = kit.creator;
  const k = kit.contact;
  return (
    <Slide tone="red" num="22" className="hh-thanks">
      {hasText(c.heroPortraitUrl) ? (
        <figure className="hh-thanks__portrait">
          <img src={c.heroPortraitUrl} alt={c.heroPortraitAlt} loading={imageLoading()} />
        </figure>
      ) : null}
      <div className="hh-thanks__body">
        <Head t={copy.contactPage.head} size="xl" />
        <ContactLines kit={kit} copy={copy} liveUrl={props.liveMeta.liveUrl} />
        <dl className="hh-thanks__more">
          {hasText(k.managerName) ? (
            <div>
              <dt>{hasText(k.representationLabel) ? k.representationLabel : copy.contactPage.manager}</dt>
              <dd>{k.managerName}</dd>
            </div>
          ) : null}
          {hasText(k.pressEmail) ? (
            <div>
              <dt>{copy.contactPage.press}</dt>
              <dd>
                <a href={`mailto:${k.pressEmail}`}>{k.pressEmail}</a>
              </dd>
            </div>
          ) : null}
          {hasText(k.giftingCityNote) ? (
            <div>
              <dt>{copy.contactPage.gifting}</dt>
              <dd>{k.giftingCityNote}</dd>
            </div>
          ) : null}
        </dl>
        <Qr value={props.liveMeta.liveUrl} size={92} caption={copy.contactPage.scan} />
      </div>
    </Slide>
  );
}

export { ALL_VERTICALS };
