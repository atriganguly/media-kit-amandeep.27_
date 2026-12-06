// Plain-language labels for the in-page editor. The editor is used by influencers,
// so nothing returned here should sound like code.

import { TEMPLATE_METAS } from '../../templates/meta.ts';

const KEY_LABELS: Record<string, string> = {
  // Page-level sections
  meta: 'Page settings',
  creator: 'About you',
  verticals: 'Niches',
  headlineMetrics: 'Big numbers',
  audience: 'Your audience',
  formatPerformance: 'Content formats',
  caseStudies: 'Campaigns',
  brandPartners: 'Brands you work with',
  pricing: 'Rates',
  contact: 'Contact',

  // About you / contact
  fullName: 'Full name',
  handle: 'Handle',
  tagline: 'Tagline',
  bio: 'Bio',
  editorialBio: 'Editorial bio',
  editorialNote: "Editor's note",
  initials: 'Initials',
  locations: 'Locations',
  pillarsList: 'Content pillars',
  managerName: 'Manager name',
  representationLabel: 'Representation',
  phoneDisplay: 'Phone number (as shown)',
  bookingEmail: 'Booking email',
  pressEmail: 'Press email',
  instagramUrl: 'Instagram link',
  liveUrl: 'Website link',
  tiktokHandle: 'TikTok handle',
  remoteFlagUrl: 'Remote switch link',
  privateInquiryMessage: 'Private inquiry message',
  giftingCityNote: 'Gifting city note',

  // Photos
  heroPortraitUrl: 'Main photo',
  heroImage: 'Cover photo',
  ogImage: 'Link preview picture',
  heroPortraitAlt: 'Main photo description',
  imageAlt: 'Photo description',

  // Page settings
  demoMode: 'Demo mode (shows a "sample" banner)',
  template: 'Design',
  templateData: 'Design-specific details',
  lastUpdated: 'Last updated',
  defaultPublicVisible: 'Show rates publicly',
  canonicalPdfPath: 'Download file location',
  pdfFileName: 'PDF file name',
  editionLabel: 'Edition label',

  // Big numbers / campaigns
  primaryKpiLabel: 'Main number label',
  primaryKpiValue: 'Main number',
  secondaryKpiLabel: 'Second number label',
  secondaryKpiValue: 'Second number',
  value: 'Number',
  sublabel: 'Subtitle',
  summary: 'Summary',
  description: 'Description',
  vertical: 'Niche',
  verticalBadge: 'Niche badge',
  verticalFit: 'Fits these niches',
  idealFor: 'Ideal for',
  clientQuote: 'Client quote',
  campaignTitle: 'Campaign title',
  deliverables: 'Deliverables',
  deliverablesSummary: 'Deliverables summary',
  avgViewsOrReach: 'Average views or reach',
  benchmarkNote: 'Benchmark note',
  metrics: 'Metrics',
  format: 'Format',
  tier: 'Tier',
  brandName: 'Brand name',
  name: 'Name',
  label: 'Name',
  shortLabel: 'Short name',
  code: 'Country code',
  other: 'Other',

  // Audience
  genderSplit: 'Gender split',
  female: 'Female',
  male: 'Male',
  ageBrackets: 'Age groups',
  range: 'Age range',
  percentage: 'Percent',
  topCountries: 'Top countries',
  country: 'Country',
  topCities: 'Top cities',
  purchasingPowerSignals: 'Buying power',

  // Rates
  packages: 'Packages',
  startingPriceUsd: 'Starting price (USD)',
  turnaroundDays: 'Turnaround (days)',
  usageRightsMultipliers: 'Usage options',
  exclusivityMultipliers: 'Exclusivity options',
  multiplier: 'Price multiplier',
  currencySymbol: 'Currency symbol',

  // Short code shown on each item; kept so nobody edits it by accident
  id: "Short code (don't change)",
};

// Same key can mean different things in different places.
const PARENT_OVERRIDES: Record<string, string> = {
  'purchasingPowerSignals.label': 'Signal',
  'purchasingPowerSignals.value': 'Figure',
  'metrics.label': 'Metric',
  'metrics.value': 'Figure',
  'topCountries.code': 'Country code',
  'topCountries.percentage': 'Percent of audience',
};

// Words that should keep their usual capitalisation in fallback labels.
const ACRONYMS: Record<string, string> = {
  pdf: 'PDF',
  kpi: 'KPI',
  yoy: 'YoY',
  cta: 'CTA',
  ugc: 'UGC',
  ai: 'AI',
  url: 'link',
  usd: '(USD)',
};

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/** Sentence-case label from an unknown camelCase key, e.g. `sourceUrl` -> `Source link`. */
function fallbackLabel(key: string): string {
  const tokens = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.toLowerCase());

  const words: string[] = [];
  for (const token of tokens) {
    if (token === 'id') continue;
    words.push(hasOwn(ACRONYMS, token) ? ACRONYMS[token] : token);
  }
  if (words.length === 0) return "Short code (don't change)";

  const sentence = words.join(' ');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

// Labels contributed by designs for their own extra fields, either `key` or `parent.key`.
const EXTENSION_LABELS: Record<string, string> = Object.assign(
  {},
  ...TEMPLATE_METAS.map((t) => t.extensionLabels ?? {}),
);

/** Friendly label for a data key (or a list position, shown as `#n`). */
export function friendlyKey(key: string | number, parentKey?: string): string {
  if (typeof key === 'number') return `#${key + 1}`;
  if (parentKey === 'templateData') {
    const t = TEMPLATE_METAS.find((m) => m.id === key);
    if (t) return `${t.label} design details`;
  }
  if (parentKey !== undefined && hasOwn(EXTENSION_LABELS, `${parentKey}.${key}`)) {
    return EXTENSION_LABELS[`${parentKey}.${key}`];
  }
  if (hasOwn(EXTENSION_LABELS, key) && !hasOwn(KEY_LABELS, key)) return EXTENSION_LABELS[key];
  if (parentKey !== undefined && hasOwn(PARENT_OVERRIDES, `${parentKey}.${key}`)) {
    return PARENT_OVERRIDES[`${parentKey}.${key}`];
  }
  if (hasOwn(KEY_LABELS, key)) return KEY_LABELS[key];
  return fallbackLabel(key);
}

// A dotted/bracketed data path, e.g. `pricing.packages[0].startingPriceUsd`.
const PATH_RE = /\b[a-zA-Z][a-zA-Z0-9]*(?:\[\d+\]|\.[a-zA-Z][a-zA-Z0-9]*)+/g;
const PATH_TOKEN_RE = /([a-zA-Z][a-zA-Z0-9]*)|\[(\d+)\]/g;
// Dotted words that are really web addresses or file names, not data paths.
const DOMAIN_OR_FILE_RE = /\.(com|org|net|io|dev|app|co|uk|me|edu|gov|html?|json|png|jpe?g|webp|avif|gif|pdf)$/i;

function friendlyPathOf(path: string): string {
  const parts: string[] = [];
  let parentKey: string | undefined;
  for (const m of path.matchAll(PATH_TOKEN_RE)) {
    if (m[2] !== undefined) {
      const position = friendlyKey(Number(m[2]));
      if (parts.length === 0) parts.push(position);
      else parts[parts.length - 1] += ` ${position}`;
    } else {
      const key = m[1];
      parts.push(friendlyKey(key, parentKey));
      parentKey = key;
    }
  }
  return parts.join(' › ');
}

/**
 * Rewrites only the data-path portions of a message into friendly words.
 * Quoted text, web addresses and email addresses are left untouched.
 */
export function friendlyPath(text: string): string {
  return text.replace(PATH_RE, (match: string, offset: number, whole: string) => {
    const before = whole.slice(0, offset);
    if (before.endsWith('://') || before.endsWith('/') || before.endsWith('@') || before.endsWith('.')) {
      return match;
    }
    if ((before.match(/"/g) ?? []).length % 2 === 1) return match;
    if (/^[a-z]\.[a-z]$/i.test(match)) return match;
    if (DOMAIN_OR_FILE_RE.test(match)) return match;
    return friendlyPathOf(match);
  });
}
