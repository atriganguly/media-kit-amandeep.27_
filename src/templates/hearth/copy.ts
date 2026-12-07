import type { TemplateCopy } from '../types';

/** A slide heading: a small handwritten word above a giant condensed one. */
export interface SlideTitle {
  script: string;
  title: string;
}

export interface HearthCopy extends TemplateCopy {
  pages: {
    navLabel: string;
    overview: string;
    about: string;
    numbers: string;
    work: string;
    wall: string;
    clients: string;
    rates: string;
    contact: string;
  };
  sheet: {
    heroScript: string;
    slideLabel: string;
    numbers: SlideTitle;
    audience: SlideTitle;
    pillars: SlideTitle;
    featured: SlideTitle;
    brandsLabel: string;
    ratesFrom: string;
    ratesPrivate: string;
    contact: SlideTitle;
    women: string;
    topAge: string;
    topMarkets: string;
  };
  about: { head: SlideTitle; values: SlideTitle; recognition: string; quoteLabel: string };
  journey: { head: SlideTitle; growth: SlideTitle; metrics: SlideTitle };
  audienceFull: { head: SlideTitle; formats: SlideTitle; reach: string; women: string; men: string; other: string };
  projects: { head: SlideTitle; ordinals: string[]; projectWord: string; deliverables: string; results: string; client: string };
  wall: { head: SlideTitle; label: string };
  clients: { head: SlideTitle; partners: SlideTitle };
  ratesPage: {
    head: SlideTitle;
    from: string;
    turnaround: string;
    idealFor: string;
    addOns: SlideTitle;
    usage: string;
    exclusivity: string;
    base: string;
    estimate: string;
    estimateNote: string;
    choosePackage: string;
    process: SlideTitle;
    faq: SlideTitle;
    privateBody: string;
    requestButton: string;
  };
  contactPage: { head: SlideTitle; booking: string; press: string; phone: string; manager: string; scan: string; gifting: string };
  embed: { open: string; loading: string; frameTitle: string; post: string; reel: string; video: string };
}

export const hearthCopy: HearthCopy = {
  utilityLabel: 'Media Kit',
  hero: {
    updatedPrefix: 'Updated',
    pillarsHeading: 'What I make',
    portraitCaption: 'Hello',
    snapshotLabel: 'Across all my work',
  },
  audience: {
    eyebrow: 'Audience',
    title: 'The People Who Cook Along',
    blurb: 'Who they are and where they live.',
    genderHeading: 'Gender',
    ageHeading: 'Age',
    geoHeading: 'Where they are',
    citiesLabel: 'Top cities',
    signalsHeading: 'At home',
  },
  partners: {
    eyebrow: 'Brands',
    title: 'Brands At My Table',
    blurb: 'Collaborations and long-term partners',
    empty: 'No brands listed for this topic yet.',
  },
  showcase: {
    eyebrow: 'Projects',
    title: 'Selected Projects',
    countNoun: 'Projects',
    empty: 'No projects for this topic yet.',
  },
  formats: {
    eyebrow: 'Formats',
    title: 'How My Content Performs',
    blurb: 'Reach and engagement for each type of content.',
  },
  rates: {
    privateEyebrow: 'Rates',
    privateTitle: 'Rates on request',
    requestButton: 'Ask for the rate sheet',
    eyebrow: 'Rates',
    title: 'The menu',
    unlockedBadge: 'Private rate link',
  },
  footer: {
    pressLabel: 'Press',
    qrTitle: 'Live kit',
    qrHint: 'Scan for the latest numbers',
  },
  pages: {
    navLabel: 'Kit pages',
    overview: 'Kit',
    about: 'About',
    numbers: 'Numbers',
    work: 'Projects',
    wall: 'Kitchen',
    clients: 'Clients',
    rates: 'Rates',
    contact: 'Contact',
  },
  sheet: {
    heroScript: 'Hello, I am',
    slideLabel: 'Slide',
    numbers: { script: 'My', title: 'Numbers' },
    audience: { script: 'My', title: 'Audience' },
    pillars: { script: 'What I', title: 'Make' },
    featured: { script: 'Fresh', title: 'From the kitchen' },
    brandsLabel: 'Brands at my table',
    ratesFrom: 'Packages from',
    ratesPrivate: 'Rates on request',
    contact: { script: "Let's", title: 'Cook together' },
    women: 'Women',
    topAge: 'Aged',
    topMarkets: 'Top markets',
  },
  about: {
    head: { script: 'All', title: 'About me' },
    values: { script: 'What I', title: 'Stand for' },
    recognition: 'Recognition',
    quoteLabel: 'In my words',
  },
  journey: {
    head: { script: 'My', title: 'Journey' },
    growth: { script: 'Steady', title: 'Growth' },
    metrics: { script: 'More', title: 'Numbers' },
  },
  audienceFull: {
    head: { script: 'My', title: 'Audience' },
    formats: { script: 'How it', title: 'Performs' },
    reach: 'Reach',
    women: 'Women',
    men: 'Men',
    other: 'Other',
  },
  projects: {
    head: { script: 'Sample', title: 'Projects' },
    ordinals: ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'],
    projectWord: 'Project',
    deliverables: 'What we made',
    results: 'Results',
    client: 'The client',
  },
  wall: {
    head: { script: 'From my', title: 'Kitchen' },
    label: 'Selected posts',
  },
  clients: {
    head: { script: 'What', title: 'Clients say' },
    partners: { script: 'Brands at', title: 'My table' },
  },
  ratesPage: {
    head: { script: 'The', title: 'Menu' },
    from: 'From',
    turnaround: 'days to deliver',
    idealFor: 'Ideal for',
    addOns: { script: 'On the', title: 'Side' },
    usage: 'Using the content in ads',
    exclusivity: 'Category exclusivity',
    base: 'Included',
    estimate: 'Your estimate',
    estimateNote: 'A starting point. Every quote is confirmed after a short brief.',
    choosePackage: 'Choose a package',
    process: { script: 'How we', title: 'Work' },
    faq: { script: 'Good to', title: 'Know' },
    privateBody: 'Send a short brief and I will reply with a quote.',
    requestButton: 'Ask for the rate sheet',
  },
  contactPage: {
    head: { script: "Let's connect", title: 'Thank you' },
    booking: 'Partnerships',
    press: 'Press',
    phone: 'Phone',
    manager: 'Managed by',
    scan: 'Scan for the live kit',
    gifting: 'Deliveries',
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
