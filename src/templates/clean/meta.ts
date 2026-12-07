import type { MediaKitData } from '../../types/mediaKit.ts';
import { asObject, checkString, checkTitleTextList } from '../extension.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };
import { cleanDefaults } from './schema.ts';

// Typed assignment (not a cast): a typo in demo.json fails the typecheck.
const demo: MediaKitData = demoJson;

export const cleanMeta: TemplateMeta = {
  id: 'clean',
  label: 'Clean',
  description: 'Warm oat, sage and soft clay with arched photos and lots of breathing room.',
  niche: 'Wellness & slow living',
  pages: [
    { id: 'overview', label: 'Overview' },
    { id: 'story', label: 'Story' },
    { id: 'numbers', label: 'Numbers' },
    { id: 'audience', label: 'Audience' },
    { id: 'work', label: 'Partnerships' },
    { id: 'journal', label: 'Journal' },
    { id: 'words', label: 'Kind words' },
    { id: 'rates', label: 'Rates' },
    { id: 'together', label: 'Together' },
  ],
  themeColor: '#F5F0E8',
  faviconBg: '#39432F',
  faviconFg: '#F5F0E8',
  qr: { fg: '#2B2A24', bg: '#FFFFFF' },
  swatch: ['#F5F0E8', '#ECE5D8', '#39432F', '#B0664A'],
  fonts: { heading: '"Fraunces", Georgia, serif', body: '"Manrope", system-ui, sans-serif' },
  demo,
  extensionDefaults: cleanDefaults as unknown as Record<string, unknown>,
  extensionLabels: {
    availability: 'Availability note (top of the page)',
    values: 'What you promise',
    'values.title': 'Promise',
    'values.text': 'Short description',
  },
  validateExtension(ext, report) {
    const obj = asObject(ext, report);
    if (!obj) return;
    checkString(obj, 'availability', report);
    checkTitleTextList(obj, 'values', 6, report);
  },
  markers: [
    {
      pattern: /freya\.slowmornings|freya-lindqvist\.example/i,
      message: 'Clean sample persona (Freya Lindqvist) is still in the kit.',
      friendly: 'The Clean sample creator (Freya Lindqvist) is still in your kit. Replace it with your own details.',
    },
  ],
};
