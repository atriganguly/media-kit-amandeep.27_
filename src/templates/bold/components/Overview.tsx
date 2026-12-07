// Page 1: the one-sheet. A night-mode bento: giant name, portrait, lime hero number, a
// departures-style board of key numbers, audience snapshot, pillars, packages, top campaigns,
// a brand ticker and the booking tile. Every tile hides itself when its data is blank.
import { Marquee, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { ReactNode } from 'react';
import type { BrandPartner, CaseStudy, RatePackage } from '../../../types/mediaKit';
import type { LayoutProps } from '../../layout';
import { boldExtra } from '../copy';
import type { BoldData } from '../schema';
import { BxQr, Label, money, Num, Sticker } from './parts';

const c = boldExtra;

interface OverviewProps {
  props: LayoutProps;
  extra: BoldData;
  cases: CaseStudy[];
  partners: BrandPartner[];
  packages: RatePackage[];
  /** Demo ribbon; lives inside the bento so page 1 never jumps to a second sheet. */
  ribbon?: ReactNode;
}

export function Overview({ props, extra, cases, partners, packages, ribbon }: OverviewProps) {
  const { kitData, liveMeta, rateVisibility } = props;
  const { creator, audience, contact, pricing } = kitData;
  const metrics = filledItems(kitData.headlineMetrics, ['value']);
  const [lead, ...rest] = metrics;
  const board = rest.slice(0, 5);
  const words = creator.fullName.trim().split(/\s+/).filter(Boolean);
  const locations = creator.locations.filter(hasText);
  const pillars = creator.pillarsList.filter(hasText);
  const hasPortrait = hasText(creator.heroPortraitUrl);
  const countries = audience.topCountries.filter((x) => hasText(x.country) || hasText(x.code)).slice(0, 3);
  const topAge = [...audience.ageBrackets].filter((a) => a.percentage > 0).sort((a, b) => b.percentage - a.percentage)[0];
  const g = audience.genderSplit;
  const gTotal = g.female + g.male + g.other;
  const showAudience = gTotal > 0 || countries.length > 0 || Boolean(topAge);
  const minPrice = packages.length ? Math.min(...packages.map((p) => p.startingPriceUsd)) : 0;
  const top = cases.slice(0, 3);
  const brandNames = partners.map((p) => p.name).filter(hasText);

  return (
    <div className="bx-bento">
      {ribbon ? <div className="bx-ribbon">{ribbon}</div> : null}
      <Reveal className={`bx-tile bx-tile--name${hasPortrait ? '' : ' bx-tile--wide'}`} variant="fade-up">
        <div className="bx-stickers">
          {hasText(creator.handle) ? (
            <Sticker tone="line" tilt={-2}>
              {creator.handle}
            </Sticker>
          ) : null}
          {hasText(extra.heroKicker) ? (
            <Sticker tone="lime" tilt={2}>
              {extra.heroKicker}
            </Sticker>
          ) : null}
        </div>
        <h1 className="bx-name">
          {words.map((w, i) => (
            <span key={i} className="bx-name__line">
              {w}
            </span>
          ))}
        </h1>
        {hasText(creator.tagline) ? <p className="bx-tagline">{creator.tagline}</p> : null}
        {locations.length ? (
          <p className="bx-route">
            <span className="bx-route__label">{c.hero.basedIn}</span>
            {locations.map((l, i) => (
              <span key={i} className="bx-route__stop">
                {i > 0 ? (
                  <span className="bx-route__arrow" aria-hidden="true">
                    →
                  </span>
                ) : null}
                {l}
              </span>
            ))}
          </p>
        ) : null}
      </Reveal>

      {hasPortrait ? (
        <Reveal as="figure" className="bx-tile bx-tile--portrait" variant="scale-in" delay={80}>
          <img
            src={creator.heroPortraitUrl}
            alt={creator.heroPortraitAlt || creator.fullName}
            width={800}
            height={1000}
            fetchPriority="high"
            decoding="async"
          />
          {hasText(extra.bannerText) ? (
            <Sticker tone="pink" tilt={5} className="bx-portrait__sticker">
              {extra.bannerText}
            </Sticker>
          ) : null}
          {hasText(creator.tiktokHandle) || hasText(creator.handle) ? (
            <figcaption className="bx-portrait__cap">
              <span className="bx-dot" aria-hidden="true" />
              {c.hero.rec}
            </figcaption>
          ) : null}
        </Reveal>
      ) : null}

      {lead ? (
        <Reveal className="bx-tile bx-tile--lead" variant="scale-in" delay={120}>
          <Label>{lead.label}</Label>
          <Num value={lead.value} className="bx-num--hero" />
          <div className="bx-lead__foot">
            {hasText(lead.sublabel) ? <p className="bx-lead__sub">{lead.sublabel}</p> : null}
            {hasText(lead.benchmarkNote) ? (
              <Sticker tone="ink" tilt={-2}>
                {lead.benchmarkNote}
              </Sticker>
            ) : null}
          </div>
        </Reveal>
      ) : null}

      {board.length ? (
        <Reveal className="bx-tile bx-tile--board" variant="fade-up" delay={160}>
          <Label>{c.overview.kpis}</Label>
          <ul className="bx-board">
            {board.map((m) => (
              <li key={m.id} className="bx-board__row">
                <Num value={m.value} className="bx-num--board" />
                <span className="bx-board__text">
                  <span className="bx-board__label">{m.label}</span>
                  {hasText(m.sublabel) ? <span className="bx-board__sub">{m.sublabel}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      {showAudience ? (
        <Reveal className="bx-tile bx-tile--aud" variant="fade-up">
          <Label>{c.overview.audience}</Label>
          <div className="bx-aud">
            {gTotal > 0 ? (
              <div className="bx-aud__women">
                <Num value={`${Math.round((g.female / gTotal) * 100)}%`} className="bx-num--xl" />
                <span className="bx-aud__cap">{c.overview.women}</span>
              </div>
            ) : null}
            {topAge ? (
              <div className="bx-aud__women">
                <Num value={`${topAge.percentage}%`} className="bx-num--xl bx-num--pink" />
                <span className="bx-aud__cap">
                  {c.overview.topAge} {topAge.range}
                </span>
              </div>
            ) : null}
          </div>
          {gTotal > 0 ? (
            <div className="bx-split" aria-hidden="true">
              <span style={{ flexGrow: g.female }} className="bx-split__f" />
              <span style={{ flexGrow: g.male }} className="bx-split__m" />
              <span style={{ flexGrow: g.other }} className="bx-split__o" />
            </div>
          ) : null}
          {countries.length ? (
            <ul className="bx-codes">
              {countries.map((x, i) => (
                <li key={i}>
                  <span className="bx-codes__code">{hasText(x.code) ? x.code : x.country}</span>
                  <span className="bx-codes__pct">{x.percentage}%</span>
                  <span className="sr-only">{x.country}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
      ) : null}

      {pillars.length ? (
        <Reveal className="bx-tile bx-tile--pillars" variant="fade-up" delay={60}>
          <Label>{c.overview.pillars}</Label>
          <ul className="bx-pillars">
            {pillars.map((p, i) => (
              <li key={i}>
                <Sticker tone={i % 3 === 0 ? 'lime' : i % 3 === 1 ? 'line' : 'pink'} tilt={i % 2 ? 2 : -2}>
                  {p}
                </Sticker>
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      {!rateVisibility.isLoading ? (
        <Reveal className="bx-tile bx-tile--rates" variant="fade-up" delay={120}>
          {rateVisibility.isVisible && packages.length ? (
            <>
              <Label>{c.overview.ratesFrom}</Label>
              <Num value={money(pricing.currencySymbol, minPrice)} className="bx-num--xl" />
              <ul className="bx-mini-rates">
                {packages.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <span>{p.name}</span>
                    <span className="bx-mini-rates__price">{money(pricing.currencySymbol, p.startingPriceUsd)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <Label>{c.overview.ratesPrivate}</Label>
              {hasText(pricing.privateInquiryMessage) ? <p className="bx-body-sm">{pricing.privateInquiryMessage}</p> : null}
            </>
          )}
        </Reveal>
      ) : null}

      {top.length ? (
        <div className="bx-tile bx-tile--top">
          <Label>{c.overview.topReels}</Label>
          <Reveal as="ol" className="bx-top" variant="fade-up" stagger={70}>
            {top.map((cs) => {
              const m = cs.metrics.find((x) => hasText(x.value));
              return (
                <li key={cs.id} className="bx-top__card">
                  <div className="bx-top__frame">
                    {hasText(cs.heroImage) ? <img src={cs.heroImage} alt={cs.imageAlt} loading="eager" decoding="async" /> : null}
                    {hasText(cs.brandName) ? (
                      <Sticker tone="lime" tilt={-3} className="bx-top__brand">
                        {cs.brandName}
                      </Sticker>
                    ) : null}
                    {m ? (
                      <p className="bx-top__metric">
                        <Num value={m.value} className="bx-num--card" />
                        <span>{m.label}</span>
                      </p>
                    ) : null}
                  </div>
                  {hasText(cs.campaignTitle) ? <p className="bx-top__title">{cs.campaignTitle}</p> : null}
                </li>
              );
            })}
          </Reveal>
        </div>
      ) : null}

      {brandNames.length ? (
        <div className="bx-tile bx-tile--brands">
          <Label className="bx-brands__label">{c.overview.brands}</Label>
          <Marquee duration={26} gap="2.25rem" pausable pauseLabel={c.marquee.pause} playLabel={c.marquee.play} label={c.overview.brands}>
            {brandNames.map((n, i) => (
              <span key={i} className="bx-brand">
                {n}
                <span className="bx-brand__star" aria-hidden="true">
                  ✱
                </span>
              </span>
            ))}
          </Marquee>
        </div>
      ) : null}

      <Reveal className="bx-tile bx-tile--contact" variant="scale-in">
        <div className="bx-contact__main">
          <h2 className="bx-contact__title">{c.overview.contact}</h2>
          <ul className="bx-contact__list">
            {hasText(contact.bookingEmail) ? (
              <li>
                <span className="bx-contact__k">{c.book.email}</span>
                <a href={`mailto:${contact.bookingEmail}`}>{contact.bookingEmail}</a>
              </li>
            ) : null}
            {hasText(contact.managerName) ? (
              <li>
                <span className="bx-contact__k">{hasText(contact.representationLabel) ? contact.representationLabel : c.book.manager}</span>
                <span>{contact.managerName}</span>
              </li>
            ) : null}
            {hasText(contact.phoneDisplay) ? (
              <li>
                <span className="bx-contact__k">{c.book.phone}</span>
                <span>{contact.phoneDisplay}</span>
              </li>
            ) : null}
          </ul>
        </div>
        {hasText(liveMeta.liveUrl) ? (
          <div className="bx-contact__qr">
            <BxQr url={liveMeta.liveUrl} size={88} title={c.overview.scan} />
            <span>{c.overview.scan}</span>
          </div>
        ) : null}
      </Reveal>
    </div>
  );
}
