// Rates page: ticket-style packages, add-on rows (a static table in print) and a live quote
// panel (screen only). Uses the shared rate state from KitView through LayoutProps.
import { useState } from 'react';
import { Reveal } from '../../../motion';
import { hasText } from '../../../pages';
import type { RatePackage } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { estimateTotal, formatMultiplier } from '../../../utils/pricing';
import type { LayoutProps } from '../../layout';
import { boldExtra } from '../copy';
import { BxHead, Label, money, Num } from './parts';

const c = boldExtra;

type Opt = { id: string; label: string; multiplier: number; description: string };

function OptionGroup({ title, options, selected, onSelect }: { title: string; options: Opt[]; selected: string; onSelect: (id: string) => void }) {
  if (!options.length) return null;
  return (
    <div className="bx-addon avoid-break">
      <Label>{title}</Label>
      <ul className="bx-addon__list" role="list">
        {options.map((o) => {
          const on = o.id === selected;
          return (
            <li key={o.id}>
              <button type="button" className="bx-opt" aria-pressed={on} onClick={() => onSelect(o.id)}>
                <span className="bx-opt__mult">{formatMultiplier(o.multiplier)}</span>
                <span className="bx-opt__text">
                  <span className="bx-opt__label">{o.label}</span>
                  {hasText(o.description) ? <span className="bx-opt__desc">{o.description}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RatesPage({ num, props, packages }: { num: number; props: LayoutProps; packages: RatePackage[] }) {
  const { kitData, rateVisibility } = props;
  const { pricing, contact, creator } = kitData;
  const [copied, setCopied] = useState(false);
  const sym = pricing.currencySymbol;

  if (rateVisibility.isLoading) {
    return (
      <>
        <BxHead num={num} eyebrow={c.rates.eyebrow} title={c.rates.title} />
        <div className="bx-tile bx-loading no-print" aria-busy="true">
          {c.rates.loading}
        </div>
      </>
    );
  }

  if (!rateVisibility.isVisible) {
    return (
      <>
        <BxHead num={num} eyebrow={c.rates.eyebrow} title={c.rates.privateTitle} />
        <div className="bx-tile bx-private avoid-break">
          {hasText(pricing.privateInquiryMessage) ? <p className="bx-body">{pricing.privateInquiryMessage}</p> : null}
          {hasText(contact.bookingEmail) ? (
            <a className="bx-btn bx-btn--lime" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(c.rates.requestSubject)}`}>
              {c.rates.request}
            </a>
          ) : null}
        </div>
      </>
    );
  }

  const active = packages.find((p) => p.id === props.selectedPackageId) ?? packages[0];
  const usage = pricing.usageRightsMultipliers.find((u) => u.id === props.selectedUsageId) ?? pricing.usageRightsMultipliers[0];
  const excl = pricing.exclusivityMultipliers.find((e) => e.id === props.selectedExclusivityId) ?? pricing.exclusivityMultipliers[0];
  const total = active ? estimateTotal(active.startingPriceUsd, usage?.multiplier ?? 1, excl?.multiplier ?? 1) : 0;
  const brief = active
    ? [
        `${c.rates.briefTitle}: ${creator.fullName}`,
        `${active.name} (${money(sym, active.startingPriceUsd)})`,
        usage ? `${c.rates.usage}: ${usage.label} (${formatMultiplier(usage.multiplier)})` : '',
        excl ? `${c.rates.exclusivity}: ${excl.label} (${formatMultiplier(excl.multiplier)})` : '',
        `${c.rates.estimate}: ${money(sym, total)}`,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <>
      <BxHead num={num} eyebrow={c.rates.eyebrow} title={c.rates.title} />
      {packages.length ? (
        <Reveal as="ul" className="bx-tickets" variant="fade-up" stagger={70}>
          {packages.map((p) => {
            const on = active?.id === p.id;
            const deliverables = p.deliverables.filter(hasText);
            return (
              <li key={p.id} className={`bx-ticket avoid-break${on ? ' is-on' : ''}`}>
                <div className="bx-ticket__top">
                  <span className="bx-ticket__name">{p.name}</span>
                  {p.turnaroundDays > 0 ? (
                    <span className="bx-ticket__days">
                      {p.turnaroundDays} {c.rates.days}
                    </span>
                  ) : null}
                </div>
                <p className="bx-ticket__price">
                  <span className="bx-label">{c.rates.from}</span>
                  <Num value={money(sym, p.startingPriceUsd)} className="bx-num--price" />
                </p>
                {deliverables.length ? (
                  <ul className="bx-ticket__list">
                    {deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                ) : null}
                {hasText(p.idealFor) ? (
                  <p className="bx-ticket__ideal">
                    <span className="bx-label">{c.rates.idealFor}</span> {p.idealFor}
                  </p>
                ) : null}
                <button type="button" className="bx-btn bx-btn--line no-print" aria-pressed={on} onClick={() => props.onSelectPackage(p.id)}>
                  {on ? c.rates.selected : c.rates.select}
                </button>
              </li>
            );
          })}
        </Reveal>
      ) : (
        <p className="bx-tile bx-body">{c.rates.empty}</p>
      )}

      {pricing.usageRightsMultipliers.length || pricing.exclusivityMultipliers.length ? (
        <section className="bx-block" aria-label={c.rates.addOns}>
          <h3 className="section-head bx-sub">{c.rates.addOns}</h3>
          <p className="bx-body-sm bx-addons__blurb">{c.rates.addOnsBlurb}</p>
          <div className="bx-addons">
            <OptionGroup title={c.rates.usage} options={pricing.usageRightsMultipliers} selected={usage?.id ?? ''} onSelect={props.onSelectUsage} />
            <OptionGroup title={c.rates.exclusivity} options={pricing.exclusivityMultipliers} selected={excl?.id ?? ''} onSelect={props.onSelectExclusivity} />
            {active ? (
              <div className="bx-tile bx-quote-panel no-print">
                <Label>{c.rates.estimate}</Label>
                <p className="bx-num bx-num--quote">{money(sym, total)}</p>
                <p className="bx-body-sm">
                  {active.name} · {formatMultiplier(usage?.multiplier ?? 1)} · {formatMultiplier(excl?.multiplier ?? 1)}
                </p>
                <div className="bx-quote-panel__actions">
                  {hasText(contact.bookingEmail) ? (
                    <a
                      className="bx-btn bx-btn--ink"
                      href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(`${c.rates.briefTitle}: ${active.name}`)}&body=${encodeURIComponent(brief)}`}
                    >
                      {c.rates.send}
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className="bx-btn bx-btn--ghost"
                    onClick={async () => {
                      if (await copyText(brief)) {
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2200);
                      }
                    }}
                  >
                    {copied ? c.rates.copied : c.rates.copy}
                  </button>
                </div>
                <p className="sr-only" aria-live="polite">
                  {copied ? c.rates.copied : ''}
                </p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
