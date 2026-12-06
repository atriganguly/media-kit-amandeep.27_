// Data integrity check for src/data/kit.data.json (see validate-kit.ts for the rules).
//   node scripts/check-data.ts   -> exits 1 on errors; warnings never fail
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateKit } from './validate-kit.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataFile = path.join(root, 'src', 'data', 'kit.data.json');
const publicDir = path.join(root, 'public');
const inCi = process.env.GITHUB_ACTIONS === 'true';
const annotationFile = 'src/data/kit.data.json';

let data: unknown;
try {
  data = JSON.parse(readFileSync(dataFile, 'utf-8'));
} catch (err) {
  console.error(`check-data: cannot read ${annotationFile}: ${(err as Error).message}`);
  process.exit(1);
}

const { errors, warnings } = validateKit(data, {
  fileExists: (rel) => {
    const resolved = path.resolve(publicDir, rel);
    return resolved.startsWith(publicDir + path.sep) && existsSync(resolved);
  },
});

const report = (level: 'error' | 'warning', msg: string) =>
  console.log(inCi ? `::${level} file=${annotationFile}::${msg}` : `${level === 'error' ? 'ERROR' : 'warn '} ${msg}`);

warnings.forEach((msg) => report('warning', msg));
errors.forEach((msg) => report('error', msg));

if (errors.length > 0) {
  console.log(`\ncheck-data: ${errors.length} error(s), ${warnings.length} warning(s) in ${annotationFile}.`);
  process.exit(1);
}
console.log(`check-data: ${annotationFile} OK (${warnings.length} warning(s)).`);
