import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { InstagramLink } from '../utils/instagram';
import { InstagramGlyph } from './InstagramGlyph';
import type { EmbedLabels } from './labels';
import {
  clampEmbedHeight,
  cropEmbed,
  initialEmbedHeight,
  INSTAGRAM_ORIGIN,
  instagramEmbedSrc,
  kindLabel,
  parseMeasureMessage,
} from './wall';

const LOAD_TIMEOUT_MS = 8000;
/** How long after load to wait for Instagram's height before showing the whole embed. */
const MEASURE_WAIT_MS = 2500;
type Phase = 'loading' | 'loaded' | 'unmeasured' | 'failed';

/**
 * On-page player: Instagram's own embed, clipped to the photo or video (the header and footer are
 * cut off). The embed is cross-origin, so it keeps Instagram's colours and click behaviour; only
 * the frame around it follows the design. Height comes from MEASURE messages (origin + source checked).
 */
export function InstagramDialog({ link, text, onClose }: { link: InstagramLink; text: EmbedLabels; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [measured, setMeasured] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const kind = kindLabel(link.kind, text);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== INSTAGRAM_ORIGIN) return;
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      const h = parseMeasureMessage(event.data);
      if (h !== null) setMeasured(clampEmbedHeight(h));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (measured !== null || phase === 'unmeasured' || phase === 'failed') return;
    const timer = window.setTimeout(
      () => setPhase(phase === 'loaded' ? 'unmeasured' : 'failed'),
      phase === 'loaded' ? MEASURE_WAIT_MS : LOAD_TIMEOUT_MS
    );
    return () => window.clearTimeout(timer);
  }, [phase, measured]);

  const crop = measured !== null && width > 0 ? cropEmbed(measured, width) : null;
  const ready = measured !== null || phase === 'unmeasured';
  const frameHeight = measured ?? initialEmbedHeight(link.kind);

  return createPortal(
    <dialog
      ref={dialog}
      className="ig-dialog no-print no-og"
      aria-label={`${text.frameTitle} ${kind}`}
      onClose={onClose}
      onClick={(event) => {
        // Only the backdrop is the dialog element itself.
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="ig-dialog__panel">
        <div className="ig-dialog__bar">
          <a className="ig-dialog__open" href={link.canonicalUrl} target="_blank" rel="noopener noreferrer">
            <InstagramGlyph size={16} /> {text.open}
          </a>
          <button type="button" className="ig-dialog__close" aria-label={text.close} onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <div ref={stage} className="ig-dialog__stage" style={{ height: crop?.height ?? frameHeight }}>
          {phase !== 'failed' && (
            <iframe
              ref={frame}
              className="ig-dialog__frame"
              src={instagramEmbedSrc(link, false)}
              title={`${text.frameTitle} ${kind}`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              allow="autoplay; encrypted-media; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              scrolling="no"
              style={{ height: frameHeight, marginTop: crop ? -crop.top : 0, opacity: ready ? 1 : 0 }}
              onLoad={() => setPhase((p) => (p === 'loading' ? 'loaded' : p))}
              onError={() => setPhase('failed')}
            />
          )}
          {phase !== 'failed' && !ready && (
            <p className="ig-dialog__status" role="status">
              {text.loading}
            </p>
          )}
          {phase === 'failed' && (
            <a className="ig-dialog__status" href={link.canonicalUrl} target="_blank" rel="noopener noreferrer">
              {text.open}
            </a>
          )}
        </div>
      </div>
    </dialog>,
    document.body
  );
}
