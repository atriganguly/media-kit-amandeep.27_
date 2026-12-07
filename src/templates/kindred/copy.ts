import type { TemplateCopy } from '../types';

/** A heading made of a script lead-in and a condensed title, e.g. "Our" + "STORY". */
export interface KHeading {
  script: string;
  title: string;
}

export interface KindredCopy extends TemplateCopy {
  pages: {
    navLabel: string;
    kit: string;
    story: string;
    growth: string;
    audience: string;
    pillars: string;
    work: string;
    wall: string;
    words: string;
    rates: string;
    contact: string;
  };
  one: {
    hello: string;
    numbersLabel: string;
    audienceLabel: string;
    women: string;
    ageCore: string;
    parents: string;
    topMarkets: string;
    pillarsLabel: string;
    featuredLabel: string;
    brandsLabel: string;
    ratesFrom: string;
    ratesOnRequest: string;
    contactLabel: string;
    qrHint: string;
  };
  story: KHeading & { valuesLabel: string; milestonesLabel: string };
  growth: KHeading & { blurb: string; metricsLabel: string; formatsLabel: string };
  people: KHeading & {
    blurb: string;
    genderLabel: string;
    women: string;
    men: string;
    other: string;
    ageLabel: string;
    countriesLabel: string;
    citiesLabel: string;
    insightsLabel: string;
  };
  pillars: KHeading & { blurb: string; funnelLabel: string; stages: string[] };
  work: KHeading & { ordinals: string[]; deliverablesLabel: string };
  wall: KHeading & { blurb: string; listLabel: string };
  words: KHeading & { recognitionLabel: string };
  ratesPage: KHeading & {
    from: string;
    days: string;
    deliverables: string;
    idealFor: string;
    select: string;
    selected: string;
    estimatorTitle: string;
    usageLabel: string;
    exclusivityLabel: string;
    estimateLabel: string;
    send: string;
    copyBrief: string;
    copied: string;
    addOnsTitle: string;
    multiplier: string;
    processLabel: string;
    empty: string;
  };
  closing: KHeading & { faqLabel: string; emailLabel: string; pressLabel: string; phoneLabel: string; managerLabel: string; saveContact: string };
  embed: { open: string; loading: string; frameTitle: string; post: string; reel: string; video: string };
}

export const kindredCopy: KindredCopy = {
  utilityLabel: 'Media Kit',
  hero: {
    updatedPrefix: 'Updated',
    pillarsHeading: 'What we share',
    portraitCaption: 'Hello',
    snapshotLabel: 'Across everything we share',
  },
  audience: {
    eyebrow: '04 / Audience',
    title: 'The parents who follow along',
    blurb: 'Who they are, where they live and what they buy.',
    genderHeading: 'Gender',
    ageHeading: 'Age',
    geoHeading: 'Where they are',
    citiesLabel: 'Top cities',
    signalsHeading: 'What they care about',
  },
  partners: {
    eyebrow: 'Brands',
    title: 'Brands we love working with',
    blurb: 'Long-term partners and recent campaigns',
    empty: 'No brands listed for this topic yet.',
  },
  showcase: {
    eyebrow: 'Work',
    title: 'Selected collaborations',
    countNoun: 'Collaborations',
    empty: 'No collaborations for this topic yet.',
  },
  formats: {
    eyebrow: 'Formats',
    title: 'How each format performs',
    blurb: 'Reach and engagement for each type of content.',
  },
  rates: {
    privateEyebrow: 'Rates',
    privateTitle: 'Rates on request',
    requestButton: 'Request the rate card',
    eyebrow: 'Rates',
    title: 'Packages and add-ons',
    unlockedBadge: 'Private rate link',
  },
  footer: {
    pressLabel: 'Press:',
    qrTitle: 'Live kit',
    qrHint: 'Scan for the latest numbers',
  },
  pages: {
    navLabel: 'Media kit pages',
    kit: 'At a glance',
    story: 'Our story',
    growth: 'Growth',
    audience: 'Audience',
    pillars: 'Pillars',
    work: 'Case studies',
    wall: 'Content',
    words: 'Kind words',
    rates: 'Rates',
    contact: 'Contact',
  },
  one: {
    hello: 'hello from',
    numbersLabel: 'The numbers',
    audienceLabel: 'Our audience',
    women: 'women',
    ageCore: 'aged {range}',
    parents: 'parents',
    topMarkets: 'Top markets',
    pillarsLabel: 'What we share',
    featuredLabel: 'Recent work',
    brandsLabel: 'Trusted by',
    ratesFrom: 'Packages from',
    ratesOnRequest: 'Rates on request',
    contactLabel: 'Work with us',
    qrHint: 'Scan for the live kit',
  },
  story: { script: 'Our', title: 'Story', valuesLabel: 'What we stand for', milestonesLabel: 'Milestones' },
  growth: {
    script: 'the',
    title: 'Growth',
    blurb: 'Twelve months of steady, organic growth, and what each format does for a brand.',
    metricsLabel: 'Trust signals',
    formatsLabel: 'By format',
  },
  people: {
    script: 'our',
    title: 'People',
    blurb: 'Mostly mums aged 25 to 44, the ones who decide what the family buys.',
    genderLabel: 'Who follows',
    women: 'Women',
    men: 'Men',
    other: 'Other',
    ageLabel: 'Age',
    countriesLabel: 'Top countries',
    citiesLabel: 'Top cities',
    insightsLabel: 'What it means for brands',
  },
  pillars: {
    script: 'what we',
    title: 'Share',
    blurb: 'Four pillars, and how each format moves a family from noticing to buying.',
    funnelLabel: 'From scroll to basket',
    stages: ['Discover', 'Plan', 'Buy', 'Trust'],
  },
  work: {
    script: 'selected',
    title: 'Work',
    ordinals: ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'],
    deliverablesLabel: 'Delivered',
  },
  wall: {
    script: 'from our',
    title: 'Feed',
    blurb: 'A few of the posts parents saved, shared and cooked from.',
    listLabel: 'Selected posts',
  },
  words: { script: 'kind', title: 'Words', recognitionLabel: 'Recognition' },
  ratesPage: {
    script: 'working',
    title: 'Together',
    from: 'From',
    days: 'day turnaround',
    deliverables: 'Includes',
    idealFor: 'Ideal for',
    select: 'Choose this package',
    selected: 'Selected',
    estimatorTitle: 'Build an estimate',
    usageLabel: 'Usage',
    exclusivityLabel: 'Exclusivity',
    estimateLabel: 'Estimated total',
    send: 'Email this brief',
    copyBrief: 'Copy brief',
    copied: 'Brief copied',
    addOnsTitle: 'Add-ons',
    multiplier: 'x',
    processLabel: 'How it works',
    empty: 'No packages for this topic yet. Write to us for a custom quote.',
  },
  closing: {
    script: "let's",
    title: 'Connect',
    faqLabel: 'Good to know',
    emailLabel: 'Bookings',
    pressLabel: 'Press',
    phoneLabel: 'Phone',
    managerLabel: 'Manager',
    saveContact: 'Save contact',
  },
  embed: {
    open: 'Open on Instagram',
    loading: 'Loading post',
    frameTitle: 'Instagram post',
    post: 'Post',
    reel: 'Reel',
    video: 'Video',
  },
};
