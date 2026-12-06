import type { MediaKitData } from '../types/mediaKit.ts';
import { isHttpUrl } from './url.ts';

/** RFC 2426 (vCard 3.0) text escaping for vCard values. */
const esc = (v: string): string =>
  v
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');

/** Structured values (TEL, EMAIL, URL) must not contain line breaks or control characters. */
const stripControl = (v: string): string => v.replace(/[\u0000-\u001f\u007f]/g, '').trim();

/** vCard 3.0 text for the creator's representation contact. Empty optional fields are omitted. */
export function buildVCard(data: MediaKitData): string {
  const fullName = data.creator.fullName.trim();
  const nameParts = fullName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] ?? '';
  const lastName = nameParts.slice(1).join(' ');
  const phone = stripControl(data.contact.phoneDisplay);
  const bookingEmail = stripControl(data.contact.bookingEmail);
  const pressEmail = stripControl(data.contact.pressEmail);
  const url = stripControl(data.meta.liveUrl);
  const handle = data.creator.handle.trim();
  const note = [data.creator.tagline, data.contact.giftingCityNote]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' | ');

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(lastName)};${esc(firstName)};;;`,
    `FN:${esc(handle ? `${fullName} (${handle})` : fullName)}`,
    data.contact.managerName.trim() && `ORG:${esc(data.contact.managerName.trim())}`,
    data.contact.representationLabel.trim() &&
      `TITLE:${esc(data.contact.representationLabel.trim())}`,
    phone && `TEL;TYPE=WORK,VOICE:${phone}`,
    bookingEmail && `EMAIL;TYPE=INTERNET,PREF:${bookingEmail}`,
    pressEmail && pressEmail !== bookingEmail && `EMAIL;TYPE=INTERNET:${pressEmail}`,
    isHttpUrl(url) && `URL:${url}`,
    note && `NOTE:${esc(note)}`,
    'END:VCARD',
  ].filter((line): line is string => typeof line === 'string' && line.length > 0);

  return lines.join('\r\n') + '\r\n';
}

/** Filesystem-safe download name, e.g. "Elena Vance" -> "elena-vance-media-kit.vcf". */
export function vCardFileName(fullName: string): string {
  const slug = fullName
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'contact'}-media-kit.vcf`;
}

export function downloadVCard(data: MediaKitData): void {
  const blob = new Blob([buildVCard(data)], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = vCardFileName(data.creator.fullName);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
