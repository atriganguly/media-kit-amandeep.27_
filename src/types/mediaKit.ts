import type { TemplateDataMap } from '../templates/schemas.ts';

/** Vertical ids are defined in kit.data.json (`verticals[].id`). 'all' is reserved for the unfiltered view. */
export type NicheVerticalId = string;
export const ALL_VERTICALS = 'all';

export interface NicheVertical {
  id: NicheVerticalId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface HeadlineMetric {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  benchmarkNote: string;
}

export interface FormatMetric {
  format: string;
  avgViewsOrReach: string;
  primaryKpiLabel: string;
  primaryKpiValue: string;
  secondaryKpiLabel: string;
  secondaryKpiValue: string;
  editorialNote: string;
}

export interface DemographicBreakdown {
  genderSplit: { female: number; male: number; other: number };
  ageBrackets: Array<{ range: string; percentage: number }>;
  topCountries: Array<{ country: string; code: string; percentage: number }>;
  topCities: string[];
  purchasingPowerSignals: Array<{ label: string; value: string }>;
}

export interface CaseStudy {
  id: string;
  vertical: NicheVerticalId;
  verticalBadge: string;
  brandName: string;
  campaignTitle: string;
  deliverablesSummary: string;
  heroImage: string;
  imageAlt: string;
  summary: string;
  metrics: Array<{ label: string; value: string }>;
  clientQuote?: string;
}

export interface BrandPartner {
  name: string;
  vertical: NicheVerticalId;
  tier: string;
}

export interface RatePackage {
  id: string;
  name: string;
  verticalFit: NicheVerticalId[];
  startingPriceUsd: number;
  turnaroundDays: number;
  deliverables: string[];
  idealFor: string;
}

export interface PricingConfig {
  defaultPublicVisible: boolean;
  remoteFlagUrl: string;
  currencySymbol: string;
  packages: RatePackage[];
  usageRightsMultipliers: Array<{
    id: string;
    label: string;
    multiplier: number;
    description: string;
  }>;
  exclusivityMultipliers: Array<{
    id: string;
    label: string;
    multiplier: number;
    description: string;
  }>;
  privateInquiryMessage: string;
}

export interface MediaKitData {
  meta: {
    /** While true: shows a "demo content" ribbon, adds noindex, and warns in CI. */
    demoMode: boolean;
    /** Design id (see src/templates). Missing or unknown falls back to the default design. */
    template?: string;
    /** Wine palette id (see src/templates/palettes.ts). Missing or unknown falls back to the default palette. */
    palette?: string;
    lastUpdated: string;
    liveUrl: string;
    canonicalPdfPath: string;
    pdfFileName: string;
    /** Optional override; defaults to the generated og-image.png */
    ogImage?: string;
    editionLabel: string;
  };
  creator: {
    fullName: string;
    initials?: string;
    handle: string;
    instagramUrl: string;
    tiktokHandle?: string;
    tagline: string;
    editorialBio: string;
    pillarsList: string[];
    locations: string[];
    heroPortraitUrl: string;
    heroPortraitAlt: string;
  };
  verticals: NicheVertical[];
  headlineMetrics: HeadlineMetric[];
  formatPerformance: FormatMetric[];
  audience: DemographicBreakdown;
  caseStudies: CaseStudy[];
  brandPartners: BrandPartner[];
  pricing: PricingConfig;
  contact: {
    representationLabel: string;
    managerName: string;
    bookingEmail: string;
    pressEmail: string;
    phoneDisplay: string;
    giftingCityNote: string;
  };
  /**
   * Shared "expanded" content used by pages 2+ of every design (story, extra numbers, proof, wall of
   * content). Optional so older files still load; the editor fills missing pieces with blanks.
   * Blank items are hidden everywhere, so a blank block never invents claims.
   */
  expanded?: ExpandedData;
  /** Extra fields owned by individual designs, keyed by design id. Optional. */
  templateData?: TemplateDataMap;
}

/** One tile of the content wall: an uploaded image, or an Instagram post/reel link (link wins when both are set). */
export interface ContentWallItem {
  id: string;
  /** Local `./images/...` path or remote URL. May be empty when `instagramUrl` is set. */
  image: string;
  imageAlt: string;
  /** instagram.com/p/…, /reel/… or /tv/… link. Empty for plain images. */
  instagramUrl: string;
  caption: string;
}
export interface StoryMilestone { year: string; title: string; text: string }
export interface ExtendedMetric { id: string; label: string; value: string; note: string }
export interface GrowthPoint { label: string; value: number }
export interface Testimonial { id: string; quote: string; name: string; role: string; brand: string; avatar: string }
export interface ProcessStep { title: string; text: string }
export interface FaqItem { question: string; answer: string }

export interface ExpandedData {
  storyHeadline: string;
  /** Short paragraphs, 2-4 recommended. */
  storyParagraphs: string[];
  pullQuote: string;
  values: Array<{ title: string; text: string }>;
  milestones: StoryMilestone[];
  extendedMetrics: ExtendedMetric[];
  /** What the growth numbers measure, e.g. "Instagram followers (thousands)". */
  growthLabel: string;
  growth: GrowthPoint[];
  growthNote: string;
  testimonials: Testimonial[];
  process: ProcessStep[];
  faqs: FaqItem[];
  /** Press, features and awards, one line each. */
  recognition: string[];
  contentWall: ContentWallItem[];
}
