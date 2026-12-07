import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isAutomated } from '../motion/env';
import { useInView } from '../motion/useInView';
import { useTemplate } from '../templates/context';
import { parseInstagramUrl } from '../utils/instagram';
import './embed.css';
import { InstagramGlyph } from './InstagramGlyph';
import {
  clampEmbedHeight,
  DEFAULT_KIND_LABELS,
  initialEmbedHeight,
  INSTAGRAM_ORIGIN,
  instagramEmbedSrc,
  kindLabel,
  parseMeasureMessage,
  shortInstagramUrl,
  type KindLabels,
} from './wall';

export interface EmbedLabels extends KindLabels {
  /** Link text on the fallback card and under the embed. */
  open: string;
  /** Screen-reader text while the post loads. */
  loading: string;
  /** Prefix for the iframe title, e.g. "Instagram" -> "Instagram Reel". */
  frameTitle: string;
}

export const DEFAULT_EMBED_LABELS: EmbedLabels = {
  ...DEFAULT_KIND_LABELS,
  open: 'Open on Instagram',
  loading: 'Loading Instagram post',
  frameTitle: 'Instagram',
};

export interface InstagramEmbedProps {
  /** instagram.com post / reel / tv link. Invalid links render nothing. */
  url: string;
  /** Creator's own caption (shown under the card and on the printed card). */
  caption?: string;
  /** Use Instagram's captioned embed (default true). */
  captioned?: boolean;
  /** Design copy overrides. */
  labels?: Partial<EmbedLabels>;
  className?: string;
}

const LOAD_TIMEOUT_MS = 8000;
type Phase = 'idle' | 'loading' | 'ready' | 'failed';

/**
 * Instagram's own embed iframe in a white card (max 540px), mounted ~300px before it scrolls
 * into view, with an Instagram-style skeleton while loading and an "Open on Instagram" card if it
 * fails or takes over 8s. Height follows Instagram's MEASURE messages (origin + source checked,
 * clamped 300..1100). Print/PDF get a static card instead (kind, short link, QR, caption).
 * Never mounted in automated browsers (PDF/OG build), so the build never waits on Instagram.
 */
export function InstagramEmbed({ url, caption, captioned = true, labels, className }: InstagramEmbedProps) {
  const link = useMemo(() => parseInstagramUrl(url), [url]);
  const text = { ...DEFAULT_EMBED_LABELS, ...labels };
  const { qr } = useTemplate();
  const automated = useMemo(isAutomated, []);
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '300px 0px', skip: !link || automated });
  const frame = useRef<HTMLIFrameElement>(null);
  // Automated browsers (PDF/OG build) get the static link card: deterministic, no third-party load.
  const [phase, setPhase] = useState<Phase>(automated ? 'failed' : 'idle');
  const [height, setHeight] = useState(() => (link ? initialEmbedHeight(link.kind) : 0));
  const src = link ? instagramEmbedSrc(link, captioned) : '';

  // New link: start over.
  useEffect(() => {
    setPhase(automated ? 'failed' : 'idle');
    if (link) setHeight(initialEmbedHeight(link.kind));
  }, [src, link, automated]);

  useEffect(() => {
    if (inView && phase === 'idle' && link) setPhase('loading');
  }, [inView, phase, link]);

  useEffect(() => {
    if (phase !== 'loading') return;
    const timer = window.setTimeout(() => setPhase('failed'), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'loading' && phase !== 'ready') return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== INSTAGRAM_ORIGIN) return;
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      const h = parseMeasureMessage(event.data);
      if (h !== null) setHeight(clampEmbedHeight(h));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [phase]);

  if (!link) return null;
  const kind = kindLabel(link.kind, text);
  const short = shortInstagramUrl(link);
  const showFrame = phase === 'loading' || phase === 'ready';

  return (
    <figure className={['ig-embed', `ig-embed--${link.kind}`, className].filter(Boolean).join(' ')} data-phase={phase}>
      <div ref={ref} className="ig-embed__card no-print" style={{ minHeight: phase === 'failed' ? undefined : height }}>
        {showFrame && (
          <iframe
            ref={frame}
            className="ig-embed__frame"
            src={src}
            title={`${text.frameTitle} ${kind}`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="strict-origin-when-cross-origin"
            scrolling="no"
            height={height}
            style={{ height }}
            onLoad={() => setPhase((p) => (p === 'loading' ? 'ready' : p))}
            onError={() => setPhase('failed')}
            {...({ allowtransparency: 'true' } as Record<string, string>)}
          />
        )}
        {(phase === 'idle' || phase === 'loading') && <Skeleton label={text.loading} />}
        {phase === 'failed' && (
          <a className="ig-embed__fallback" href={link.canonicalUrl} target="_blank" rel="noopener noreferrer">
            <InstagramGlyph size={28} />
            <span className="ig-embed__fallback-kind">{kind}</span>
            <span className="ig-embed__fallback-url">{short}</span>
            <span className="ig-embed__fallback-cta">{text.open}</span>
          </a>
        )}
      </div>

      <div className="ig-print-card print-only avoid-break">
        <div className="ig-print-card__body">
          <p className="ig-print-card__kind">
            <InstagramGlyph size={14} /> {kind}
          </p>
          <p className="ig-print-card__url">{short}</p>
          {caption?.trim() ? <p className="ig-print-card__caption">{caption}</p> : null}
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

      {caption?.trim() ? <figcaption className="ig-embed__caption no-print">{caption}</figcaption> : null}
    </figure>
  );
}

function Skeleton({ label }: { label: string }) {
  return (
    <div className="ig-skeleton" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="ig-skeleton__head" aria-hidden="true">
        <span className="ig-skeleton__avatar" />
        <span className="ig-skeleton__lines">
          <span className="ig-skeleton__line" style={{ width: '42%' }} />
          <span className="ig-skeleton__line" style={{ width: '26%' }} />
        </span>
        <InstagramGlyph className="ig-skeleton__glyph" size={20} />
      </div>
      <div className="ig-skeleton__media" aria-hidden="true" />
      <div className="ig-skeleton__foot" aria-hidden="true">
        <span className="ig-skeleton__line" style={{ width: '64%' }} />
        <span className="ig-skeleton__line" style={{ width: '38%' }} />
      </div>
    </div>
  );
}
