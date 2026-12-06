import type { MediaKitData } from '../../types/mediaKit.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

export const editorialMeta: TemplateMeta = {
  id: 'editorial',
  label: 'Editorial',
  description: 'Warm ivory, elegant serif headings and bronze accents. Magazine-style and calm.',
  themeColor: '#FAF9F6',
  faviconBg: '#141413',
  faviconFg: '#C9A978',
  qr: { fg: '#141413', bg: '#FFFFFF' },
  swatch: ['#FAF9F6', '#F3F1EC', '#141413', '#9A7B4F'],
  fonts: { heading: '"Cormorant Garamond", Georgia, serif', body: '"Plus Jakarta Sans", system-ui, sans-serif' },
  demo,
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
