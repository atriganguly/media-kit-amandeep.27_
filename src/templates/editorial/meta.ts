import type { MediaKitData } from '../../types/mediaKit.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

export const editorialMeta: TemplateMeta = {
  id: 'editorial',
  label: 'Editorial',
  description: 'A magazine cover in ivory, ink and bronze: oversized serif name, hairline rules and press-kit spreads.',
  niche: 'Luxury beauty, fashion & hospitality',
  pages: [
    { id: 'overview', label: 'Cover' },
    { id: 'story', label: 'The Story' },
    { id: 'numbers', label: 'The Numbers' },
    { id: 'reader', label: 'The Reader' },
    { id: 'features', label: 'Features' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'collaborate', label: 'Collaborate' },
    { id: 'contact', label: 'Contact' },
  ],
  themeColor: '#F7F3EC',
  faviconBg: '#17130E',
  faviconFg: '#C8A876',
  qr: { fg: '#17130E', bg: '#FFFFFF' },
  swatch: ['#F7F3EC', '#EDE5D6', '#17130E', '#8A6A3F'],
  fonts: { heading: '"Playfair Display", Georgia, serif', body: '"Plus Jakarta Sans", system-ui, sans-serif' },
  demo,
  // The current sample persona (Isabella Moretti) is detected from demo.json automatically.
  // These extra patterns also catch the previous sample persona in older kits.
  markers: [
    {
      pattern: /elena[-_\s]?vance/i,
      message: 'The demo persona name/handle/filename "Elena Vance" is still present.',
      friendly: 'The sample name “Elena Vance” is still in your kit. Replace it with yours.',
    },
    {
      pattern: /\+44 ?20 ?7946/,
      message: 'The fictional UK phone number (+44 20 7946 xxxx) is still present.',
      friendly: 'The sample phone number is still there. Add your real contact number.',
    },
    {
      pattern: /Maison Vance Studio|Camille Laurent/i,
      message: 'The demo representative "Camille Laurent / Maison Vance Studio" is still present.',
      friendly: 'The sample agent “Camille Laurent / Maison Vance Studio” is still listed. Use your real contact.',
    },
    {
      pattern: /Maison Lumi[eè]re Paris|Atelier Gen[eè]ve Horlogerie|Palazzo Belvedere/i,
      message:
        'Fictional demo case studies (Maison Lumière / Atelier Genève / Palazzo Belvedere) are still present.',
      friendly: 'The sample campaigns are still there. Replace them with your real work.',
    },
  ],
};
