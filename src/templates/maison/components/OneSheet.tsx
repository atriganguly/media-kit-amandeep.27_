// Page 1: the complete one-sheet, laid out as a bento dashboard on the wine page.
import { Donut } from '../../../ui';
import { InstagramGlyph } from '../../../embed';
import { Marquee, Reveal, imageLoading } from '../../../motion';
import { filledItems, hasText, type PageInfo } from '../../../pages';
import type { BrandPartner, CaseStudy, MediaKitData, RatePackage } from '../../../types/mediaKit';
import { clampPercent } from '../../../utils/percent';
import { maisonText as t } from '../copy';
import { BigNum, displayUrl, igHref, ScriptWord, splitName, Tile, TileTitle, TikTokGlyph, tiktokHref } from './Bits';
import { ContactLines, QrBlock } from './Contact';

interface OneSheetProps {
  kitData: MediaKitData;
  liveMeta: MediaKitData['meta'];
  siteUrl: string;
  pages: PageInfo[];
  cases: CaseStudy[];
  brands: BrandPartner[];
  packages: RatePackage[];
  ratesVisible: boolean;
  ratesLoading: boolean;
}

export function OneSheet({ kitData, liveMeta, siteUrl, pages, cases, brands, packages, ratesVisible, ratesLoading }: OneSheetProps) {
  const { creator, audience, pricing } = kitData;
  const [first, rest] = splitName(creator.fullName);
  const kpis = filledItems(kitData.headlineMetrics, ['value']).slice(0, 6);
  const pillars = creator.pillarsList.filter(hasText).slice(0, 5);
  const ages = audience.ageBrackets.filter((a) => hasText(a.range)).slice(0, 5);
  const countries = audience.topCountries.filter((c) => hasText(c.country) || hasText(c.code)).slice(0, 4);
  const featured = cases.filter((c) => hasText(c.heroImage)).slice(0, 3);
  const brandNames = brands.map((b) => b.name).filter(hasText);
  const locations = creator.locations.filter(hasText);
  const liveUrl = hasText(liveMeta.liveUrl) ? liveMeta.liveUrl : siteUrl;
  const ageMax = Math.max(1, ...ages.map((a) => a.percentage));
  const cheapest = packages.length ? Math.min(...packages.map((p) => p.startingPriceUsd)) : 0;
  const hasAudience = audience.genderSplit.female > 0 || ages.length > 0;
  const showRates = !ratesLoading && (!ratesVisible || packages.length > 0);

  return (
    <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento mz-bento--one">
      {/* HERO */}
      <section className="mz-tile mz-tile--paper mz-hero mz-s-12" aria-labelledby="mz-name">
        <div className="mz-hero__bar">
          <p className="mz-hero__brand">{hasText(creator.handle) ? creator.handle : creator.fullName}</p>
          {pages.length > 1 ? (
            <nav className="mz-hero__nav" aria-label={t.hero.navLabel}>
              {pages.slice(1, 5).map((p) => (
                <a key={p.id} href={`#${p.id}`}>
                  {p.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
        <div className="mz-hero__body">
          <div className="mz-hero__type">
            {hasText(liveMeta.editionLabel) ? <p className="mz-hero__kicker">{liveMeta.editionLabel}</p> : null}
            <h1 id="mz-name" className="mz-hero__name">
              <span className="mz-hero__line">{first}</span>
              {rest ? <span className="mz-hero__line mz-hero__line--2">{rest}</span> : null}
            </h1>
            <ScriptWord className="mz-hero__script">{t.hero.script}</ScriptWord>
            {hasText(creator.tagline) ? <p className="mz-hero__tagline">{creator.tagline}</p> : null}
          </div>
          {hasText(creator.heroPortraitUrl) ? (
            <figure className="mz-hero__figure">
              <span className="mz-hero__block" aria-hidden="true" />
              <img
                className="mz-hero__img"
                src={creator.heroPortraitUrl}
                alt={creator.heroPortraitAlt}
                width={600}
                height={760}
                fetchPriority="high"
                decoding="async"
              />
              {locations.length ? (
                <figcaption className="mz-hero__badge">
                  <span className="mz-hero__badge-k">{t.hero.portraitBadge}</span>
                  {locations.join(' / ')}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
        <div className="mz-hero__foot">
          <ul className="mz-social" aria-label={t.hero.socialLabel}>
            {hasText(creator.handle) ? (
              <li>
                <a href={igHref(creator.handle, creator.instagramUrl)} className="mz-social__link">
                  <InstagramGlyph className="mz-social__icon" />
                  <span className="sr-only">{t.hero.instagram} </span>
                  {creator.handle}
                </a>
              </li>
            ) : null}
            {hasText(creator.tiktokHandle) ? (
              <li>
                <a href={tiktokHref(creator.tiktokHandle ?? '')} className="mz-social__link">
                  <TikTokGlyph className="mz-social__icon" />
                  <span className="sr-only">{t.hero.tiktok} </span>
                  {creator.tiktokHandle}
                </a>
              </li>
            ) : null}
          </ul>
          {hasText(liveUrl) ? <p className="mz-hero__url">{displayUrl(liveUrl)}</p> : null}
        </div>
      </section>

      {/* KPI ROW */}
      {kpis.length ? (
        <Tile tone="deep" className="mz-kpis mz-s-12" as="section" labelledBy="mz-kpi-t">
          <h2 id="mz-kpi-t" className="sr-only">
            {t.kpi.title}
          </h2>
          <ul className="mz-kpis__grid">
            {kpis.map((m, i) => (
              <li key={m.id || i} className={i === 0 ? 'mz-kpi mz-kpi--lead' : 'mz-kpi'}>
                <span className="mz-kpi__label">{m.label}</span>
                <BigNum value={m.value} className="mz-kpi__value" />
                {hasText(m.sublabel) ? <span className="mz-kpi__note">{m.sublabel}</span> : null}
              </li>
            ))}
          </ul>
        </Tile>
      ) : null}

      {/* AUDIENCE SNAPSHOT */}
      {hasAudience ? (
        <Tile className="mz-snap mz-s-5" as="section" labelledBy="mz-snap-t">
          <TileTitle as="h2" id="mz-snap-t" script={t.snapshot.script}>
            {t.snapshot.title}
          </TileTitle>
          <div className="mz-snap__body">
            {audience.genderSplit.female > 0 ? (
              <Donut
                className="mz-donut"
                label={`${audience.genderSplit.female}% ${t.snapshot.women}`}
                legend={false}
                thickness={6}
                segments={[
                  { label: t.audience.female, value: audience.genderSplit.female },
                  { label: t.audience.male, value: audience.genderSplit.male },
                  { label: t.audience.other, value: audience.genderSplit.other },
                ]}
                center={
                  <span className="mz-donut__c">
                    <span className="mz-num">{audience.genderSplit.female}%</span>
                    <span className="mz-donut__k">{t.snapshot.women}</span>
                  </span>
                }
              />
            ) : null}
            {ages.length ? (
              <Reveal as="div" variant="fade" className="mz-cols" aria-label={t.snapshot.age}>
                <p className="mz-mini">{t.snapshot.age}</p>
                <ul className="mz-cols__list">
                  {ages.map((a) => (
                    <li key={a.range} className="mz-col">
                      <span className="mz-col__pct">{a.percentage}%</span>
                      <span className="mz-col__track">
                        <span className="mz-col__bar" style={{ height: `${(clampPercent(a.percentage) / ageMax) * 100}%` }} />
                      </span>
                      <span className="mz-col__k">{a.range}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </Tile>
      ) : null}

      {countries.length ? (
        <Tile tone="blush" className="mz-markets mz-s-3" as="section" labelledBy="mz-mk-t">
          <TileTitle as="h2" id="mz-mk-t">
            {t.snapshot.markets}
          </TileTitle>
          <MarketBars countries={countries} />
        </Tile>
      ) : null}

      {pillars.length ? (
        <Tile className="mz-pillars mz-s-4" as="section" labelledBy="mz-pl-t">
          <TileTitle as="h2" id="mz-pl-t">
            {t.pillars.title}
          </TileTitle>
          <ol className="mz-pillars__list">
            {pillars.map((p, i) => (
              <li key={p}>
                <span className="mz-pillars__n" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </Tile>
      ) : null}

      {/* FEATURED CAMPAIGNS */}
      {featured.length ? (
        <Tile tone="deep" className={`mz-feat mz-s-${showRates ? 8 : 12}`} as="section" labelledBy="mz-ft-t">
          <TileTitle as="h2" id="mz-ft-t" script={t.featured.script}>
            {t.featured.title}
          </TileTitle>
          <ul className="mz-feat__list">
            {featured.map((c) => {
              const m = c.metrics.find((x) => hasText(x.value));
              return (
                <li key={c.id} className="mz-feat__item">
                  <img src={c.heroImage} alt={c.imageAlt} loading={imageLoading()} width={300} height={360} className="mz-feat__img" />
                  <div className="mz-feat__cap">
                    <span className="mz-feat__brand">{c.brandName}</span>
                    {m ? (
                      <span className="mz-feat__metric">
                        <span className="mz-num">{m.value}</span> {m.label}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </Tile>
      ) : null}

      {showRates ? (
        <Tile tone="paper" className={`mz-from mz-s-${featured.length ? 4 : 12}`} as="section" labelledBy="mz-fr-t">
          <TileTitle as="h2" id="mz-fr-t">
            {ratesVisible ? t.ratesFrom.title : t.ratesFrom.privateTitle}
          </TileTitle>
          {ratesVisible ? (
            <>
              <p className="mz-from__lead">
                <span className="mz-from__k">{t.ratesFrom.from}</span>
                <span className="mz-num">
                  {pricing.currencySymbol}
                  {cheapest.toLocaleString('en-US')}
                </span>
              </p>
              <ul className="mz-from__list">
                {packages.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <span>{p.name}</span>
                    <span className="mz-from__price">
                      {pricing.currencySymbol}
                      {p.startingPriceUsd.toLocaleString('en-US')}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="mz-from__private">{pricing.privateInquiryMessage}</p>
              {hasText(kitData.contact.bookingEmail) ? (
                <a className="mz-btn no-print" href={`mailto:${kitData.contact.bookingEmail}`}>
                  {t.ratesFrom.cta}
                </a>
              ) : null}
            </>
          )}
        </Tile>
      ) : null}

      {/* BRANDS STRIP */}
      {brandNames.length ? (
        <Tile tone="wine" className="mz-brands mz-s-12" as="section" labelledBy="mz-br-t">
          <h2 id="mz-br-t" className="mz-brands__t">
            {t.brands.title}
          </h2>
          <Marquee duration={36} gap="2.25rem" pausable pauseLabel={t.brands.pause} playLabel={t.brands.play} label={t.brands.title} className="mz-brands__mq">
            {brandNames.map((n) => (
              <span key={n} className="mz-brands__name">
                {n}
              </span>
            ))}
          </Marquee>
        </Tile>
      ) : null}

      {/* CONTACT + QR */}
      <Tile tone="paper" className="mz-cta mz-s-8 mz-cta--one" as="section" labelledBy="mz-ct-t">
        <TileTitle as="h2" id="mz-ct-t" script={t.contact.script}>
          {t.contact.title}
        </TileTitle>
        <ContactLines kitData={kitData} liveMeta={liveMeta} />
      </Tile>
      <Tile tone="blush" className="mz-qrt mz-s-4 mz-qrt--one">
        <QrBlock url={liveUrl} handle={creator.handle} />
      </Tile>
    </Reveal>
  );
}

export function MarketBars({ countries }: { countries: MediaKitData['audience']['topCountries'] }) {
  const max = Math.max(1, ...countries.map((c) => c.percentage));
  return (
    <Reveal as="ul" variant="fade" className="mz-bars">
      {countries.map((c) => (
        <li key={`${c.code}-${c.country}`} className="mz-bar">
          <span className="mz-bar__code">{hasText(c.code) ? c.code : c.country}</span>
          <span className="mz-bar__name">{c.country}</span>
          <span className="mz-bar__pct">{c.percentage}%</span>
          <span className="mz-bar__track" aria-hidden="true">
            <span className="mz-bar__fill" style={{ width: `${(clampPercent(c.percentage) / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </Reveal>
  );
}
