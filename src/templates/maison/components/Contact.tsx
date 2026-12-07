import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { hasText } from '../../../pages';
import type { MediaKitData } from '../../../types/mediaKit';
import { copyText } from '../../../utils/clipboard';
import { downloadVCard } from '../../../utils/vcard';
import { useTemplate } from '../../context';
import { maisonText as t } from '../copy';
import { displayUrl, TileTitle } from './Bits';

/** Lets long emails/URLs wrap only after "@", "." or "/" instead of mid-word. */
function breakable(v: string) {
  const parts = v.split(/(?<=[@/])/);
  return parts.map((part, i) => (
    <span key={i}>
      {i > 0 ? <wbr /> : null}
      {part}
    </span>
  ));
}

/** Emails, phone and representation, plus screen-only copy / save-contact actions. */
export function ContactLines({ kitData, liveMeta, big = false }: { kitData: MediaKitData; liveMeta: MediaKitData['meta']; big?: boolean }) {
  const { contact } = kitData;
  const [copied, setCopied] = useState(false);
  const rows = [
    { label: t.contact.email, value: contact.bookingEmail, href: `mailto:${contact.bookingEmail}` },
    { label: t.contact.press, value: contact.pressEmail, href: `mailto:${contact.pressEmail}` },
    { label: t.contact.phone, value: contact.phoneDisplay, href: `tel:${contact.phoneDisplay.replace(/[^\d+]/g, '')}` },
  ].filter((r) => hasText(r.value));
  return (
    <div className={big ? 'mz-contact mz-contact--big' : 'mz-contact'}>
      <dl className="mz-contact__rows">
        {rows.map((r) => (
          <div key={r.label} className="mz-contact__row">
            <dt>{r.label}</dt>
            <dd>
              <a href={r.href}>{breakable(r.value)}</a>
            </dd>
          </div>
        ))}
      </dl>
      {hasText(contact.managerName) || hasText(contact.giftingCityNote) ? (
        <p className="mz-contact__note">
          {hasText(contact.managerName) ? (
            <>
              {hasText(contact.representationLabel) ? `${contact.representationLabel}: ` : ''}
              {contact.managerName}
            </>
          ) : null}
          {hasText(contact.managerName) && hasText(contact.giftingCityNote) ? <br /> : null}
          {contact.giftingCityNote}
        </p>
      ) : null}
      <div className="mz-contact__actions no-print">
        {hasText(contact.bookingEmail) ? (
          <button
            type="button"
            className="mz-btn"
            onClick={async () => {
              setCopied(await copyText(contact.bookingEmail));
              window.setTimeout(() => setCopied(false), 2400);
            }}
          >
            {copied ? t.contact.copied : t.contact.copy}
          </button>
        ) : null}
        <button type="button" className="mz-btn mz-btn--ghost" onClick={() => downloadVCard({ ...kitData, meta: liveMeta })}>
          {t.contact.save}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? t.contact.copied : ''}
        </span>
      </div>
    </div>
  );
}

export function QrBlock({ url, handle }: { url: string; handle: string }) {
  const { qr } = useTemplate();
  if (!hasText(url)) return null;
  return (
    <div className="mz-qr">
      <div className="mz-qr__code" style={{ backgroundColor: qr.bg }}>
        <QRCodeSVG value={url} size={112} bgColor={qr.bg} fgColor={qr.fg} level="M" title={t.contact.qrHint} />
      </div>
      <div className="mz-qr__text">
        <TileTitle as="h4">{t.contact.qrTitle}</TileTitle>
        <p>{t.contact.qrHint}</p>
        <p className="mz-qr__url">{breakable(displayUrl(url) || handle)}</p>
      </div>
    </div>
  );
}
