import type { TemplateCopy } from '../types';

// These strings are the original hardcoded headings, unchanged, so the Editorial design
// renders exactly as it did before templates existed.
export const editorialCopy: TemplateCopy = {
  utilityLabel: 'Editorial Media Kit',
  hero: {
    updatedPrefix: 'Updated',
    pillarsHeading: 'Core Editorial Pillars',
    portraitCaption: 'Editorial Dossier',
    snapshotLabel: 'Account-Wide Performance Snapshot',
  },
  audience: {
    eyebrow: '01 / Audience Intelligence',
    title: 'Verified Demographics & Purchasing Power',
    blurb: 'Concentration in Tier-1 luxury capitals and prime 25–44 wealth-accumulation brackets.',
    genderHeading: 'Gender Composition',
    ageHeading: 'Age Distribution',
    geoHeading: 'Tier-1 Geographic Markets',
    citiesLabel: 'Key Luxury Capitals',
    signalsHeading: 'Affluence & Intent Signals',
  },
  formats: {
    eyebrow: '02 / Format-Specific Attention Depth',
    title: 'Channel & Deliverable Benchmarks',
    blurb: 'Evaluated by hook retention, editorial bookmark intent, and outbound Story click-through rate.',
  },
  showcase: {
    eyebrow: '03 / Selected Campaign Dossiers',
    title: 'Editorial Case Studies & Commercial Attribution',
    countNoun: 'Dossiers',
    empty: 'No campaign dossiers available for this vertical yet.',
  },
  partners: {
    eyebrow: '04 / Maison & Hospitality Roster',
    title: 'Selected Brand Collaborations',
    blurb: 'Global campaigns, private salon previews & residency commissions',
    empty: 'No brand collaborations listed for this vertical yet.',
  },
  rates: {
    privateEyebrow: '05 / Private Rate Card & Bespoke Commissioning',
    privateTitle: 'Bespoke Commercial Commissioning',
    requestButton: 'Request Private Rate Sheet',
    eyebrow: '05 / Baseline Rate Card & Scope Estimator',
    title: 'Commercial Investment & Licensing',
    unlockedBadge: 'Private Agency Link Unlocked',
  },
  footer: {
    pressLabel: 'Press Inquiries:',
    qrTitle: 'Live Dossier',
    qrHint: 'Scan for real-time rates & video reels',
  },
};
