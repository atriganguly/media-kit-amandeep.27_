import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { ExpandedData, MediaKitData } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { estimateTotal, formatMultiplier, packagesForVertical } from '../../../utils/pricing';
import { safeHref } from '../../../utils/url';
import type { LayoutProps } from '../../layout';
import { PrintFooter } from '../../shared';
import { cleanCopy as copy, cleanExtra as cx } from '../copy';
import { cleanDefaults } from '../schema';
import { Head, Sprig, Sun, Wave } from './parts';

const money = (symbol: string, n: number) => `${symbol}${Math.round(n).toLocaleString('en-US')}`;

export function Rates(props: LayoutProps) {
  const { kitData, rateVisibility, activeVertical } = props;
  const { pricing, contact, creator } = kitData;
  const [copied, setCopied] = useState(false);
  const promise = filledItems((kitData.templateData?.clean ?? cleanDefaults).values);

  const promiseBlock =
    promise.length > 0 ? (
      <section className="cl-block cl-promise avoid-break" aria-labelledby="cl-prom-h">
        <h3 id="cl-prom-h" className="cl-subhead section-head">{cx.rates.promiseHeading}</h3>
        <Reveal as="ul" variant="blur-in" stagger={80}>
          {promise.map((v, i) => (
            <li key={i}>
              <Sprig />
              <span>
                {hasText(v.title) ? <b>{v.title}</b> : null} {v.text}
              </span>
            </li>
          ))}
        </Reveal>
      </section>
    ) : null;

  if (rateVisibility.isLoading) {
    return <div className="cl-page cl-rates" aria-busy="true"><div className="cl-skeleton no-print" /></div>;
  }

  if (!rateVisibility.isVisible) {
    return (
      <div className="cl-page cl-rates">
        <div className="cl-private avoid-break">
          <Head eyebrow={copy.rates.privateEyebrow} title={copy.rates.privateTitle} />
          {hasText(pricing.privateInquiryMessage) ? <p className="cl-private__text">{pricing.privateInquiryMessage}</p> : null}
          {hasText(contact.bookingEmail) ? (
            <a className="cl-btn cl-btn--big" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${cx.rates.briefTitle}: ${creator.fullName}`)}`}>
              {copy.rates.requestButton}
            </a>
          ) : null}
        </div>
        {promiseBlock}
      </div>
    );
  }

  const packages = packagesForVertical(pricing.packages, activeVertical).filter((p) => hasText(p.name));
  const sym = pricing.currencySymbol;
  const usage = pricing.usageRightsMultipliers.filter((u) => hasText(u.label));
  const excl = pricing.exclusivityMultipliers.filter((e) => hasText(e.label));
  const pkg = packages.find((p) => p.id === props.selectedPackageId) ?? packages[0];
  const u = usage.find((o) => o.id === props.selectedUsageId) ?? usage[0];
  const e = excl.find((o) => o.id === props.selectedExclusivityId) ?? excl[0];
  const total = pkg ? estimateTotal(pkg.startingPriceUsd, u?.multiplier ?? 1, e?.multiplier ?? 1) : 0;
  const brief = pkg
    ? [
        `${cx.rates.briefTitle}: ${creator.fullName}`,
        `${cx.rates.estimatorPackage}: ${pkg.name} (${money(sym, pkg.startingPriceUsd)})`,
        u ? `${cx.rates.usageHeading}: ${u.label} (${formatMultiplier(u.multiplier)})` : '',
        e ? `${cx.rates.exclusivityHeading}: ${e.label} (${formatMultiplier(e.multiplier)})` : '',
        `${cx.rates.estimate}: ${money(sym, total)}`,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <div className="cl-page cl-rates">
      <Head eyebrow={copy.rates.eyebrow} title={copy.rates.title} />
      {packages.length === 0 ? (
        <p className="cl-empty">
          {cx.rates.noPackages} {hasText(contact.bookingEmail) ? <a href={`mailto:${contact.bookingEmail}`}>{contact.bookingEmail}</a> : null}
        </p>
      ) : (
        <Reveal as="ul" variant="blur-in" stagger={90} className={`cl-pkgs cl-pkgs--${Math.min(packages.length, 3)}`}>
          {packages.map((p, i) => {
            const selected = pkg?.id === p.id;
            return (
              <li key={p.id} className={`cl-pkg avoid-break${i === 1 ? ' cl-pkg--feature' : ''}${selected ? ' is-selected' : ''}`}>
                <h3 className="cl-pkg__name">{p.name}</h3>
                <p className="cl-pkg__price">
                  <span>{cx.rates.from}</span>
                  <b className="cl-num">{money(sym, p.startingPriceUsd)}</b>
                </p>
                {p.turnaroundDays > 0 ? (
                  <p className="cl-pkg__turn">
                    {cx.rates.turnaround} {p.turnaroundDays} {cx.rates.days}
                  </p>
                ) : null}
                <ul className="cl-pkg__list">
                  {p.deliverables.filter(hasText).map((d, j) => (
                    <li key={j}>
                      <Sprig />
                      {d}
                    </li>
                  ))}
                </ul>
                {hasText(p.idealFor) ? (
                  <p className="cl-pkg__ideal">
                    <span className="cl-label">{cx.rates.idealFor}</span> {p.idealFor}
                  </p>
                ) : null}
                <button type="button" className="cl-btn cl-btn--ghost cl-pkg__pick no-print" aria-pressed={selected} onClick={() => props.onSelectPackage(p.id)}>
                  {selected ? cx.rates.chosen : cx.rates.choose}
                  <span className="cl-sr"> {p.name}</span>
                </button>
              </li>
            );
          })}
        </Reveal>
      )}

      {pkg && (usage.length > 0 || excl.length > 0) ? (
        <section className="cl-est cl-card no-print" aria-labelledby="cl-est-h">
          <h3 id="cl-est-h" className="cl-subhead">{cx.rates.estimatorHeading}</h3>
          <div className="cl-est__grid">
            {usage.length > 0 ? (
              <fieldset className="cl-est__set">
                <legend className="cl-label">{cx.rates.usageHeading}</legend>
                {usage.map((o) => (
                  <button key={o.id} type="button" className="cl-chip cl-chip--opt" aria-pressed={o.id === u?.id} onClick={() => props.onSelectUsage(o.id)}>
                    <span>{o.label}</span>
                    <small>{formatMultiplier(o.multiplier)}</small>
                  </button>
                ))}
              </fieldset>
            ) : null}
            {excl.length > 0 ? (
              <fieldset className="cl-est__set">
                <legend className="cl-label">{cx.rates.exclusivityHeading}</legend>
                {excl.map((o) => (
                  <button key={o.id} type="button" className="cl-chip cl-chip--opt" aria-pressed={o.id === e?.id} onClick={() => props.onSelectExclusivity(o.id)}>
                    <span>{o.label}</span>
                    <small>{formatMultiplier(o.multiplier)}</small>
                  </button>
                ))}
              </fieldset>
            ) : null}
            <div className="cl-est__total">
              <span className="cl-label">{cx.rates.estimate}</span>
              <b className="cl-num">{money(sym, total)}</b>
              <span className="cl-est__pkg">{pkg.name}</span>
              <div className="cl-est__actions">
                <button
                  type="button"
                  className="cl-btn"
                  onClick={async () => {
                    if (await copyText(brief)) {
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2200);
                    }
                  }}
                >
                  {copied ? cx.rates.copied : cx.rates.copyBrief}
                </button>
                {hasText(contact.bookingEmail) ? (
                  <a className="cl-btn cl-btn--ghost" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${cx.rates.briefTitle}: ${creator.fullName}`)}&body=${encodeURIComponent(brief)}`}>
                    {cx.rates.sendBrief}
                  </a>
                ) : null}
              </div>
              <span className="cl-sr" aria-live="polite">{copied ? cx.rates.copied : ''}</span>
            </div>
          </div>
        </section>
      ) : null}

      {usage.length > 0 || excl.length > 0 ? (
        <section className="cl-addons print-only avoid-break" aria-label={cx.rates.addOnsHeading}>
          <h3 className="cl-subhead">{cx.rates.addOnsHeading}</h3>
          <div className="cl-addons__grid">
            {[
              { h: cx.rates.usageHeading, rows: usage },
              { h: cx.rates.exclusivityHeading, rows: excl },
            ]
              .filter((t) => t.rows.length > 0)
              .map((t) => (
                <table key={t.h}>
                  <caption className="cl-label">{t.h}</caption>
                  <tbody>
                    {t.rows.map((r) => (
                      <tr key={r.id}>
                        <th scope="row">{r.label}</th>
                        <td>{r.description}</td>
                        <td className="cl-addons__x">{formatMultiplier(r.multiplier)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
          </div>
        </section>
      ) : null}
      {promiseBlock}
    </div>
  );
}

/* --------------------------------------------------------------- Together */
export function hasTogether(x: ExpandedData): boolean {
  return filledItems(x.process).length > 0 || filledItems(x.faqs).length > 0;
}

export function Closing({ data, liveUrl, siteUrl }: { data: MediaKitData; liveUrl: string; siteUrl: string }) {
  const { contact, creator, meta } = data;
  const url = safeHref(liveUrl, '');
  return (
    <>
      <Reveal as="section" variant="blur-in" className="cl-closing avoid-break" aria-labelledby="cl-close-h">
        <Sun className="cl-closing__sun" />
        <div className="cl-closing__main">
          <h2 id="cl-close-h" className="cl-closing__title">{cx.together.closingTitle}</h2>
          <p className="cl-closing__text">{cx.together.closingText}</p>
          {hasText(contact.bookingEmail) ? (
            <a className="cl-closing__email" href={`mailto:${contact.bookingEmail}`}>
              {contact.bookingEmail}
            </a>
          ) : null}
          <Wave className="cl-closing__wave" />
          <dl className="cl-closing__dl">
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
            {hasText(contact.pressEmail) ? (
              <div>
                <dt>{cx.overview.press}</dt>
                <dd>{contact.pressEmail}</dd>
              </div>
            ) : null}
            {hasText(creator.handle) ? (
              <div>
                <dt>{cx.together.instagram}</dt>
                <dd>{creator.handle}</dd>
              </div>
            ) : null}
            {hasText(contact.giftingCityNote) ? (
              <div className="cl-closing__wide">
                <dt>{cx.together.gifting}</dt>
                <dd>{contact.giftingCityNote}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        {url ? (
          <div className="cl-closing__qr">
            <span className="cl-ov__qrbox">
              <QRCodeSVG value={url} size={112} fgColor="#2B2A24" bgColor="#FFFFFF" level="M" marginSize={0} title={copy.footer.qrTitle} />
            </span>
            <span className="cl-ov__qrhint">{copy.footer.qrHint}</span>
          </div>
        ) : null}
      </Reveal>
      <PrintFooter siteUrl={siteUrl} lastUpdated={meta.lastUpdated} />
    </>
  );
}

export function Together({ x, data, liveUrl, siteUrl }: { x: ExpandedData; data: MediaKitData; liveUrl: string; siteUrl: string }) {
  const steps = filledItems(x.process);
  const faqs = filledItems(x.faqs);
  return (
    <div className="cl-page cl-together">
      <Head eyebrow={cx.together.eyebrow} title={cx.together.title} />
      {steps.length > 0 ? (
        <Reveal as="ol" variant="blur-in" stagger={80} className={`cl-steps cl-steps--${Math.min(steps.length, 5)}`} aria-label={cx.together.processHeading}>
          {steps.map((s, i) => (
            <li key={i} className="cl-step avoid-break">
              <span className="cl-step__n" aria-hidden="true">{i + 1}</span>
              {hasText(s.title) ? <b>{s.title}</b> : null}
              {hasText(s.text) ? <span>{s.text}</span> : null}
            </li>
          ))}
        </Reveal>
      ) : null}
      {faqs.length > 0 ? (
        <section className="cl-block" aria-labelledby="cl-faq-h">
          <h3 id="cl-faq-h" className="cl-subhead section-head">{cx.together.faqHeading}</h3>
          <Reveal as="dl" variant="blur-in" stagger={60} className="cl-faqs">
            {faqs.map((f, i) => (
              <div key={i} className="cl-faq avoid-break">
                <dt>{f.question}</dt>
                <dd>{f.answer}</dd>
              </div>
            ))}
          </Reveal>
        </section>
      ) : null}
      <Closing data={data} liveUrl={liveUrl} siteUrl={siteUrl} />
    </div>
  );
}

