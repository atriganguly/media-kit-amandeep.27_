// Rates: package tiles, an on-screen estimator (static add-ons table in print) and the process.
import { useState } from 'react';
import { Reveal } from '../../../motion';
import { KitPage, filledItems, type PageInfo } from '../../../pages';
import type { ExpandedData } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { estimateTotal, formatMultiplier, packagesForVertical } from '../../../utils/pricing';
import type { LayoutProps } from '../../layout';
import type { KindredCopy } from '../copy';
import { KHead, Label, has } from './parts';

export function RatesPage({ page, props, copy, x }: { page: PageInfo; props: LayoutProps; copy: KindredCopy; x: ExpandedData }) {
  const { kitData, rateVisibility, activeVertical } = props;
  const { pricing, contact, creator } = kitData;
  const c = copy.ratesPage;
  const [copied, setCopied] = useState(false);
  const steps = filledItems(x.process);
  const money = (n: number) => `${pricing.currencySymbol}${n.toLocaleString('en-US')}`;
  const pkgs = packagesForVertical(pricing.packages, activeVertical);
  const active = pkgs.find((p) => p.id === props.selectedPackageId) ?? pkgs[0];
  const usage = pricing.usageRightsMultipliers.find((u) => u.id === props.selectedUsageId) ?? pricing.usageRightsMultipliers[0];
  const excl = pricing.exclusivityMultipliers.find((e) => e.id === props.selectedExclusivityId) ?? pricing.exclusivityMultipliers[0];
  const total = active && usage && excl ? estimateTotal(active.startingPriceUsd, usage.multiplier, excl.multiplier) : null;
  const brief =
    active && usage && excl && total !== null
      ? [
          `${creator.fullName}: ${active.name} (${money(active.startingPriceUsd)})`,
          `${c.usageLabel}: ${usage.label} (${formatMultiplier(usage.multiplier)})`,
          `${c.exclusivityLabel}: ${excl.label} (${formatMultiplier(excl.multiplier)})`,
          `${c.estimateLabel}: ${money(total)}`,
        ].join('\n')
      : '';

  const onCopy = async () => {
    if (await copyText(brief)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  let body;
  if (rateVisibility.isLoading) {
    body = <div className="k-tile k-tile--blush k-rates__loading" aria-busy="true" />;
  } else if (!rateVisibility.isVisible) {
    body = (
      <div className="k-tile k-tile--wine k-rates__private avoid-break">
        <Label>{copy.rates.privateEyebrow}</Label>
        <p className="k-rates__private-title">{copy.rates.privateTitle}</p>
        {has(pricing.privateInquiryMessage) ? <p className="k-rates__private-text">{pricing.privateInquiryMessage}</p> : null}
        {has(contact.bookingEmail) ? (
          <a className="k-btn k-btn--light no-print" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${copy.rates.requestButton}: ${creator.fullName}`)}`}>
            {copy.rates.requestButton}
          </a>
        ) : null}
      </div>
    );
  } else if (pkgs.length === 0) {
    body = <p className="k-tile k-tile--blush k-rates__empty">{c.empty}</p>;
  } else {
    body = (
      <>
        <Reveal as="ul" variant="scale-in" stagger={80} className="k-rates__grid" data-count={pkgs.length}>
          {pkgs.map((p, i) => {
            const on = active?.id === p.id;
            const feature = pkgs.length > 2 ? i === 1 : i === 0;
            return (
              <li key={p.id} className={`k-tile ${feature ? 'k-tile--wine' : 'k-tile--paper'} k-pkg avoid-break${on ? ' is-selected' : ''}`}>
                <p className="k-pkg__name">{p.name}</p>
                <p className="k-pkg__price">
                  <span className="k-pkg__from">{c.from}</span> {money(p.startingPriceUsd)}
                </p>
                {p.turnaroundDays > 0 ? (
                  <p className="k-pkg__days">
                    {p.turnaroundDays} {c.days}
                  </p>
                ) : null}
                {p.deliverables.some(has) ? (
                  <ul className="k-pkg__list" aria-label={c.deliverables}>
                    {p.deliverables.filter(has).map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                ) : null}
                {has(p.idealFor) ? (
                  <p className="k-pkg__ideal">
                    <b>{c.idealFor}:</b> {p.idealFor}
                  </p>
                ) : null}
                <button type="button" className="k-btn k-pkg__select no-print" aria-pressed={on} onClick={() => props.onSelectPackage(p.id)}>
                  {on ? c.selected : c.select}
                </button>
              </li>
            );
          })}
        </Reveal>

        {usage && excl && active && total !== null ? (
          <div className="k-tile k-tile--blush k-est no-print">
            <p className="k-est__title">{c.estimatorTitle}</p>
            <fieldset className="k-est__group">
              <legend className="k-label">{c.usageLabel}</legend>
              {pricing.usageRightsMultipliers.map((u) => (
                <button key={u.id} type="button" className="k-chip-btn" aria-pressed={u.id === usage.id} onClick={() => props.onSelectUsage(u.id)} title={u.description}>
                  {u.label} <span>{formatMultiplier(u.multiplier)}</span>
                </button>
              ))}
            </fieldset>
            <fieldset className="k-est__group">
              <legend className="k-label">{c.exclusivityLabel}</legend>
              {pricing.exclusivityMultipliers.map((e) => (
                <button key={e.id} type="button" className="k-chip-btn" aria-pressed={e.id === excl.id} onClick={() => props.onSelectExclusivity(e.id)} title={e.description}>
                  {e.label} <span>{formatMultiplier(e.multiplier)}</span>
                </button>
              ))}
            </fieldset>
            <div className="k-est__total">
              <p className="k-label">
                {c.estimateLabel} · {active.name}
              </p>
              <p className="k-est__value" aria-live="polite">
                {money(total)}
              </p>
              <div className="k-est__actions">
                {has(contact.bookingEmail) ? (
                  <a className="k-btn k-btn--wine" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${active.name}: ${creator.fullName}`)}&body=${encodeURIComponent(brief)}`}>
                    {c.send}
                  </a>
                ) : null}
                <button type="button" className="k-btn" onClick={onCopy}>
                  <span aria-live="polite">{copied ? c.copied : c.copyBrief}</span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {pricing.usageRightsMultipliers.length || pricing.exclusivityMultipliers.length ? (
          <div className="k-addons print-only avoid-break">
            <p className="k-label">{c.addOnsTitle}</p>
            <div className="k-addons__cols">
              {[
                { title: c.usageLabel, rows: pricing.usageRightsMultipliers },
                { title: c.exclusivityLabel, rows: pricing.exclusivityMultipliers },
              ]
                .filter((g) => g.rows.length)
                .map((g) => (
                  <table key={g.title} className="k-addons__table">
                    <caption>{g.title}</caption>
                    <tbody>
                      {g.rows.map((r) => (
                        <tr key={r.id}>
                          <th scope="row">
                            {r.label}
                            {has(r.description) ? <span className="k-addons__desc">{r.description}</span> : null}
                          </th>
                          <td className="k-addons__x">{formatMultiplier(r.multiplier)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <KitPage {...page} theme="cream" className="k-page k-page--cream k-rates">
      <KHead script={c.script} title={c.title} num={String(page.index).padStart(2, '0')} />
      {body}
      {steps.length ? (
        <div className="k-process avoid-break">
          <Label>{c.processLabel}</Label>
          <Reveal as="ol" variant="fade-up" stagger={80} className="k-process__list">
            {steps.map((s, i) => (
              <li key={i}>
                <span className="k-process__num" aria-hidden="true">
                  {i + 1}
                </span>
                {has(s.title) ? <p className="k-process__title">{s.title}</p> : null}
                {has(s.text) ? <p className="k-process__text">{s.text}</p> : null}
              </li>
            ))}
          </Reveal>
        </div>
      ) : null}
    </KitPage>
  );
}
