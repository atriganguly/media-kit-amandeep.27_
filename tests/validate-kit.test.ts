import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateKit, type ValidateOptions } from '../scripts/validate-kit.ts';

// Rules are tested on a fixed sample kit; only the first check below reads the live content.
const raw = readFileSync(new URL('../src/templates/editorial/demo.json', import.meta.url), 'utf-8');
const shipped = readFileSync(new URL('../src/data/kit.data.json', import.meta.url), 'utf-8');
const publicDir = fileURLToPath(new URL('../public/', import.meta.url));

const fresh = () => JSON.parse(raw);
const noFiles: ValidateOptions = { fileExists: () => false };
const run = (mutate: (d: any) => void, opts: ValidateOptions = noFiles) => {
  const data = fresh();
  mutate(data);
  return validateKit(data, opts);
};
const hasError = (errors: string[], fragment: string) =>
  assert.ok(
    errors.some((e) => e.includes(fragment)),
    `expected an error containing "${fragment}", got:\n${errors.join('\n')}`
  );

describe('validateKit on the shipped kit.data.json', () => {
  it('has no errors', () => {
    const { errors } = validateKit(JSON.parse(shipped), {
      fileExists: (rel) => existsSync(publicDir + rel),
    });
    assert.deepEqual(errors, []);
  });
});

describe('validateKit rules', () => {
  it('rejects non-objects', () => {
    assert.equal(validateKit(null, noFiles).errors.length, 1);
    assert.equal(validateKit([], noFiles).errors.length, 1);
  });

  it('flags duplicate and missing ids', () => {
    hasError(run((d) => d.caseStudies.push({ ...d.caseStudies[0] })).errors, `duplicate id "${fresh().caseStudies[0].id}"`);
    hasError(run((d) => (d.pricing.packages[1].id = d.pricing.packages[0].id)).errors, 'pricing.packages: duplicate');
    hasError(run((d) => (d.verticals[1].id = '')).errors, 'verticals[1].id must be a non-empty string');
    hasError(run((d) => (d.headlineMetrics[0].id = d.headlineMetrics[1].id)).errors, 'headlineMetrics: duplicate');
  });

  it('flags unknown vertical references', () => {
    hasError(run((d) => (d.caseStudies[0].vertical = 'beauty')).errors, 'unknown vertical "beauty"');
    hasError(run((d) => (d.brandPartners[0].vertical = 'nope')).errors, 'brandPartners[0].vertical');
    hasError(run((d) => d.pricing.packages[0].verticalFit.push('typo')).errors, `verticalFit[${fresh().pricing.packages[0].verticalFit.length}]`);
  });

  it('requires the reserved "all" vertical when filters exist, but allows zero verticals', () => {
    hasError(run((d) => d.verticals.shift()).errors, 'no "all" entry');
    const empty = run((d) => {
      d.verticals = [];
      d.caseStudies.forEach((cs: any) => (cs.vertical = 'all'));
      d.brandPartners.forEach((p: any) => (p.vertical = 'all'));
      d.pricing.packages.forEach((p: any) => (p.verticalFit = ['all']));
    });
    assert.deepEqual(empty.errors.filter((e) => e.includes('vertical')), []);
  });

  it('warns when a filter vertical has no rate package', () => {
    const filter: string = fresh().verticals[1].id;
    const { warnings } = run((d) =>
      d.pricing.packages.forEach(
        (p: any) => (p.verticalFit = p.verticalFit.filter((v: string) => v !== filter))
      )
    );
    assert.ok(warnings.some((w) => w.includes(`"${filter}"`)));
  });

  it('checks percentages', () => {
    hasError(run((d) => (d.audience.genderSplit.male = 30)).errors, 'should add up to 100');
    hasError(run((d) => (d.audience.ageBrackets[0].percentage = -1)).errors, 'ageBrackets[0].percentage');
    hasError(run((d) => (d.audience.topCountries[0].percentage = 150)).errors, 'topCountries[0].percentage');
    hasError(run((d) => (d.audience.topCountries[0].percentage = 90)).errors, 'more than 100');
    hasError(run((d) => (d.audience.ageBrackets[0].percentage = '14')).errors, 'from 0 to 100');
  });

  it('checks prices and multipliers', () => {
    hasError(run((d) => (d.pricing.packages[0].startingPriceUsd = -1)).errors, 'startingPriceUsd');
    hasError(run((d) => (d.pricing.usageRightsMultipliers[0].multiplier = 0)).errors, 'positive number');
    assert.ok(run((d) => (d.pricing.exclusivityMultipliers = [])).warnings.some((w) => w.includes('exclusivity')));
  });

  it('checks URLs', () => {
    hasError(run((d) => (d.meta.liveUrl = 'atriganguly.github.io/x')).errors, 'meta.liveUrl');
    hasError(run((d) => (d.creator.instagramUrl = 'javascript:alert(1)')).errors, 'creator.instagramUrl');
    hasError(run((d) => (d.pricing.remoteFlagUrl = 'ftp://x')).errors, 'pricing.remoteFlagUrl');
    assert.deepEqual(run((d) => (d.pricing.remoteFlagUrl = '')).errors, []);
    hasError(run((d) => (d.meta.canonicalPdfPath = '/media-kit.pdf')).errors, 'root-absolute');
    hasError(run((d) => (d.meta.pdfFileName = 'a/b.pdf')).errors, 'pdfFileName');
  });

  it('requires local images to exist in public/', () => {
    hasError(run((d) => (d.creator.heroPortraitUrl = './images/missing.jpg')).errors, 'does not exist in public/');
    hasError(run((d) => (d.caseStudies[0].heroImage = '/images/a.jpg')).errors, 'root-absolute');
    hasError(run((d) => (d.caseStudies[0].heroImage = '../secret.jpg')).errors, 'does not exist');
    const seen: string[] = [];
    const ok = run((d) => (d.creator.heroPortraitUrl = './images/portrait%20one.jpg?v=2'), {
      fileExists: (rel) => (seen.push(rel), true),
    });
    assert.deepEqual(ok.errors, []);
    assert.deepEqual(seen, ['images/portrait one.jpg']);
  });

  it('checks contact emails and required names', () => {
    hasError(run((d) => (d.contact.bookingEmail = 'not-an-email')).errors, 'contact.bookingEmail');
    hasError(run((d) => (d.creator.fullName = ' ')).errors, 'creator.fullName');
  });

  it('survives missing sections without throwing', () => {
    const { errors } = validateKit({ meta: {} }, noFiles);
    assert.ok(errors.length > 0);
  });
});
