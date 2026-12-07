import type { TemplateCopy } from '../types';

// Headings and small labels owned by the Editorial design (never creator content).
// Tone: understated, magazine-like, short.
export const editorialCopy: TemplateCopy & {
  pages: {
    navLabel: string;
    overview: string;
    story: string;
    numbers: string;
    reader: string;
    features: string;
    portfolio: string;
    collaborate: string;
    contact: string;
  };
  cover: {
    kicker: string;
    inThisIssue: string;
    keyFigures: string;
    readership: string;
    women: string;
    aged: string;
    markets: string;
    selectedWork: string;
    partners: string;
    ratesFrom: string;
    ratesPrivate: string;
    contact: string;
    scan: string;
  };
  story: { eyebrow: string; milestones: string; values: string; press: string };
  numbers: { eyebrow: string; title: string; growth: string; more: string; formats: string; median: string };
  reader: { eyebrow: string; title: string; women: string; men: string; other: string; cities: string };
  features: { eyebrow: string; title: string; brief: string; results: string; testimonials: string; feature: string };
  portfolio: { eyebrow: string; title: string };
  collaborate: {
    eyebrow: string;
    title: string;
    from: string;
    days: string;
    idealFor: string;
    addOns: string;
    usage: string;
    exclusivity: string;
    estimate: string;
    estimateHint: string;
    choose: string;
    chosen: string;
    sendInquiry: string;
    copyBrief: string;
    copied: string;
    process: string;
    faqs: string;
    noPackages: string;
  };
  closing: { eyebrow: string; title: string; booking: string; press: string; phone: string; manager: string; gifting: string; saveContact: string; online: string; pdf: string };
  embed: { open: string; loading: string; frameTitle: string; post: string; reel: string; video: string };
} = {
  utilityLabel: 'Media Kit',
  hero: {
    updatedPrefix: 'Updated',
    pillarsHeading: 'In this issue',
    portraitCaption: 'Cover',
    snapshotLabel: 'Key figures',
  },
  audience: {
    eyebrow: 'The Reader',
    title: 'Who reads her',
    blurb: '',
    genderHeading: 'Gender',
    ageHeading: 'Age',
    geoHeading: 'Top markets',
    citiesLabel: 'Cities',
    signalsHeading: 'How she lives',
  },
  formats: { eyebrow: 'Formats', title: 'By format', blurb: '' },
  showcase: { eyebrow: 'Features', title: 'Selected features', countNoun: 'Features', empty: 'No features for this selection yet.' },
  partners: { eyebrow: 'Partners', title: 'In good company', blurb: '', empty: 'No partners for this selection yet.' },
  rates: {
    privateEyebrow: 'Collaborations',
    privateTitle: 'Rates on request',
    requestButton: 'Request rates',
    eyebrow: 'Collaborations',
    title: 'Ways to work together',
    unlockedBadge: 'Private rates shown',
  },
  footer: { pressLabel: 'Press', qrTitle: 'The live kit', qrHint: 'Scan for the latest numbers and work' },

  pages: {
    navLabel: 'Media kit pages',
    overview: 'Cover',
    story: 'The Story',
    numbers: 'The Numbers',
    reader: 'The Reader',
    features: 'Features',
    portfolio: 'Portfolio',
    collaborate: 'Collaborate',
    contact: 'Contact',
  },
  cover: {
    kicker: 'The Media Kit',
    inThisIssue: 'In this issue',
    keyFigures: 'Key figures',
    readership: 'The readership',
    women: 'women',
    aged: 'aged',
    markets: 'Top markets',
    selectedWork: 'Selected features',
    partners: 'In good company',
    ratesFrom: 'Collaborations from',
    ratesPrivate: 'Rates on request',
    contact: 'Bookings',
    scan: 'Scan for the live kit',
  },
  story: { eyebrow: 'The Story', milestones: 'Milestones', values: 'The approach', press: 'Press & recognition' },
  numbers: {
    eyebrow: 'The Numbers',
    title: 'Steady, organic, loyal.',
    growth: 'Growth',
    more: 'In detail',
    formats: 'By format',
    median: 'Average',
  },
  reader: {
    eyebrow: 'The Reader',
    title: 'Who reads her',
    women: 'Women',
    men: 'Men',
    other: 'Other',
    cities: 'Cities',
  },
  features: {
    eyebrow: 'Features',
    title: 'Selected features',
    brief: 'The brief',
    results: 'Results',
    testimonials: 'In their words',
    feature: 'Feature',
  },
  portfolio: { eyebrow: 'Portfolio', title: 'Recent work' },
  collaborate: {
    eyebrow: 'Collaborate',
    title: 'Ways to work together',
    from: 'From',
    days: 'days',
    idealFor: 'Ideal for',
    addOns: 'Add-ons',
    usage: 'Paid usage',
    exclusivity: 'Category exclusivity',
    estimate: 'Your estimate',
    estimateHint: 'Choose a package and add-ons for an indicative figure.',
    choose: 'Choose',
    chosen: 'Chosen',
    sendInquiry: 'Send an inquiry',
    copyBrief: 'Copy the brief',
    copied: 'Copied',
    process: 'How it works',
    faqs: 'Questions',
    noPackages: 'No packages for this selection. Write to the studio for a bespoke proposal.',
  },
  closing: {
    eyebrow: 'Contact',
    title: 'Shall we begin?',
    booking: 'Bookings',
    press: 'Press',
    phone: 'Telephone',
    manager: 'Management',
    gifting: 'Gifting',
    saveContact: 'Save contact',
    online: 'Online',
    pdf: 'PDF',
  },
  embed: {
    open: 'View on Instagram',
    loading: 'Loading the post',
    frameTitle: 'Instagram',
    post: 'Post',
    reel: 'Reel',
    video: 'Video',
  },
};
