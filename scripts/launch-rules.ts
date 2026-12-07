// Pure placeholder/demo-content rules shared by scripts/check-launch.mjs (CI) and the in-page
// admin editor, so both flag exactly the same things. `message` is for CI logs; `friendly`
// is plain-language copy for the editor.

import { TEMPLATE_METAS } from '../src/templates/meta.ts';
import type { LaunchMarker } from '../src/templates/types.ts';

export interface LaunchFinding {
  message: string;
  friendly: string;
}

type Json = any;

// Markers that apply to every design. Sample content that belongs to one design lives in that
// design's meta (src/templates/<id>/meta.ts), and every design's demo data is also scanned.
const MARKERS: LaunchMarker[] = [
  {
    pattern: /unsplash\.com/i,
    message: 'Stock photos from Unsplash are still used (replace with real photos in public/images/).',
    friendly: 'Some photos are still stock samples. Swap in your own photos.',
  },
  {
    pattern: /placeholder-owner/i,
    message: 'pricing.remoteFlagUrl still points at the placeholder Gist.',
    friendly: 'A sample setting still needs your real details. Ask whoever manages your site.',
  },
];

const escapeRe = (value: string): RegExp =>
  new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

const arr = (v: Json): Json[] => (Array.isArray(v) ? v : []);

/**
 * Distinctive strings from a design's sample kit: if they survive, the sample content does.
 * Covers the persona (name, handle, links, phone, emails), its campaigns and the shared extra
 * pages (story headline, quotes, testimonial names, post links), so every design's demo is
 * detected without hand-written markers.
 */
export function demoStrings(demo: Json): string[] {
  const ex = demo?.expanded;
  const values = [
    demo?.creator?.fullName,
    demo?.creator?.handle,
    demo?.creator?.instagramUrl,
    demo?.creator?.tiktokHandle,
    demo?.contact?.managerName,
    demo?.contact?.phoneDisplay,
    demo?.contact?.bookingEmail,
    demo?.contact?.pressEmail,
    ...arr(demo?.caseStudies).map((c: Json) => c?.brandName),
    ex?.storyHeadline,
    ex?.pullQuote,
    ...arr(ex?.testimonials).flatMap((t: Json) => [t?.name, t?.quote]),
    ...arr(ex?.contentWall).map((w: Json) => w?.instagramUrl),
  ];
  return [...new Set(values.filter((v): v is string => typeof v === 'string' && v.trim().length >= 4).map((v) => v.trim()))];
}

function templateFindings(raw: string): LaunchFinding[] {
  const out: LaunchFinding[] = [];
  // Sample strings of designs already reported: designs that share sample text (e.g. a copied
  // phone number) are reported once, not once per design.
  const reported = new Set<string>();
  for (const t of TEMPLATE_METAS) {
    const own = demoStrings(t.demo);
    const specific = t.markers.filter((m) => m.pattern.test(raw));
    if (specific.length > 0) {
      out.push(...specific.map((m) => ({ message: m.message, friendly: m.friendly })));
      own.forEach((v) => reported.add(v));
      continue;
    }
    const hit = own.find((v) => !reported.has(v) && escapeRe(v).test(raw));
    if (hit) {
      own.forEach((v) => reported.add(v));
      out.push({
        message: `Sample content from the "${t.label}" design is still present ("${hit}").`,
        friendly: `Some sample text from the “${t.label}” design is still in your kit. Replace it with yours.`,
      });
    }
  }
  return out;
}

// Demo partner rosters name real brands; publishing one unchanged would claim partnerships.
// Each design's roster comes from its own sample kit.
const DEMO_ROSTERS: Array<{ label: string; names: Set<string> }> = TEMPLATE_METAS.map((t) => ({
  label: t.label,
  names: new Set(arr(t.demo.brandPartners).map((p: Json) => String(p?.name ?? '').trim().toUpperCase()).filter(Boolean)),
}));

/** Findings for `data` (parsed) and `raw` (its JSON text). Demo-mode notice comes first. */
export function launchFindings(raw: string, data: Json): LaunchFinding[] {
  const findings: LaunchFinding[] = [
    ...MARKERS.filter((m) => m.pattern.test(raw)).map((m) => ({ message: m.message, friendly: m.friendly })),
    ...templateFindings(raw),
  ];

  const names = new Set(arr(data?.brandPartners).map((p: Json) => String(p?.name ?? '').trim().toUpperCase()));
  // Three or more names from one design's sample roster (real creators rarely match three).
  const hits = DEMO_ROSTERS.map((r) => [...r.names].filter((n) => names.has(n))).sort((a, b) => b.length - a.length)[0] ?? [];
  if (hits.length >= 3) {
    findings.push({
      message: `The demo brand-partner roster is still present (${hits.join(', ')}). List only real collaborations.`,
      friendly: 'The sample brand list is still there. Only list brands you’ve really worked with.',
    });
  }
  if (data?.meta?.demoMode === true) {
    findings.unshift({
      message: 'meta.demoMode is true (shows a demo ribbon and adds noindex).',
      friendly:
        '“Demo mode” is on, so a sample banner shows and search engines are asked to skip your page.',
    });
  }
  return findings;
}

/** Placeholders block a launch once demo mode is off (or always under --strict). */
export function launchBlocks(data: Json, findings: LaunchFinding[], strict = false): boolean {
  return findings.length > 0 && (strict || data?.meta?.demoMode === false);
}
