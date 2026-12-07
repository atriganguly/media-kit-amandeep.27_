import type { MediaKitData } from '../../types/mediaKit.ts';
import { getPalette } from '../palettes.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

const palettes = ['claret', 'malbec-ruby', 'bordeaux-noir', 'pinot-mauve'];
const base = getPalette(palettes[0]).roles;

export const maisonMeta: TemplateMeta = {
  id: 'maison',
  label: 'Maison',
  description: 'A strategy-deck dashboard: tall condensed type, a script flourish and bento tiles on a wine page.',
  niche: 'Fashion & accessories',
  palettes,
  pages: [
    { id: 'kit', label: 'The kit' },
    { id: 'story', label: 'Story' },
    { id: 'numbers', label: 'Numbers' },
    { id: 'audience', label: 'Audience' },
    { id: 'work', label: 'Campaigns' },
    { id: 'lookbook', label: 'Lookbook' },
    { id: 'rates', label: 'Rates' },
    { id: 'book', label: 'Book' },
  ],
  // Static fallbacks; with a palette the head tags, favicon and QR use the palette's colours.
  themeColor: base.wine,
  faviconBg: base.wine,
  faviconFg: base.onWine,
  qr: { fg: base.ink, bg: '#FFFFFF' },
  swatch: [base.cream, base.blush, base.wine, base.accent],
  fonts: { heading: 'Anton, "Arial Narrow", sans-serif', body: 'Manrope, system-ui, sans-serif' },
  demo,
  markers: [],
};
