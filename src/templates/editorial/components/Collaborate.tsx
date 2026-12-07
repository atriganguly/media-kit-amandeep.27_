// Collaborate (packages, add-ons, estimator, process, FAQs) and the closing contact page.
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Marquee, Reveal } from '../../../motion';
import { filledItems, hasText } from '../../../pages';
import type { BrandPartner, ExpandedData, MediaKitData } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { estimateTotal, formatMultiplier, packagesForVertical } from '../../../utils/pricing';
import { downloadVCard } from '../../../utils/vcard';
import type { LayoutProps } from '../../layout';
import { editorialCopy as c } from '../copy';
import { editorialMeta } from '../meta';
import { DeptHead } from './parts';

const money = (sym: string, n: number) => `${sym}${n.toLocaleString('en-GB')}`;

export function hasCollaborate(data: MediaKitData, x: ExpandedData) {
  return data.pricing.packages.length > 0 || hasText(data.pricing.privateInquiryMessage) || filledItems(x.process).length > 0 || filledItems(x.faqs).length > 0;
}

function Rates(props: LayoutProps) {
  const { kitData, rateVisibility, activeVertical } = props;
  const { pricing, contact, creator } = kitData;
  const [copied, setCopied] = useState(false);

  if (rateVisibility.isLoading) return <div className="ed-rates-loading" aria-busy="true" />;

  if (!rateVisibility.isVisible) {
    return (
      <div className="ed-private avoid-break">
        <p className="ed-private__title">{c.rates.privateTitle}</p>
        {hasText(pricing.privateInquiryMessage) ? <p className="ed-private__text">{pricing.privateInquiryMessage}</p> : null}
        {hasText(contact.bookingEmail) ? (
          <a
            className="ed-btn ed-btn--ink no-print"
            href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${c.rates.requestButton} · ${creator.fullName}`)}`}
          >
            {c.rates.requestButton}
          </a>
        ) : null}
        {hasText(contact.bookingEmail) ? <p className="print-only ed-private__text">{contact.bookingEmail}</p> : null}
      </div>
    );
  }

  const packages = packagesForVertical(pricing.packages, activeVertical);
  if (packages.length === 0) return <p className="ed-private__text">{c.collaborate.noPackages}</p>;
  const sym = pricing.currencySymbol;
  const pkg = packages.find((p) => p.id === props.selectedPackageId) ?? packages[0];
  const usage = pricing.usageRightsMultipliers.find((u) => u.id === props.selectedUsageId) ?? pricing.usageRightsMultipliers[0];
  const excl = pricing.exclusivityMultipliers.find((e) => e.id === props.selectedExclusivityId) ?? pricing.exclusivityMultipliers[0];
  const total = estimateTotal(pkg.startingPriceUsd, usage?.multiplier ?? 1, excl?.multiplier ?? 1);
  const brief = [
    `${creator.fullName} · ${pkg.name} (${money(sym, pkg.startingPriceUsd)})`,
    usage ? `${c.collaborate.usage}: ${usage.label} (${formatMultiplier(usage.multiplier)})` : '',
    excl ? `${c.collaborate.exclusivity}: ${excl.label} (${formatMultiplier(excl.multiplier)})` : '',
    `${c.collaborate.estimate}: ${money(sym, total)}`,
  ]
    .filter(Boolean)
    .join('\n');
  const groups = [
    { title: c.collaborate.usage, list: pricing.usageRightsMultipliers, active: usage?.id, pick: props.onSelectUsage },
    { title: c.collaborate.exclusivity, list: pricing.exclusivityMultipliers, active: excl?.id, pick: props.onSelectExclusivity },
  ].filter((g) => g.list.length > 0);

  return (
    <>
      <Reveal as="ul" variant="fade-up" stagger={90} className={`ed-packages ed-packages--${Math.min(packages.length, 3)}`}>
        {packages.map((p) => {
          const on = p.id === pkg.id;
          return (
            <li key={p.id} className={`ed-package avoid-break ${on ? 'is-on' : ''}`}>
              <h3 className="ed-package__name">{p.name}</h3>
              <p className="ed-package__price">
                <span className="ed-caps">{c.collaborate.from}</span>
                <span className="ed-num">{money(sym, p.startingPriceUsd)}</span>
              </p>
              <ul className="ed-package__list">
                {p.deliverables.filter(hasText).map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
              <p className="ed-package__meta">
                {hasText(p.idealFor) ? (
                  <span>
                    <i>{c.collaborate.idealFor}:</i> {p.idealFor}
                  </span>
                ) : null}
                {p.turnaroundDays > 0 ? (
                  <span className="ed-num">
                    {p.turnaroundDays} {c.collaborate.days}
                  </span>
                ) : null}
              </p>
              <button type="button" className="ed-package__pick no-print" aria-pressed={on} onClick={() => props.onSelectPackage(p.id)}>
                {on ? c.collaborate.chosen : c.collaborate.choose}
              </button>
            </li>
          );
        })}
      </Reveal>

      {groups.length > 0 ? (
        <>
          {/* Screen: the estimator. */}
          <div className="ed-estimator no-print">
            <div className="ed-estimator__groups">
              {groups.map((g) => (
                <fieldset key={g.title} className="ed-estimator__group">
                  <legend className="ed-caps">{g.title}</legend>
                  {g.list.map((o) => (
                    <button key={o.id} type="button" className="ed-opt" aria-pressed={o.id === g.active} onClick={() => g.pick(o.id)}>
                      <span className="ed-opt__label">{o.label}</span>
                      <span className="ed-opt__mult ed-num">{formatMultiplier(o.multiplier)}</span>
                    </button>
                  ))}
                </fieldset>
              ))}
            </div>
            <div className="ed-estimator__total">
              <p className="ed-caps">{c.collaborate.estimate}</p>
              <p className="ed-estimator__sum ed-num" aria-live="polite">
                {money(sym, total)}
              </p>
              <p className="ed-estimator__hint">{c.collaborate.estimateHint}</p>
              <div className="ed-estimator__actions">
                {hasText(contact.bookingEmail) ? (
                  <a
                    className="ed-btn ed-btn--ink"
                    href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${pkg.name} · ${creator.fullName}`)}&body=${encodeURIComponent(brief)}`}
                  >
                    {c.collaborate.sendInquiry}
                  </a>
                ) : null}
                <button
                  type="button"
                  className="ed-btn ed-btn--ghost"
                  onClick={async () => {
                    if (await copyText(brief)) {
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2200);
                    }
                  }}
                >
                  <span aria-live="polite">{copied ? c.collaborate.copied : c.collaborate.copyBrief}</span>
                </button>
              </div>
            </div>
          </div>
          {/* Print: a static add-ons table. */}
          <div className="print-only ed-addons avoid-break">
            <p className="ed-caps ed-minihead">{c.collaborate.addOns}</p>
            <div className="ed-addons__cols">
              {groups.map((g) => (
                <table key={g.title} className="ed-addons__table">
                  <caption className="ed-caps">{g.title}</caption>
                  <tbody>
                    {g.list.map((o) => (
                      <tr key={o.id}>
                        <th scope="row">{o.label}</th>
                        <td className="ed-num">{formatMultiplier(o.multiplier)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

export function CollaboratePage({ num, x, ...props }: LayoutProps & { num: number; x: ExpandedData }) {
  const steps = filledItems(x.process);
  const faqs = filledItems(x.faqs);
  const showRates = props.kitData.pricing.packages.length > 0 || hasText(props.kitData.pricing.privateInquiryMessage);
  return (
    <div className="ed-wrap ed-collab">
      <DeptHead num={num} dept={c.collaborate.eyebrow} title={c.collaborate.title} />
      {showRates ? <Rates {...props} /> : null}
      {steps.length > 0 ? (
        <section className="ed-process avoid-break" aria-labelledby="ed-process">
          <h3 id="ed-process" className="ed-caps ed-minihead">
            {c.collaborate.process}
          </h3>
          <Reveal as="ol" variant="fade-up" stagger={80} className="ed-steps">
            {steps.map((s, i) => (
              <li key={i} className="ed-step">
                <span className="ed-step__num ed-num">{String(i + 1).padStart(2, '0')}</span>
                <p className="ed-step__title">{s.title}</p>
                <p className="ed-step__text">{s.text}</p>
              </li>
            ))}
          </Reveal>
        </section>
      ) : null}
      {faqs.length > 0 ? (
        <section className="ed-faqs" aria-labelledby="ed-faqs">
          <h3 id="ed-faqs" className="ed-caps ed-minihead">
            {c.collaborate.faqs}
          </h3>
          <dl className="ed-faq">
            {faqs.map((f, i) => (
              <div key={i} className="ed-faq__item avoid-break">
                <dt>{f.question}</dt>
                <dd>{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}

export function ContactPage({
  data,
  liveUrl,
  partners,
  siteUrl,
}: {
  data: MediaKitData;
  liveUrl: string;
  partners: BrandPartner[];
  siteUrl: string;
}) {
  const { contact, creator, meta } = data;
  const names = partners.map((p) => p.name).filter(hasText);
  const rows = [
    { k: c.closing.booking, v: contact.bookingEmail, href: `mailto:${contact.bookingEmail}` },
    { k: c.closing.manager, v: [contact.managerName, contact.representationLabel].filter(hasText).join(', '), href: '' },
    { k: c.closing.press, v: contact.pressEmail, href: `mailto:${contact.pressEmail}` },
    { k: c.closing.phone, v: contact.phoneDisplay, href: `tel:${contact.phoneDisplay.replace(/[^+\d]/g, '')}` },
    { k: c.closing.online, v: creator.handle, href: creator.instagramUrl },
    { k: c.closing.gifting, v: contact.giftingCityNote, href: '' },
  ].filter((r) => hasText(r.v));
  return (
    <div className="ed-wrap ed-close">
      <div className="ed-close__head section-head">
        <p className="ed-caps ed-close__eyebrow">{c.closing.eyebrow}</p>
        <Reveal as="h2" variant="mask-up" className="ed-close__title">
          {c.closing.title}
        </Reveal>
        <p className="ed-close__name">{creator.fullName}</p>
      </div>
      <div className="ed-close__grid">
        <dl className="ed-close__rows">
          {rows.map((r) => (
            <div key={r.k} className="ed-close__row">
              <dt className="ed-caps">{r.k}</dt>
              <dd>{hasText(r.href) && !r.href.endsWith(':') ? <a href={r.href}>{r.v}</a> : r.v}</dd>
            </div>
          ))}
        </dl>
        {hasText(liveUrl) ? (
          <div className="ed-close__qr">
            <QRCodeSVG value={liveUrl} size={128} fgColor={editorialMeta.qr.fg} bgColor={editorialMeta.qr.bg} level="M" marginSize={2} role="img" aria-label={c.footer.qrHint} />
            <p className="ed-caps">{c.footer.qrTitle}</p>
            <p className="ed-close__qrhint">{c.footer.qrHint}</p>
          </div>
        ) : null}
      </div>
      <div className="ed-close__actions no-print">
        {hasText(contact.bookingEmail) ? (
          <a className="ed-btn ed-btn--light" href={`mailto:${contact.bookingEmail}`}>
            {c.collaborate.sendInquiry}
          </a>
        ) : null}
        <button type="button" className="ed-btn ed-btn--outline" onClick={() => downloadVCard({ ...data, meta: { ...meta, liveUrl } })}>
          {c.closing.saveContact}
        </button>
      </div>
      {names.length > 0 ? (
        <div className="ed-close__partners">
          <p className="ed-caps">{c.partners.title}</p>
          <Marquee duration={60} gap="3.5rem" pausable label={c.partners.title} className="ed-marquee">
            {names.map((n, i) => (
              <span key={`${i}-${n}`} className="ed-close__brand">
                {n}
              </span>
            ))}
          </Marquee>
        </div>
      ) : null}
      <p className="ed-close__colophon">
        {[siteUrl, hasText(meta.lastUpdated) ? `${c.hero.updatedPrefix} ${meta.lastUpdated}` : ''].filter(hasText).join(' · ')}
      </p>
    </div>
  );
}
