// Pure (Node-importable) defaults and helpers for the shared `expanded` block.
// Every list is non-empty with one blank item so the editor can always clone an item, and every
// consumer hides blank items. Never put invented claims in these defaults.
import type { ExpandedData } from '../types/mediaKit.ts';

export const EMPTY_EXPANDED: ExpandedData = {
  storyHeadline: '',
  storyParagraphs: [''],
  pullQuote: '',
  values: [{ title: '', text: '' }],
  milestones: [{ year: '', title: '', text: '' }],
  extendedMetrics: [{ id: 'metric-1', label: '', value: '', note: '' }],
  growthLabel: '',
  growth: [{ label: '', value: 0 }],
  growthNote: '',
  testimonials: [{ id: 'testimonial-1', quote: '', name: '', role: '', brand: '', avatar: '' }],
  process: [{ title: '', text: '' }],
  faqs: [{ question: '', answer: '' }],
  recognition: [''],
  contentWall: [{ id: 'wall-1', image: '', imageAlt: '', instagramUrl: '', caption: '' }],
};

/** `data.expanded` merged over the blank defaults, so templates never meet a missing key. */
export function resolveExpanded(expanded: Partial<ExpandedData> | undefined): ExpandedData {
  return { ...EMPTY_EXPANDED, ...(expanded ?? {}) };
}
