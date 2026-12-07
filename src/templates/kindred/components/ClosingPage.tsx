// The deep-wine closing page: giant "Connect", the arch portrait in family circles, contact
// details, QR and the FAQ as cream cards.
import { QRCodeSVG } from 'qrcode.react';
import { imageLoading } from '../../../motion';
import { KitPage, type PageInfo } from '../../../pages';
import { downloadVCard } from '../../../utils/vcard';
import { useTemplate } from '../../context';
import type { LayoutProps } from '../../layout';
import { PrintFooter } from '../../shared';
import type { KindredCopy } from '../copy';
import { Arch, Rings, Swash, has } from './parts';

export function ClosingPage({ page, props, copy }: { page: PageInfo; props: LayoutProps; copy: KindredCopy }) {
  const { kitData, liveMeta, siteUrl } = props;
  const { contact, creator } = kitData;
  const { qr } = useTemplate();
  const c = copy.closing;
  const rows = [
    { label: c.emailLabel, value: contact.bookingEmail, href: `mailto:${contact.bookingEmail}` },
    { label: c.pressLabel, value: contact.pressEmail, href: `mailto:${contact.pressEmail}` },
    { label: c.phoneLabel, value: contact.phoneDisplay, href: `tel:${contact.phoneDisplay.replace(/[^\d+]/g, '')}` },
    { label: c.managerLabel, value: [contact.managerName, contact.representationLabel].filter(has).join(', '), href: '' },
  ].filter((r) => has(r.value));

  return (
    <KitPage {...page} theme="wine" className="k-page k-page--wine k-close print-fill">
      <div className="k-close__head">
        <p className="k-close__num" aria-hidden="true">
          {String(page.index).padStart(2, '0')}
        </p>
        <h2 className="k-close__title section-head">
          <span className="k-script k-close__script">{c.script} </span>
          <span className="k-close__word">{c.title}</span>
        </h2>
        <Swash className="k-close__swash" />
      </div>
      <div className="k-close__hero">
        <div className="k-close__words">
          <dl className="k-close__list">
            {rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.href ? <a href={r.href}>{r.value}</a> : r.value}</dd>
              </div>
            ))}
          </dl>
          {has(contact.giftingCityNote) ? <p className="k-close__note">{contact.giftingCityNote}</p> : null}
          <div className="k-close__actions no-print">
            {has(contact.bookingEmail) ? (
              <a className="k-btn k-btn--light" href={`mailto:${contact.bookingEmail}`}>
                {contact.bookingEmail}
              </a>
            ) : null}
            <button type="button" className="k-btn k-btn--ghost" onClick={() => downloadVCard({ ...kitData, meta: liveMeta })}>
              {c.saveContact}
            </button>
          </div>
        </div>
        <div className="k-close__portrait">
          <Rings className="k-close__rings" />
          <Arch src={creator.heroPortraitUrl} alt={creator.heroPortraitAlt} loading={imageLoading()} className="k-close__arch" />
          {has(liveMeta.liveUrl) ? (
            <div className="k-close__qr">
              <span style={{ background: qr.bg }}>
                <QRCodeSVG value={liveMeta.liveUrl} size={72} bgColor={qr.bg} fgColor={qr.fg} level="M" />
              </span>
              <p>{copy.one.qrHint}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="k-close__foot">
        <PrintFooter siteUrl={siteUrl} lastUpdated={kitData.meta.lastUpdated} />
      </div>
    </KitPage>
  );
}
