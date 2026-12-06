// Pure placeholder/demo-content rules shared by scripts/check-launch.mjs (CI) and the in-page
// admin editor, so both flag exactly the same things. `message` is for CI logs; `friendly`
// is plain-language copy for the editor.

export interface LaunchFinding {
  message: string;
  friendly: string;
}

type Json = any;

const MARKERS: [RegExp, LaunchFinding][] = [
  [
    /unsplash\.com/i,
    {
      message: 'Stock photos from Unsplash are still used (replace with real photos in public/images/).',
      friendly: 'Some photos are still stock samples. Swap in your own photos.',
    },
  ],
  [
    /elena[-_\s]?vance/i,
    {
      message: 'The demo persona name/handle/filename "Elena Vance" is still present.',
      friendly: 'The sample name “Elena Vance” is still in your kit. Replace it with yours.',
    },
  ],
  [
    /\+44 ?20 ?7946/,
    {
      message: 'The fictional UK phone number (+44 20 7946 xxxx) is still present.',
      friendly: 'The sample phone number is still there. Add your real contact number.',
    },
  ],
  [
    /placeholder-owner/i,
    {
      message: 'pricing.remoteFlagUrl still points at the placeholder Gist.',
      friendly: 'A sample setting still needs your real details. Ask whoever manages your site.',
    },
  ],
  [
    /Maison Vance Studio|Camille Laurent/i,
    {
      message: 'The demo representative "Camille Laurent / Maison Vance Studio" is still present.',
      friendly: 'The sample agent “Camille Laurent / Maison Vance Studio” is still listed. Use your real contact.',
    },
  ],
  [
    /Maison Lumi[eè]re Paris|Atelier Gen[eè]ve Horlogerie|Palazzo Belvedere/i,
    {
      message:
        'Fictional demo case studies (Maison Lumière / Atelier Genève / Palazzo Belvedere) are still present.',
      friendly: 'The sample campaigns are still there. Replace them with your real work.',
    },
  ],
];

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
  const findings = MARKERS.filter(([re]) => re.test(raw)).map(([, f]) => f);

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
