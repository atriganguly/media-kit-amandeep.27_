import { DEFAULT_KIND_LABELS, type KindLabels } from './wall';

export interface EmbedLabels extends KindLabels {
  /** Link to the post, in the player. */
  open: string;
  /** Shown while the post loads. */
  loading: string;
  /** Prefix for names, e.g. "Instagram" -> "Instagram Reel". */
  frameTitle: string;
  /** Close button of the player. */
  close: string;
}

export const DEFAULT_EMBED_LABELS: EmbedLabels = {
  ...DEFAULT_KIND_LABELS,
  open: 'Open on Instagram',
  loading: 'Loading Instagram post',
  frameTitle: 'Instagram',
  close: 'Close',
};
