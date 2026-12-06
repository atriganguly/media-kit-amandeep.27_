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

/** Distinctive strings from a design's sample kit: if they survive, the sample content does. */
function demoStrings(demo: Json): string[] {
  const values = [
    demo?.creator?.fullName,
    demo?.creator?.handle,
    demo?.creator?.instagramUrl,
    demo?.contact?.managerName,
    demo?.contact?.phoneDisplay,
    demo?.contact?.bookingEmail,
    demo?.contact?.pressEmail,
    ...(Array.isArray(demo?.caseStudies) ? demo.caseStudies.map((c: Json) => c?.brandName) : []),
  ];
  return values.filter((v): v is string => typeof v === 'string' && v.trim().length >= 4);
}

function templateFindings(raw: string): LaunchFinding[] {
  const out: LaunchFinding[] = [];
  for (const t of TEMPLATE_METAS) {
    const specific = t.markers.filter((m) => m.pattern.test(raw));
    if (specific.length > 0) {
      out.push(...specific.map((m) => ({ message: m.message, friendly: m.friendly })));
      continue;
    }
    const hit = demoStrings(t.demo).find((v) => escapeRe(v).test(raw));
    if (hit) {
      out.push({
        message: `Sample content from the "${t.label}" design is still present ("${hit}").`,
        friendly: `Some sample text from the “${t.label}” design is still in your kit. Replace it with yours.`,
      });
    }
  }
  return out;
}

// The demo partner roster names real brands; publishing it unchanged would claim partnerships.
const DEMO_PARTNERS = [
  'LA MER',
  'KÉRASTASE PARIS',
  'GUERLAIN',
  'CARTIER',
  'BOTTEGA VENETA',
  'OMEGA',
  'AMAN RESORTS',
  'FOUR SEASONS',
  'ALO YOGA',
];

/** Findings for `data` (parsed) and `raw` (its JSON text). Demo-mode notice comes first. */
export function launchFindings(raw: string, data: Json): LaunchFinding[] {
  const findings: LaunchFinding[] = [
    ...MARKERS.filter((m) => m.pattern.test(raw)).map((m) => ({ message: m.message, friendly: m.friendly })),
    ...templateFindings(raw),
  ];

  const partners = Array.isArray(data?.brandPartners) ? data.brandPartners : [];
  const names = new Set(partners.map((p: Json) => String(p?.name ?? '').trim().toUpperCase()));
  const hits = DEMO_PARTNERS.filter((name) => names.has(name));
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
