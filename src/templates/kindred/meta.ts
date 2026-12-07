import type { MediaKitData } from '../../types/mediaKit.ts';
import { getPalette } from '../palettes.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

const palettes = ['pinot-mauve', 'garnet-blush', 'merlot-rose', 'bordeaux-noir', 'claret'];
const base = getPalette(palettes[0]).roles;

export const kindredMeta: TemplateMeta = {
  id: 'kindred',
  label: 'Kindred',
  description:
    'A warm family album with a data heart: arched photos, soft bento number tiles and a deep wine cover. Made for parenting, family food and wellness creators.',
  niche: 'Family, parenting & wellness',
  palettes,
  pages: [
    { id: 'kit', label: 'At a glance' },
    { id: 'story', label: 'Our story' },
    { id: 'growth', label: 'Growth' },
    { id: 'audience', label: 'Audience' },
    { id: 'pillars', label: 'Pillars' },
    { id: 'work', label: 'Case studies' },
    { id: 'wall', label: 'Content' },
    { id: 'words', label: 'Kind words' },
    { id: 'rates', label: 'Rates' },
    { id: 'contact', label: 'Contact' },
  ],
  // Static fallbacks; with a palette the head tags, favicon and QR use the palette's colours.
  themeColor: base.wineDeep,
  faviconBg: base.wine,
  faviconFg: base.onWine,
  qr: { fg: base.ink, bg: '#FFFFFF' },
  swatch: [base.cream, base.blush, base.wine, base.accent],
  fonts: { heading: '"Oswald", "Arial Narrow", sans-serif', body: '"DM Sans", system-ui, sans-serif' },
  demo,
  // The sample persona (Priya Raman, The Raman House) is detected from demo.json automatically.
  markers: [
    {
      pattern: /Banyan Talent/i,
      message: 'The demo agency "Banyan Talent Co." is still present.',
      friendly: 'The sample agency “Banyan Talent Co.” is still in your kit. Replace it with yours or clear it.',
    },
  ],
};
