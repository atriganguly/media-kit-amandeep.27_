// Plain-language labels for the in-page editor. The editor is used by influencers,
// so nothing returned here should sound like code.

import { hasTemplate, TEMPLATE_METAS } from '../../templates/meta.ts';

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
  expanded: 'Extra pages (story, proof and more)',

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
  avatar: 'Their photo',

  // Page settings
  demoMode: 'Demo mode (shows a "sample" banner)',
  template: 'Design',
  palette: 'Colour palette',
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

  // Extra pages (shared by every design; blank items are hidden)
  storyHeadline: 'Story headline',
  storyParagraphs: 'Your story (one paragraph each)',
  pullQuote: 'Highlighted quote',
  milestones: 'Milestones',
  extendedMetrics: 'More numbers',
  growthLabel: 'What the growth chart shows',
  growth: 'Growth over time',
  growthNote: 'Growth note',
  testimonials: 'What brands say about you',
  process: 'How working with you goes',
  faqs: 'Questions brands ask',
  recognition: 'Press, features and awards (one per line)',
  contentWall: 'Content wall (photos and posts)',
  question: 'Question',
  answer: 'Answer',
  quote: 'Quote',
  caption: 'Caption',
  note: 'Small note',
  year: 'Year',
  role: 'Job title',
  brand: 'Brand',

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
  'expanded.values': 'What you stand for',
  'values.title': 'Heading',
  'values.text': 'Short description',
  'milestones.title': 'What happened',
  'milestones.text': 'Short description',
  'extendedMetrics.label': 'What it measures',
  'extendedMetrics.value': 'Number',
  'extendedMetrics.note': 'Small note (optional)',
  'growth.label': 'Period (for example, Jan 2026)',
  'growth.value': 'Number',
  'testimonials.name': 'Their name',
  'testimonials.quote': 'What they said',
  'process.title': 'Step',
  'process.text': 'What happens',
  'contentWall.instagramUrl':
    'Instagram post or reel link — visitors tap the tile to watch it on your page. A photo here is its cover (optional)',
  'contentWall.caption': 'Caption (shown with a photo)',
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

// Labels a design contributes for its own extra fields (`key` or `parent.key`). They apply only
// inside that design's block (`templateData.<id>`), so two designs can reuse a key name.
function extensionLabel(scope: string | undefined, key: string, parentKey?: string): string | undefined {
  if (scope === undefined) return undefined;
  const labels = TEMPLATE_METAS.find((t) => t.id === scope)?.extensionLabels ?? {};
  if (parentKey !== undefined && hasOwn(labels, `${parentKey}.${key}`)) return labels[`${parentKey}.${key}`];
  return hasOwn(labels, key) ? labels[key] : undefined;
}

/**
 * Friendly label for a data key (or a list position, shown as `#n`). `scope` is the design id
 * when the key sits inside `templateData.<id>`; a `parentKey` that is a design id implies it.
 */
export function friendlyKey(key: string | number, parentKey?: string, scope?: string): string {
  if (typeof key === 'number') return `#${key + 1}`;
  if (parentKey === 'templateData') {
    const t = TEMPLATE_METAS.find((m) => m.id === key);
    if (t) return `${t.label} design details`;
  }
  const ext = extensionLabel(scope ?? (hasTemplate(parentKey) ? parentKey : undefined), key, parentKey);
  if (ext !== undefined) return ext;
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
  const keys = [...path.matchAll(PATH_TOKEN_RE)].filter((m) => m[1] !== undefined).map((m) => m[1]);
  const scope = keys[0] === 'templateData' ? keys[1] : undefined;
  for (const m of path.matchAll(PATH_TOKEN_RE)) {
    if (m[2] !== undefined) {
      const position = friendlyKey(Number(m[2]));
      if (parts.length === 0) parts.push(position);
      else parts[parts.length - 1] += ` ${position}`;
    } else {
      const key = m[1];
      parts.push(friendlyKey(key, parentKey, scope));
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
