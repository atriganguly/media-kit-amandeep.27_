import type { MediaKitData } from '../../types/mediaKit.ts';
import { asObject, checkString, checkTitleTextList } from '../extension.ts';
import type { TemplateMeta } from '../types.ts';
import demoJson from './demo.json' with { type: 'json' };
import { boldDefaults } from './schema.ts';

const demo: MediaKitData = demoJson;

export const boldMeta: TemplateMeta = {
  id: 'bold',
  label: 'Bold',
  description: 'Night-mode bento grid, giant numbers and electric lime. Reels-first, prints dark.',
  niche: 'Gen-Z travel & tech',
  themeColor: '#0A0A0B',
  faviconBg: '#0A0A0B',
  faviconFg: '#D2FF3C',
  qr: { fg: '#0A0A0B', bg: '#D2FF3C' },
  swatch: ['#0A0A0B', '#17171A', '#F4F4EF', '#D2FF3C'],
  fonts: { heading: 'Anton, Impact, sans-serif', body: '"Space Grotesk", system-ui, sans-serif' },
  demo,
  extensionDefaults: boldDefaults as unknown as Record<string, unknown>,
  extensionLabels: {
    heroKicker: 'Short line about what you make',
    bannerText: 'Availability sticker (e.g. when you are booking)',
    highlights: 'Always in my bag (gear and tools)',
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
  markers: [
    {
      pattern: /orbitseoul\.example|Orbit Seoul Talent/i,
      message: 'The sample management contact (Orbit Seoul Talent) is still in the kit.',
      friendly: 'Replace the sample management name and email with your own.',
    },
    {
      pattern: /Hopsim|Dewlab|Lumo Audio|Railo Pass|Glowfold|Notely AI|Kumo Air|Haneul Stays/,
      message: 'Sample brand names from the Bold demo are still in the kit.',
      friendly: 'Replace the sample brands and campaigns with your own partners.',
    },
  ],
};
