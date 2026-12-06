import type { MediaKitData } from '../../types/mediaKit.ts';
import { asObject, checkString, checkTitleTextList } from '../extension.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };
import { boldDefaults } from './schema.ts';

const demo: MediaKitData = demoJson;

export const boldMeta: TemplateMeta = {
  id: 'bold',
  label: 'Bold',
  description: 'Dark, high-contrast and punchy with a lime accent. Prints light on paper.',
  themeColor: '#0B0B0F',
  faviconBg: '#0B0B0F',
  faviconFg: '#C6FF3D',
  qr: { fg: '#0B0B0F', bg: '#FFFFFF' },
  swatch: ['#0B0B0F', '#16161D', '#F5F5F7', '#C6FF3D'],
  fonts: { heading: '"Plus Jakarta Sans", system-ui, sans-serif', body: '"Plus Jakarta Sans", system-ui, sans-serif' },
  demo,
  extensionDefaults: boldDefaults as unknown as Record<string, unknown>,
  extensionLabels: {
    heroKicker: 'Short line about what you make',
    bannerText: 'Availability message (top of the page)',
    highlights: 'Highlights',
    'highlights.title': 'Heading',
    'highlights.text': 'Short description',
  },
  validateExtension(ext, report) {
    const obj = asObject(ext, report);
    if (!obj) return;
    checkString(obj, 'heroKicker', report);
    checkString(obj, 'bannerText', report);
    checkTitleTextList(obj, 'highlights', 6, report);
  },
  markers: [],
};
