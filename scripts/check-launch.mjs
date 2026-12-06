// Pre-launch guard: detects demo/placeholder content in src/data/kit.data.json.
//   node scripts/check-launch.mjs            -> warn while meta.demoMode is true, fail once it is false
//   node scripts/check-launch.mjs --strict   -> always fail when markers are found
// Data integrity (ids, references, local images) is checked separately by `npm run check:data`.
import { readFileSync } from 'node:fs';
import { launchBlocks, launchFindings } from './launch-rules.ts';

const file = new URL('../src/data/kit.data.json', import.meta.url);
const raw = readFileSync(file, 'utf-8');
const data = JSON.parse(raw);
const strict = process.argv.includes('--strict');
const inCi = process.env.GITHUB_ACTIONS === 'true';

const findings = launchFindings(raw, data).map((f) => f.message);
const mustFail = launchBlocks(data, findings, strict);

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
