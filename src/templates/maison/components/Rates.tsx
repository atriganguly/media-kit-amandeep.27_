// 07 RATES: package tiles, add-on tables (screen + print) and a screen-only quote builder.
import { useState } from 'react';
import { Reveal } from '../../../motion';
import { hasText } from '../../../pages';
import type { RatePackage } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { estimateTotal, formatMultiplier } from '../../../utils/pricing';
import type { LayoutProps } from '../../layout';
import { maisonText as t } from '../copy';
import { PageHead, Tile, TileTitle } from './Bits';

const money = (sym: string, n: number) => `${sym}${n.toLocaleString('en-US')}`;

export function RatesPage({ props, packages, index }: { props: LayoutProps; packages: RatePackage[]; index: number }) {
  const { kitData, rateVisibility } = props;
  const { pricing, contact } = kitData;
  const r = t.ratesPage;
  const [copied, setCopied] = useState(false);

  if (rateVisibility.isLoading) {
    return (
      <>
        <PageHead index={index} id="mz-rates-h" title={r.title} script={r.script} />
        <div className="mz-tile mz-tile--paper mz-skel" aria-busy="true">
          <span className="sr-only">{r.loading}</span>
        </div>
      </>
    );
  }

  if (!rateVisibility.isVisible) {
    return (
      <>
        <PageHead index={index} id="mz-rates-h" title={r.privateTitle} script={r.script} />
        <div className="mz-bento">
          <Tile tone="paper" className="mz-private mz-s-12">
            <p className="mz-private__p">{pricing.privateInquiryMessage}</p>
            {hasText(contact.bookingEmail) ? (
              <a className="mz-btn" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(r.quoteSubject)}`}>
                {r.request}
              </a>
            ) : null}
          </Tile>
        </div>
      </>
    );
  }

  const usage = pricing.usageRightsMultipliers.filter((u) => hasText(u.label));
  const excl = pricing.exclusivityMultipliers.filter((u) => hasText(u.label));
  const pkg = packages.find((p) => p.id === props.selectedPackageId) ?? packages[0];
  const use = usage.find((u) => u.id === props.selectedUsageId) ?? usage[0];
  const ex = excl.find((u) => u.id === props.selectedExclusivityId) ?? excl[0];
  const total = pkg ? estimateTotal(pkg.startingPriceUsd, use?.multiplier ?? 1, ex?.multiplier ?? 1) : 0;
  const quote = pkg
    ? [
        `${r.quotePackage}: ${pkg.name} (${money(pricing.currencySymbol, pkg.startingPriceUsd)})`,
        use ? `${r.quoteUsage}: ${use.label} (${formatMultiplier(use.multiplier)})` : '',
        ex ? `${r.quoteExclusivity}: ${ex.label} (${formatMultiplier(ex.multiplier)})` : '',
        `${r.quoteTotal}: ${money(pricing.currencySymbol, total)}`,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <>
      <PageHead index={index} id="mz-rates-h" title={r.title} script={r.script} />
      <Reveal as="div" variant="fade-up" stagger={70} className="mz-bento">
        {packages.length === 0 ? (
          <Tile className="mz-private mz-s-12">
            <p className="mz-private__p">{r.none}</p>
          </Tile>
        ) : null}
        {packages.map((p, i) => (
          <Tile key={p.id} as="article" tone={i === 0 ? 'deep' : 'paper'} className={`mz-pkg mz-s-${packages.length === 1 ? 12 : 6}`}>
            <div className="mz-pkg__top">
              <h3 className="mz-pkg__name">{p.name}</h3>
              <p className="mz-pkg__price">
                <span className="mz-pkg__from">{r.from}</span>
                <span className="mz-num">{money(pricing.currencySymbol, p.startingPriceUsd)}</span>
              </p>
            </div>
            {p.deliverables.filter(hasText).length ? (
              <ul className="mz-pkg__list">
                {p.deliverables.filter(hasText).map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : null}
            <dl className="mz-pkg__meta">
              {p.turnaroundDays > 0 ? (
                <div>
                  <dt>{r.turnaround}</dt>
                  <dd>
                    {p.turnaroundDays} {r.days}
                  </dd>
                </div>
              ) : null}
              {hasText(p.idealFor) ? (
                <div>
                  <dt>{r.idealFor}</dt>
                  <dd>{p.idealFor}</dd>
                </div>
              ) : null}
            </dl>
          </Tile>
        ))}
        {[
          { title: r.usageTitle, rows: usage },
          { title: r.exclusivityTitle, rows: excl },
        ]
          .filter((g) => g.rows.length)
          .map((g, gi) => (
            <Tile key={g.title} tone={gi ? 'blush' : 'paper'} className="mz-addon mz-s-6">
              <TileTitle>{g.title}</TileTitle>
              <table className="mz-addon__table">
                <tbody>
                  {g.rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row">
                        {row.label}
                        {hasText(row.description) ? <span className="mz-addon__d">{row.description}</span> : null}
                      </th>
                      <td className="mz-num">{formatMultiplier(row.multiplier)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Tile>
          ))}
        {pkg ? (
          <Tile tone="wine" className="mz-est mz-s-12 no-print" as="section" labelledBy="mz-est-t">
            <TileTitle as="h3" id="mz-est-t">
              {r.estimatorTitle}
            </TileTitle>
            <div className="mz-est__grid">
              <Choice label={r.estimatorPackage} value={pkg.id} onChange={props.onSelectPackage} options={packages.map((p) => ({ id: p.id, label: `${p.name} (${money(pricing.currencySymbol, p.startingPriceUsd)})` }))} />
              {use ? <Choice label={r.estimatorUsage} value={use.id} onChange={props.onSelectUsage} options={usage.map((u) => ({ id: u.id, label: `${u.label} (${formatMultiplier(u.multiplier)})` }))} /> : null}
              {ex ? <Choice label={r.estimatorExclusivity} value={ex.id} onChange={props.onSelectExclusivity} options={excl.map((u) => ({ id: u.id, label: `${u.label} (${formatMultiplier(u.multiplier)})` }))} /> : null}
              <div className="mz-est__total" aria-live="polite">
                <span className="mz-mini">{r.estimatorTotal}</span>
                <span className="mz-num">{money(pricing.currencySymbol, total)}</span>
              </div>
            </div>
            <p className="mz-est__note">{r.estimatorNote}</p>
            <div className="mz-est__actions">
              {hasText(contact.bookingEmail) ? (
                <a className="mz-btn mz-btn--light" href={`mailto:${contact.bookingEmail}?subject=${encodeURIComponent(r.quoteSubject)}&body=${encodeURIComponent(quote)}`}>
                  {r.send}
                </a>
              ) : null}
              <button
                type="button"
                className="mz-btn mz-btn--ghost-light"
                onClick={async () => {
                  setCopied(await copyText(quote));
                  window.setTimeout(() => setCopied(false), 2400);
                }}
              >
                {copied ? r.copied : r.copyQuote}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? r.copied : ''}
              </span>
            </div>
          </Tile>
        ) : null}
      </Reveal>
    </>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (id: string) => void }) {
  return (
    <label className="mz-est__field">
      <span className="mz-mini">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mz-est__select">
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
