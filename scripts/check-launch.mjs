// Pre-launch guard: detects demo/placeholder content in src/data/kit.data.json.
//   node scripts/check-launch.mjs            -> warn while meta.demoMode is true, fail once it is false
//   node scripts/check-launch.mjs --strict   -> always fail when markers are found
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = new URL('../src/data/kit.data.json', import.meta.url);
const raw = readFileSync(file, 'utf-8');
const data = JSON.parse(raw);
const strict = process.argv.includes('--strict');
const inCi = process.env.GITHUB_ACTIONS === 'true';

const markers = [
  [/images\.unsplash\.com/i, 'Stock photos from Unsplash are still used (replace with real photos in public/images/).'],
  [/elena[-_\s]?vance/i, 'The demo persona name/handle/filename "Elena Vance" is still present.'],
  [/\+44 ?20 ?7946/, 'The fictional UK phone number (+44 20 7946 xxxx) is still present.'],
  [/placeholder-owner/i, 'pricing.remoteFlagUrl still points at the placeholder Gist.'],
  [/Maison Vance Studio|Camille Laurent/i, 'The demo representative "Camille Laurent / Maison Vance Studio" is still present.'],
];

const findings = markers.filter(([re]) => re.test(raw)).map(([, msg]) => msg);

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const localImages = [
  data.creator?.heroPortraitUrl,
  ...(Array.isArray(data.caseStudies) ? data.caseStudies.map((cs) => cs?.heroImage) : []),
].filter((src) => typeof src === 'string' && src.startsWith('./'));

for (const imgPath of localImages) {
  const resolved = path.resolve(publicDir, imgPath.slice(2));
  if (!existsSync(resolved)) {
    findings.push(`Missing local image in public/: ${imgPath}`);
  }
}
if (data.meta?.demoMode === true) findings.unshift('meta.demoMode is true (shows a demo ribbon and adds noindex).');

const mustFail = findings.length > 0 && (strict || data.meta?.demoMode === false);

if (findings.length === 0) {
  console.log('check-launch: no demo/placeholder content found. Ready to go live.');
  process.exit(0);
}

for (const msg of findings) {
  console.log(inCi ? `::${mustFail ? 'error' : 'warning'} file=src/data/kit.data.json::${msg}` : `- ${msg}`);
}
console.log(
  mustFail
    ? `\ncheck-launch: ${findings.length} placeholder issue(s) block this launch. See LAUNCH_CHECKLIST.md.`
    : `\ncheck-launch: demo mode is on, so this is only a warning (${findings.length} item(s)). See LAUNCH_CHECKLIST.md.`
);
process.exit(mustFail ? 1 : 0);
