// Page 1: the cover. A complete one-sheet media kit composed like a magazine cover.
import type { CSSProperties } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { imageLoading, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { BrandPartner, CaseStudy, MediaKitData } from '../../../types/mediaKit';
import { editorialCopy as c } from '../copy';
import { editorialMeta } from '../meta';
import { Figure } from './parts';

/** Splits a pillar like "Skin: overnight rituals" into a kicker and a line. */
export function splitPillar(text: string): [string, string] {
  const m = text.match(/^\s*([^:–—]{2,24})\s*[:–—]\s*(.+)$/);
  return m ? [m[1].trim(), m[2].trim()] : ['', text.trim()];
}

function lowestPrice(data: MediaKitData): string {
  const prices = data.pricing.packages.map((p) => p.startingPriceUsd).filter((n) => Number.isFinite(n) && n > 0);
  if (prices.length === 0) return '';
  return `${data.pricing.currencySymbol}${Math.min(...prices).toLocaleString('en-GB')}`;
}

export function Cover({
  data,
  liveUrl,
  cases,
  partners,
  ratesVisible,
}: {
  data: MediaKitData;
  liveUrl: string;
  cases: CaseStudy[];
  partners: BrandPartner[];
  ratesVisible: boolean;
}) {
  const { creator, meta, audience, contact } = data;
  const words = creator.fullName.trim().split(/\s+/);
  const first = words[0] ?? '';
  const rest = words.slice(1).join(' ');
  const pillars = creator.pillarsList.filter(hasText).slice(0, 4);
  const metrics = filledItems(data.headlineMetrics, ['value']).slice(0, 5);
  const ages = [...audience.ageBrackets].filter((a) => a.percentage > 0).sort((a, b) => b.percentage - a.percentage);
  const topAges = ages.slice(0, 2).sort((a, b) => a.range.localeCompare(b.range));
  const topAgeSum = topAges.reduce((s, a) => s + a.percentage, 0);
  const countries = audience.topCountries.filter((x) => hasText(x.country) && x.percentage > 0).slice(0, 4);
  const features = cases.filter((cs) => hasText(cs.brandName) || hasText(cs.campaignTitle)).slice(0, 3);
  const names = partners.map((p) => p.name).filter(hasText);
  const from = lowestPrice(data);
  const locations = creator.locations.filter(hasText);
  const longest = Math.max(4, ...words.map((w) => w.length));
  const hasReadership = audience.genderSplit.female > 0 || topAges.length > 0 || countries.length > 0;

  return (
    <div className="ed-cover">
      <div className="ed-cover__masthead">
        <span>{meta.editionLabel}</span>
        <span className="ed-cover__kicker">{c.cover.kicker}</span>
        <span>{creator.handle}</span>
      </div>

      <h1
        className="ed-cover__name"
        style={{ '--ed-name-len': Math.max(creator.fullName.trim().length, 8), '--ed-name-word': longest } as CSSProperties}
      >
        <span className="ed-cover__first">{first}</span>
        {hasText(rest) ? (
          <>
            {' '}
            <span className="ed-cover__last">{rest}</span>
          </>
        ) : null}
      </h1>

      <div className="ed-cover__grid">
        <div className="ed-cover__text">
          {hasText(creator.tagline) ? (
            <Reveal as="p" variant="blur-in" delay={250} className="ed-cover__dek">
              {creator.tagline}
            </Reveal>
          ) : null}
          {pillars.length > 0 ? (
            <div className="ed-cover__lines">
              <p className="ed-caps ed-cover__label">{c.cover.inThisIssue}</p>
              <Reveal as="ol" variant="fade-up" stagger={90} delay={350} className="ed-coverlines">
                {pillars.map((p, i) => {
                  const [kicker, line] = splitPillar(p);
                  return (
                    <li key={i} className="ed-coverline">
                      <span className="ed-coverline__num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="ed-coverline__text">
                        {hasText(kicker) ? <strong>{kicker}</strong> : null}
                        {line}
                      </span>
                    </li>
                  );
                })}
              </Reveal>
            </div>
          ) : null}
          {hasText(creator.editorialBio) ? <p className="ed-cover__bio ed-dropcap">{creator.editorialBio}</p> : null}
        </div>

        {hasText(creator.heroPortraitUrl) ? (
          <figure className="ed-cover__portrait">
            <Reveal variant="fade" duration={1400} className="ed-curtain">
              <img
                src={creator.heroPortraitUrl}
                alt={creator.heroPortraitAlt}
                width={800}
                height={1000}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </Reveal>
            {locations.length > 0 ? (
              <figcaption className="ed-cover__caption">
                <span>{c.hero.portraitCaption}</span>
                {locations.join(' · ')}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>

      {metrics.length > 0 ? (
        <div className="ed-cover__figures">
          <h2 className="sr-only">{c.cover.keyFigures}</h2>
          <Reveal as="ul" variant="fade-up" stagger={80} className={`ed-figures ed-figures--${metrics.length}`}>
            {metrics.map((m) => (
              <Figure key={m.id} as="li" value={m.value} label={m.label} note={m.sublabel} />
            ))}
          </Reveal>
        </div>
      ) : null}

      {hasReadership || names.length > 0 ? (
        <div className="ed-cover__row">
          {hasReadership ? (
            <div className="ed-cover__readership">
              <h2 className="ed-caps ed-cover__label">{c.cover.readership}</h2>
              <p className="ed-cover__readline">
                {audience.genderSplit.female > 0 ? (
                  <span>
                    <b className="ed-num">{audience.genderSplit.female}%</b> {c.cover.women}
                  </span>
                ) : null}
                {topAges.length > 0 ? (
                  <span>
                    <b className="ed-num">{topAgeSum}%</b> {c.cover.aged}{' '}
                    {topAges.length === 2
                      ? `${topAges[0].range.split(/[–-]/)[0]}–${topAges[1].range.split(/[–-]/).pop()}`
                      : topAges[0].range}
                  </span>
                ) : null}
              </p>
              {countries.length > 0 ? (
                <ul className="ed-cover__markets" aria-label={c.cover.markets}>
                  {countries.map((x) => (
                    <li key={x.country}>
                      <span>{x.country}</span>
                      <b className="ed-num">{x.percentage}%</b>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {names.length > 0 ? (
            <div className="ed-cover__partners">
              <h2 className="ed-caps ed-cover__label">{c.cover.partners}</h2>
              <p className="ed-cover__names">
                {names.map((n, i) => (
                  <span key={`${i}-${n}`}>{n}</span>
                ))}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {features.length > 0 ? (
        <div className="ed-cover__features">
          <h2 className="ed-caps ed-cover__label">{c.cover.selectedWork}</h2>
          <Reveal as="ul" variant="fade-up" stagger={90} className="ed-cover__featlist">
            {features.map((cs) => {
              const top = cs.metrics.find((m) => hasText(m.value));
              return (
                <li key={cs.id} className="ed-feat">
                  {hasText(cs.heroImage) ? (
                    <div className="ed-feat__img">
                      <img src={cs.heroImage} alt={cs.imageAlt} loading={imageLoading()} decoding="async" width={300} height={225} />
                    </div>
                  ) : null}
                  <div className="ed-feat__text">
                    <p className="ed-caps ed-feat__brand">{cs.brandName}</p>
                    <p className="ed-feat__title">{cs.campaignTitle}</p>
                    {top ? (
                      <p className="ed-feat__stat">
                        <b className="ed-num">{top.value}</b> {top.label}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </Reveal>
        </div>
      ) : null}

      <div className="ed-cover__foot">
        <div className="ed-cover__rates">
          <p className="ed-caps ed-cover__label">{ratesVisible && from ? c.cover.ratesFrom : c.rates.privateEyebrow}</p>
          <p className="ed-cover__price">{ratesVisible && from ? from : c.cover.ratesPrivate}</p>
        </div>
        <div className="ed-cover__contact">
          <p className="ed-caps ed-cover__label">{c.cover.contact}</p>
          {hasText(contact.bookingEmail) ? (
            <p>
              <a href={`mailto:${contact.bookingEmail}`}>{contact.bookingEmail}</a>
            </p>
          ) : null}
          <p className="ed-cover__contactline">
            {[contact.managerName, contact.phoneDisplay].filter(hasText).join(' · ')}
          </p>
          {hasText(contact.representationLabel) ? <p className="ed-cover__contactline">{contact.representationLabel}</p> : null}
        </div>
        {hasText(liveUrl) ? (
          <div className="ed-cover__qr">
            <QRCodeSVG
              value={liveUrl}
              size={84}
              fgColor={editorialMeta.qr.fg}
              bgColor={editorialMeta.qr.bg}
              level="M"
              marginSize={2}
              role="img"
              aria-label={c.cover.scan}
            />
            <span className="ed-cover__qrhint">{c.cover.scan}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
