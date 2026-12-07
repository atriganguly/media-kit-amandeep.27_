// Page 1: the stand-alone one-sheet. A deep-wine story hero (name, arch portrait, family
// circles) over a cream bento of numbers, audience, pillars, recent work, brands and contact.
import { QRCodeSVG } from 'qrcode.react';
import type { CSSProperties } from 'react';
import { CountUp, Marquee, Reveal, imageLoading } from '../../../motion';
import { KitPage, type PageInfo } from '../../../pages';
import { Sparkline } from '../../../ui';
import { filterByVertical, packagesForVertical } from '../../../utils/pricing';
import { useTemplate } from '../../context';
import type { LayoutProps } from '../../layout';
import { DemoRibbon } from '../../shared';
import type { KindredCopy } from '../copy';
import { Arch, Label, RingStat, Rings, coreAge, firstWordSplit, has, percentOf, splitLead } from './parts';
import type { ExpandedData } from '../../../types/mediaKit';

export function OneSheet({ page, props, copy, x }: { page: PageInfo; props: LayoutProps; copy: KindredCopy; x: ExpandedData }) {
  const { kitData, liveMeta, activeVertical, activeVerticalInfo, rateVisibility } = props;
  const { creator, audience, contact, pricing } = kitData;
  const { qr } = useTemplate();
  const [first, rest] = firstWordSplit(creator.fullName);
  const metrics = kitData.headlineMetrics.filter((m) => has(m.value));
  const [lead, ...others] = metrics;
  // Desktop: lead tile + 3 columns; mobile: lead full width + 2 columns. The last tile widens to
  // close the final row so the bento never shows a hole.
  const leadRows = Math.max(1, Math.ceil(others.length / 3));
  const rem = others.length % 3;
  const lastSpan = {
    '--k-span-d': rem === 1 ? 3 : rem === 2 ? 2 : 1,
    '--k-span-m': others.length % 2 ? 2 : 1,
  } as CSSProperties;
  const growthValues = x.growth.filter((g) => has(g.label) && g.value > 0).map((g) => g.value);

  const age = coreAge(audience.ageBrackets);
  const signal = audience.purchasingPowerSignals.find((s) => has(s.label) && percentOf(s.value) !== null);
  const rings = [
    audience.genderSplit.female > 0 ? { pct: audience.genderSplit.female, value: `${audience.genderSplit.female}%`, label: copy.one.women } : null,
    age ? { pct: age.pct, value: `${age.pct}%`, label: copy.one.ageCore.replace('{range}', age.range) } : null,
    signal ? { pct: percentOf(signal.value) ?? 0, value: signal.value.trim(), label: signal.label.trim().toLowerCase() } : null,
  ].filter((r): r is { pct: number; value: string; label: string } => r !== null);
  const countries = audience.topCountries.filter((c) => has(c.country) && c.percentage > 0).slice(0, 3);

  const pillars = creator.pillarsList.filter(has).slice(0, 4).map(splitLead);
  const featured = filterByVertical(kitData.caseStudies, activeVertical).filter((c) => has(c.brandName)).slice(0, 3);
  const brands = filterByVertical(kitData.brandPartners, activeVertical).filter((b) => has(b.name));
  const pkgs = rateVisibility.isVisible ? packagesForVertical(pricing.packages, activeVertical) : [];
  const fromPrice = pkgs.length ? Math.min(...pkgs.map((p) => p.startingPriceUsd)) : null;
  const polaroid = featured.find((c) => has(c.heroImage)) ?? null;
  const meta = [creator.handle, creator.locations.filter(has).join(' · '), activeVerticalInfo && activeVertical !== 'all' ? activeVerticalInfo.shortLabel : ''].filter(has);

  return (
    <KitPage {...page} compact theme="cream" className="k-page k-page--cream k-one print-fill">
      <DemoRibbon show={kitData.meta.demoMode} />
      <div className="k-one__hero">
        <Rings className="k-one__rings" />
        <div className="k-one__intro">
          <p className="k-script k-one__hello" aria-hidden="true">
            {copy.one.hello}
          </p>
          <h1 className="k-one__name">
            <span className="k-one__first">{first}</span>
            {rest ? <span className="k-one__last">{rest}</span> : null}
          </h1>
          {has(creator.tagline) ? <p className="k-one__tagline">{creator.tagline}</p> : null}
          {meta.length ? (
            <ul className="k-one__meta">
              {meta.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="k-one__portrait">
          <Arch src={creator.heroPortraitUrl} alt={creator.heroPortraitAlt} priority className="k-one__arch" />
          {polaroid ? (
            <figure className="k-polaroid k-one__polaroid">
              <img src={polaroid.heroImage} alt={polaroid.imageAlt} width={320} height={320} loading="eager" decoding="async" />
              <figcaption className="k-script">{polaroid.verticalBadge || polaroid.brandName}</figcaption>
            </figure>
          ) : null}
        </div>
      </div>

      <div className="k-one__bento">
        {lead ? (
          <Reveal variant="scale-in" stagger={70} className="k-one__kpis" aria-label={copy.one.numbersLabel} role="group">
            <div className="k-tile k-tile--wine k-kpi k-kpi--lead" style={{ gridRow: `span ${leadRows}` }}>
              <Label>{lead.label}</Label>
              <p className="k-kpi__value">
                <CountUp value={lead.value} />
              </p>
              {has(lead.sublabel) ? <p className="k-kpi__note">{lead.sublabel}</p> : null}
              {growthValues.length > 2 ? <Sparkline values={growthValues} label={x.growthLabel || lead.label} className="k-kpi__spark" /> : null}
            </div>
            {others.map((m, i) => (
              <div
                key={m.id || i}
                className={`k-tile ${i % 3 === 1 ? 'k-tile--blush' : 'k-tile--paper'} k-kpi`}
                {...(i === others.length - 1 ? { 'data-last-span': '', style: lastSpan } : {})}
              >
                <p className="k-kpi__value">
                  <CountUp value={m.value} />
                </p>
                <Label>{m.label}</Label>
                {has(m.sublabel) ? <p className="k-kpi__note">{m.sublabel}</p> : null}
              </div>
            ))}
          </Reveal>
        ) : null}

        {rings.length || countries.length ? (
          <div className="k-tile k-tile--paper k-one__audience avoid-break">
            <Label>{copy.one.audienceLabel}</Label>
            {rings.length ? (
              <div className="k-one__rings-row">
                {rings.map((r) => (
                  <RingStat key={r.label} {...r} />
                ))}
              </div>
            ) : null}
            {countries.length ? (
              <p className="k-one__markets">
                <span className="k-label k-label--inline">{copy.one.topMarkets}</span>
                {countries.map((c) => (
                  <span key={c.code || c.country} className="k-chip">
                    <b>{c.code || c.country}</b> {c.percentage}%
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        ) : null}

        {pillars.length ? (
          <div className="k-tile k-tile--blush k-one__pillars avoid-break">
            <Label>{copy.one.pillarsLabel}</Label>
            <ol className="k-pillars">
              {pillars.map(([word, text], i) => (
                <li key={i}>
                  <span className="k-pillars__dot" aria-hidden="true" />
                  {word ? <span className="k-pillars__word">{word}</span> : null}
                  <span className="k-pillars__text">{text}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {featured.length ? (
          <div className="k-one__featured avoid-break">
            <Label className="k-one__featured-label">{copy.one.featuredLabel}</Label>
            <ul className="k-one__cards">
              {featured.map((c) => (
                <li key={c.id} className="k-mini">
                  {has(c.heroImage) ? (
                    <img src={c.heroImage} alt={c.imageAlt} width={400} height={300} loading={imageLoading()} decoding="async" />
                  ) : null}
                  <div className="k-mini__body">
                    <p className="k-mini__brand">{c.brandName}</p>
                    {c.metrics[0] && has(c.metrics[0].value) ? (
                      <p className="k-mini__metric">
                        <span className="k-mini__value">{c.metrics[0].value}</span> {c.metrics[0].label}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {brands.length ? (
          <div className="k-one__brands avoid-break">
            <Label className="k-one__brands-label">{copy.one.brandsLabel}</Label>
            <Marquee duration={34} gap="2.5rem" label={copy.one.brandsLabel} className="k-one__marquee">
              {brands.map((b) => (
                <span key={b.name} className="k-brand">
                  {b.name}
                </span>
              ))}
            </Marquee>
          </div>
        ) : null}

        <div className="k-one__close avoid-break">
          {!rateVisibility.isLoading ? (
            <div className="k-tile k-tile--wine k-one__from">
              <Label>{fromPrice !== null ? copy.one.ratesFrom : copy.one.contactLabel}</Label>
              <p className="k-one__price">
                {fromPrice !== null ? `${pricing.currencySymbol}${fromPrice.toLocaleString('en-US')}` : copy.one.ratesOnRequest}
              </p>
              {fromPrice !== null && pkgs[0] ? <p className="k-kpi__note">{pkgs.map((p) => p.name).slice(0, 3).join(' · ')}</p> : null}
            </div>
          ) : null}
          <div className="k-tile k-tile--paper k-one__contact">
            <Label>{copy.one.contactLabel}</Label>
            {has(contact.bookingEmail) ? (
              <a className="k-one__email" href={`mailto:${contact.bookingEmail}`}>
                {contact.bookingEmail}
              </a>
            ) : null}
            <p className="k-one__rep">
              {[contact.managerName, contact.representationLabel].filter(has).join(', ')}
              {has(contact.phoneDisplay) ? <span className="k-one__phone">{contact.phoneDisplay}</span> : null}
            </p>
          </div>
          {has(liveMeta.liveUrl) ? (
            <div className="k-tile k-tile--paper k-one__qr">
              <span className="k-one__qr-code" style={{ background: qr.bg }}>
                <QRCodeSVG value={liveMeta.liveUrl} size={76} bgColor={qr.bg} fgColor={qr.fg} level="M" />
              </span>
              <p className="k-label">{copy.one.qrHint}</p>
            </div>
          ) : null}
        </div>
      </div>
    </KitPage>
  );
}
