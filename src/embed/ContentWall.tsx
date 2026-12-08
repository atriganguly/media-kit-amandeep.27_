import type { ReactNode } from 'react';
import { imageLoading } from '../motion/env';
import { Reveal, type RevealVariant } from '../motion/Reveal';
import type { ContentWallItem } from '../types/mediaKit';
import './embed.css';
import { InstagramTile } from './InstagramTile';
import type { EmbedLabels } from './labels';
import { wallItems, type WallEntry } from './wall';

export type WallLayout = 'masonry' | 'grid' | 'row';

export interface ContentWallProps {
  items: readonly ContentWallItem[] | undefined;
  /** masonry = CSS columns (default); grid = equal cells; row = horizontal swipe on screen, grid in print. */
  layout?: WallLayout;
  /** Custom renderer for photo tiles, also used for Instagram posts (default: figure + img + caption). */
  renderImage?: (entry: Extract<WallEntry, { kind: 'image' }>, index: number) => ReactNode;
  /** Reveal each tile as it scrolls in (default 'fade-up'; false = none). */
  reveal?: RevealVariant | false;
  /** Design copy for the Instagram cards. */
  labels?: Partial<EmbedLabels>;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

/**
 * The content wall: uploaded photos and Instagram posts/reels in one list. Blank rows are
 * skipped and nothing renders when every row is blank. Restyle through CSS variables
 * (--wall-columns, --wall-gap, --wall-radius, --wall-min) and the .content-wall* classes.
 */
export function ContentWall({ items, layout = 'masonry', renderImage, reveal = 'fade-up', labels, label, className }: ContentWallProps) {
  const entries = wallItems(items);
  if (entries.length === 0) return null;
  return (
    <ul className={['content-wall', `content-wall--${layout}`, className].filter(Boolean).join(' ')} aria-label={label}>
      {entries.map((entry, index) => {
        const key = entry.item.id || `wall-${index}`;
        const tile = (item: ContentWallItem) =>
          renderImage ? renderImage({ kind: 'image', item }, index) : <WallImage item={item} />;
        const body =
          entry.kind === 'instagram' ? (
            <InstagramTile item={entry.item} link={entry.link} render={tile} labels={labels} />
          ) : (
            tile(entry.item)
          );
        const cls = `content-wall__item content-wall__item--${entry.kind} avoid-break`;
        return reveal ? (
          <Reveal as="li" key={key} variant={reveal} delay={(index % 3) * 60} className={cls}>
            {body}
          </Reveal>
        ) : (
          <li key={key} className={cls}>
            {body}
          </li>
        );
      })}
    </ul>
  );
}

export function WallImage({ item }: { item: ContentWallItem }) {
  const caption = item.caption.trim();
  return (
    <figure className="wall-image">
      <img
        className="wall-image__img"
        src={item.image}
        alt={item.imageAlt.trim() || caption}
        loading={imageLoading()}
        decoding="async"
      />
      {caption ? <figcaption className="wall-image__caption">{caption}</figcaption> : null}
    </figure>
  );
}
