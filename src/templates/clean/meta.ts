import type { MediaKitData } from '../../types/mediaKit.ts';
import { asObject, checkString, checkTitleTextList } from '../extension.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };
import { cleanDefaults } from './schema.ts';

const demo: MediaKitData = demoJson;

export const cleanMeta: TemplateMeta = {
  id: 'clean',
  label: 'Clean',
  description: 'Bright white, soft corners and a calm teal accent. Friendly and easy to read.',
  themeColor: '#FFFFFF',
  faviconBg: '#0E7490',
  faviconFg: '#FFFFFF',
  qr: { fg: '#0F172A', bg: '#FFFFFF' },
  swatch: ['#FFFFFF', '#F5F7FA', '#0F172A', '#0E7490'],
  fonts: { heading: '"Plus Jakarta Sans", system-ui, sans-serif', body: '"Plus Jakarta Sans", system-ui, sans-serif' },
  demo,
  extensionDefaults: cleanDefaults as unknown as Record<string, unknown>,
  extensionLabels: {
    availability: 'Availability message (top of the page)',
    values: 'What you promise',
    'values.title': 'Heading',
    'values.text': 'Short description',
  },
  validateExtension(ext, report) {
    const obj = asObject(ext, report);
    if (!obj) return;
    checkString(obj, 'availability', report);
    checkTitleTextList(obj, 'values', 6, report);
  },
  markers: [],
};
