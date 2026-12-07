import type { MediaKitData } from '../../types/mediaKit.ts';
import { getPalette } from '../palettes.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

const palettes = ['burgundy-rouge', 'merlot-rose', 'garnet-blush', 'claret'];
const base = getPalette(palettes[0]).roles;

export const hearthMeta: TemplateMeta = {
  id: 'hearth',
  label: 'Hearth',
  description: 'A portfolio of slides on textured red and warm cream, with giant headings, polaroids and photo collages.',
  niche: 'Food, home & hosting',
  palettes,
  pages: [
    { id: 'overview', label: 'Kit' },
    { id: 'about', label: 'About' },
    { id: 'numbers', label: 'Numbers' },
    { id: 'projects', label: 'Projects' },
    { id: 'kitchen', label: 'Kitchen' },
    { id: 'clients', label: 'Clients' },
    { id: 'rates', label: 'Rates' },
    { id: 'contact', label: 'Contact' },
  ],
  // Static fallbacks; with a palette the head tags, favicon and QR use the palette's colours.
  themeColor: base.wine,
  faviconBg: base.wine,
  faviconFg: base.onWine,
  qr: { fg: base.ink, bg: '#FFFFFF' },
  swatch: [base.cream, base.blush, base.wine, base.accent],
  fonts: { heading: 'Anton, Impact, sans-serif', body: '"DM Sans", system-ui, sans-serif' },
  demo,
  markers: [
    {
      pattern: /la mesa de vale|la mesa studio/i,
      message: 'Hearth sample brand name (La Mesa de Vale) is still in the kit',
      friendly: 'The sample cooking brand "La Mesa de Vale" is still in your kit. Replace it with your own.',
    },
  ],
};
