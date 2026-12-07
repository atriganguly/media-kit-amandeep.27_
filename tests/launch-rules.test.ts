import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { launchBlocks, launchFindings } from '../scripts/launch-rules.ts';

const run = (data: any) => launchFindings(JSON.stringify(data), data);

describe('launchFindings', () => {
  it('is empty for clean data', () => {
    const data = { meta: { demoMode: false }, brandPartners: [{ name: 'Acme' }] };
    assert.deepEqual(run(data), []);
    assert.equal(launchBlocks(data, run(data)), false);
  });

  it('flags demo mode first and only warns while it is on', () => {
    const data = { meta: { demoMode: true }, creator: { handle: '@elenavance' } };
    const f = run(data);
    assert.match(f[0].message, /demoMode is true/);
    assert.ok(f.some((x) => /Elena Vance/.test(x.message)));
    assert.equal(launchBlocks(data, f), false);
    assert.equal(launchBlocks(data, f, true), true);
  });

  it('blocks once demo mode is off and placeholders remain', () => {
    const data = { meta: { demoMode: false }, a: 'https://images.unsplash.com/x' };
    const f = run(data);
    assert.equal(f.length, 1);
    assert.equal(launchBlocks(data, f), true);
  });

  it('needs 3 demo partners to flag the roster', () => {
    const two = { brandPartners: [{ name: 'Velluto Skin Atelier' }, { name: 'Maison Albane' }] };
    assert.equal(run(two).filter((x) => /roster/.test(x.message)).length, 0);
    const three = { brandPartners: [{ name: 'Velluto Skin Atelier' }, { name: 'Maison Albane' }, { name: 'cèdre & lune' }] };
    assert.equal(run(three).filter((x) => /roster/.test(x.message)).length, 1);
  });

  it('gives every finding plain-language copy without jargon', () => {
    const data = {
      meta: { demoMode: true },
      x: 'unsplash.com Elena Vance +44 20 7946 0821 placeholder-owner Camille Laurent Maison Lumière Paris',
      brandPartners: ['VELLUTO SKIN ATELIER', 'MAISON ALBANE', 'CÈDRE & LUNE'].map((name) => ({ name })),
    };
    for (const f of run(data)) {
      assert.ok(f.friendly.length > 10);
      assert.doesNotMatch(f.friendly, /json|token|commit|branch|repo|meta\./i);
    }
  });
});
