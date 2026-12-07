import { QRCodeSVG } from 'qrcode.react';
import { CountUp, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import { filterByVertical, packagesForVertical } from '../../../utils/pricing';
import { safeHref } from '../../../utils/url';
import type { LayoutProps } from '../../layout';
import { cleanCopy as copy, cleanExtra as cx } from '../copy';
import { cleanDefaults } from '../schema';
import { Arch, Sprig, Sun, Tag, Wave, splitName, splitPillar } from './parts';

/** Lowest visible package price, formatted, or '' when rates are hidden or missing. */
export function ratesFrom(props: LayoutProps): string {
  const { kitData, rateVisibility, activeVertical } = props;
  if (rateVisibility.isLoading || !rateVisibility.isVisible) return '';
  const prices = packagesForVertical(kitData.pricing.packages, activeVertical)
    .map((p) => p.startingPriceUsd)
    .filter((n) => Number.isFinite(n) && n > 0);
  if (prices.length === 0) return '';
  return `${kitData.pricing.currencySymbol}${Math.min(...prices).toLocaleString('en-US')}`;
}

export function Overview(props: LayoutProps) {
  const { kitData, liveMeta, activeVertical, activeVerticalInfo } = props;
  const { creator, audience, contact, meta } = kitData;
  const extra = kitData.templateData?.clean ?? cleanDefaults;
  const [first, last] = splitName(creator.fullName);
  const pillars = creator.pillarsList.filter(hasText);
  const locations = creator.locations.filter(hasText);
  const kpis = kitData.headlineMetrics.filter((m) => hasText(m.value)).slice(0, 6);
  const ages = [...audience.ageBrackets].filter((a) => hasText(a.range) && a.percentage > 0).sort((a, b) => b.percentage - a.percentage).slice(0, 3);
  const countries = audience.topCountries.filter((c) => hasText(c.country) && c.percentage > 0).slice(0, 3);
  const brands = filterByVertical(kitData.brandPartners, activeVertical).filter((b) => hasText(b.name)).slice(0, 8);
  const work = filterByVertical(kitData.caseStudies, activeVertical).filter((c) => hasText(c.brandName) || hasText(c.campaignTitle)).slice(0, 3);
  const from = ratesFrom(props);
  const showRatesNote = !props.rateVisibility.isLoading;
  const liveUrl = safeHref(liveMeta.liveUrl, '');
  const female = audience.genderSplit.female;
  const viewing = activeVerticalInfo && activeVerticalInfo.id !== 'all' ? activeVerticalInfo : undefined;

  return (
    <div className="cl-ov print-fill">
      <div className="cl-ov__hero">
        <Reveal as="div" variant="blur-in" className="cl-ov__portrait">
          <Arch src={creator.heroPortraitUrl} alt={creator.heroPortraitAlt} eager width={800} height={1000} />
          <Sun className="cl-ov__sun" />
          {locations.length > 0 ? (
            <p className="cl-ov__places">
              <span className="cl-label">{cx.overview.portraitLocations}</span> {locations.join(' · ')}
            </p>
          ) : null}
        </Reveal>

        <Reveal as="div" variant="blur-in" stagger={90} className="cl-ov__intro">
          <div className="cl-ov__meta">
            <Tag>
              {[copy.utilityLabel, meta.editionLabel].filter(hasText).join(' · ')}
            </Tag>
            {hasText(extra.availability) ? (
              <span className="cl-ov__avail">
                <span className="cl-dot" aria-hidden="true" />
                {extra.availability}
              </span>
            ) : null}
          </div>
          <h1 className="cl-ov__name">
            <span>{first}</span>
            {last ? <em>{last}</em> : null}
          </h1>
          {hasText(creator.tagline) ? <p className="cl-ov__tagline">{creator.tagline}</p> : null}
          {viewing ? (
            <p className="cl-ov__viewing">
              <strong>{viewing.label}.</strong> {viewing.description}
            </p>
          ) : null}
          {hasText(creator.editorialBio) ? <p className="cl-ov__bio">{creator.editorialBio}</p> : null}
          {pillars.length > 0 ? (
            <div className="cl-ov__pillars">
              <h2 className="cl-label">{copy.hero.pillarsHeading}</h2>
              <ol>
                {pillars.map((p, i) => {
                  const { lead, rest } = splitPillar(p);
                  return (
                    <li key={i}>
                      <span className="cl-ov__pnum" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <span>
                        {lead ? <strong>{lead}</strong> : null}
                        {lead ? ' ' : ''}
                        {rest}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : null}
        </Reveal>
      </div>

      {kpis.length > 0 ? (
        <section className="cl-kpis avoid-break" aria-labelledby="cl-kpis-h">
          <h2 id="cl-kpis-h" className="cl-label cl-kpis__h">
            {cx.overview.kpiHeading}
            {hasText(meta.lastUpdated) ? <span> · {copy.hero.updatedPrefix} {meta.lastUpdated}</span> : null}
          </h2>
          <Reveal as="ul" variant="blur-in" stagger={70} className={`cl-kpis__grid cl-kpis__grid--${kpis.length}`}>
            {kpis.map((m) => (
              <li key={m.id || m.label} className="cl-kpi">
                <span className="cl-kpi__label">{m.label}</span>
                <span className="cl-kpi__value">
                  <CountUp value={m.value} duration={1600} />
                </span>
                {hasText(m.sublabel) ? <span className="cl-kpi__sub">{m.sublabel}</span> : null}
                {hasText(m.benchmarkNote) ? <span className="cl-kpi__note">{m.benchmarkNote}</span> : null}
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}

      <div className="cl-ov__row">
        {female > 0 || ages.length > 0 || countries.length > 0 ? (
          <Reveal as="section" variant="blur-in" className="cl-ov__col cl-ov__aud" aria-labelledby="cl-aud-h">
            <h2 id="cl-aud-h" className="cl-label">{cx.overview.audienceHeading}</h2>
            {female > 0 ? (
              <p className="cl-ov__women">
                <span className="cl-num">{female}%</span> {cx.overview.women}
              </p>
            ) : null}
            {ages.length > 0 ? (
              <ul className="cl-minibars" aria-label={copy.audience.ageHeading}>
                {ages.map((a) => (
                  <li key={a.range}>
                    <span className="cl-minibars__l">{a.range}</span>
                    <span className="cl-minibars__track" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, a.percentage * 2)}%` }} />
                    </span>
                    <span className="cl-minibars__v">{a.percentage}%</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {countries.length > 0 ? (
              <p className="cl-ov__countries">
                {countries.map((c, i) => (
                  <span key={c.code || c.country}>
                    {i > 0 ? <span aria-hidden="true"> · </span> : null}
                    {c.country} <b>{c.percentage}%</b>
                  </span>
                ))}
              </p>
            ) : null}
          </Reveal>
        ) : null}

        {brands.length > 0 ? (
          <Reveal as="section" variant="blur-in" delay={80} className="cl-ov__col cl-ov__brands" aria-labelledby="cl-brands-h">
            <h2 id="cl-brands-h" className="cl-label">{cx.overview.brandsHeading}</h2>
            <ul>
              {brands.map((b) => (
                <li key={b.name}>
                  <Sprig />
                  {b.name}
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}

        {work.length > 0 ? (
          <Reveal as="section" variant="blur-in" delay={160} className="cl-ov__col cl-ov__work" aria-labelledby="cl-work-h">
            <h2 id="cl-work-h" className="cl-label">{cx.overview.featuredHeading}</h2>
            <ul>
              {work.map((c) => {
                const m = filledItems(c.metrics)[0];
                return (
                  <li key={c.id}>
                    <Arch src={c.heroImage} alt={c.imageAlt} shape="pebble" width={120} height={120} className="cl-ov__thumb" />
                    <span className="cl-ov__wtext">
                      <span className="cl-ov__wbrand">{c.brandName}</span>
                      <span className="cl-ov__wtitle">{c.campaignTitle}</span>
                      {m ? (
                        <span className="cl-ov__wmetric">
                          <b>{m.value}</b> {m.label.toLowerCase()}
                        </span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ) : null}
      </div>

      <Reveal as="section" variant="blur-in" className="cl-ov__contact avoid-break print-push" aria-labelledby="cl-contact-h">
        <div className="cl-ov__cmain">
          <h2 id="cl-contact-h" className="cl-ov__ctitle">{cx.overview.contactHeading}</h2>
          <Wave className="cl-ov__cwave" />
          {hasText(contact.bookingEmail) ? (
            <a className="cl-ov__email" href={`mailto:${contact.bookingEmail}`}>
              {contact.bookingEmail}
            </a>
          ) : null}
          <dl className="cl-ov__cdl">
            {hasText(contact.managerName) ? (
              <div>
                <dt>{contact.representationLabel || cx.overview.manager}</dt>
                <dd>{contact.managerName}</dd>
              </div>
            ) : null}
            {hasText(contact.phoneDisplay) ? (
              <div>
                <dt>{cx.overview.phone}</dt>
                <dd>{contact.phoneDisplay}</dd>
              </div>
            ) : null}
            {hasText(contact.pressEmail) && contact.pressEmail !== contact.bookingEmail ? (
              <div>
                <dt>{cx.overview.press}</dt>
                <dd>{contact.pressEmail}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        {showRatesNote ? (
          <p className="cl-ov__from">
            <span className="cl-label">{from ? cx.overview.ratesFrom : copy.rates.title}</span>
            <span className="cl-ov__fromv">{from || cx.overview.ratesOnRequest}</span>
          </p>
        ) : null}
        {liveUrl ? (
          <div className="cl-ov__qr">
            <span className="cl-ov__qrbox">
              <QRCodeSVG value={liveUrl} size={92} fgColor="#2B2A24" bgColor="#FFFFFF" level="M" marginSize={0} title={copy.footer.qrTitle} />
            </span>
            <span className="cl-ov__qrhint">{copy.footer.qrHint}</span>
          </div>
        ) : null}
      </Reveal>
    </div>
  );
}
