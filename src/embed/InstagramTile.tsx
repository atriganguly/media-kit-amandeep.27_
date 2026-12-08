import { QRCodeSVG } from 'qrcode.react';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { useTemplate } from '../templates/context';
import type { ContentWallItem } from '../types/mediaKit';
import type { InstagramLink } from '../utils/instagram';
import { InstagramDialog } from './InstagramDialog';
import { InstagramGlyph } from './InstagramGlyph';
import { DEFAULT_EMBED_LABELS, type EmbedLabels } from './labels';
import { kindLabel, shortInstagramUrl } from './wall';

/** Transparent 4:5 image: a post without a cover keeps the same shape as a photo tile. */
const BLANK_COVER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500"/>'
)}`;

export interface InstagramTileProps {
  item: ContentWallItem;
  link: InstagramLink;
  /** Draws the design's own photo tile. */
  render: (item: ContentWallItem) => ReactNode;
  labels?: Partial<EmbedLabels>;
}

/**
 * An Instagram post drawn as one of the design's photo tiles. A click opens the on-page player;
 * Instagram is not contacted before that. It stays a real link, for new-tab clicks and the PDF.
 * Without a cover photo the print/PDF output is a card with the short link and a QR code.
 */
export function InstagramTile({ item, link, render, labels }: InstagramTileProps) {
  const text = { ...DEFAULT_EMBED_LABELS, ...labels };
  const { qr } = useTemplate();
  const [open, setOpen] = useState(false);
  const cover = item.image.trim();
  const caption = item.caption.trim();
  const kind = kindLabel(link.kind, text);
  const short = shortInstagramUrl(link);

  const play = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <a
        className={cover ? 'ig-tile' : 'ig-tile ig-tile--bare no-print'}
        href={link.canonicalUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-haspopup="dialog"
        aria-label={[`${text.frameTitle} ${kind}`, caption || item.imageAlt.trim()].filter(Boolean).join(': ')}
        onClick={play}
      >
        {render(cover ? item : { ...item, image: BLANK_COVER, imageAlt: `${text.frameTitle} ${kind}` })}
        <span className="ig-tile__badge" aria-hidden="true">
          <InstagramGlyph size={22} />
        </span>
      </a>

      {!cover && (
        <div className="ig-print-card print-only avoid-break">
          <div className="ig-print-card__body">
            <p className="ig-print-card__kind">
              <InstagramGlyph size={14} /> {kind}
            </p>
            <p className="ig-print-card__url">{short}</p>
            {caption ? <p className="ig-print-card__caption">{caption}</p> : null}
          </div>
          <QRCodeSVG
            className="ig-print-card__qr"
            value={link.canonicalUrl}
            size={72}
            level="M"
            fgColor={qr.fg}
            bgColor={qr.bg}
            title={short}
          />
        </div>
      )}

      {open && <InstagramDialog link={link} text={text} onClose={() => setOpen(false)} />}
    </>
  );
}
