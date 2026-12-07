import { Download, FileText, UserPlus } from 'lucide-react';
import { downloadVCard } from '../../../utils/vcard';
import { safeHref } from '../../../utils/url';
import type { LayoutProps } from '../../layout';
import { cleanExtra as cx } from '../copy';
import { Sun } from './parts';

/** Quiet top bar: wordmark, topic filter, save contact and PDF. Screen only. */
export function Bar(props: LayoutProps) {
  const { kitData, liveMeta, activeVertical, onSelectVertical, isCustomView } = props;
  const pdfHref = safeHref(kitData.meta.canonicalPdfPath);
  const verticals = kitData.verticals.filter((v) => v.shortLabel.trim() !== '');
  return (
    <div className="cl-bar no-print no-og">
      <div className="cl-bar__inner">
        <p className="cl-bar__brand">
          <Sun className="cl-bar__sun" />
          <span>{kitData.creator.handle}</span>
        </p>
        {verticals.length > 1 ? (
          <div className="cl-bar__filter" role="group" aria-label={cx.bar.filterLabel}>
            {verticals.map((v) => (
              <button
                key={v.id}
                type="button"
                className="cl-chip"
                aria-pressed={v.id === activeVertical}
                onClick={() => onSelectVertical(v.id)}
              >
                {v.shortLabel}
              </button>
            ))}
          </div>
        ) : null}
        <div className="cl-bar__actions">
          <button
            type="button"
            className="cl-btn cl-btn--ghost"
            onClick={() => downloadVCard({ ...kitData, meta: liveMeta })}
          >
            <UserPlus aria-hidden="true" strokeWidth={1.5} />
            <span>{cx.bar.saveContact}</span>
          </button>
          {isCustomView ? (
            <>
              <button type="button" className="cl-btn" onClick={() => window.print()}>
                <FileText aria-hidden="true" strokeWidth={1.5} />
                <span>{cx.bar.exportView}</span>
              </button>
              <a className="cl-btn cl-btn--ghost cl-btn--icon" href={pdfHref} download={kitData.meta.pdfFileName} aria-label={cx.bar.fullPdf} title={cx.bar.fullPdf}>
                <Download aria-hidden="true" strokeWidth={1.5} />
              </a>
            </>
          ) : (
            <a className="cl-btn" href={pdfHref} download={kitData.meta.pdfFileName}>
              <Download aria-hidden="true" strokeWidth={1.5} />
              <span>{cx.bar.downloadPdf}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
