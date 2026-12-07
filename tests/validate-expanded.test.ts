import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { demoStrings, launchBlocks, launchFindings } from '../scripts/launch-rules.ts';
import { validateKit } from '../scripts/validate-kit.ts';
import { EMPTY_EXPANDED } from '../src/data/expanded.ts';
import { TEMPLATE_METAS } from '../src/templates/meta.ts';

// A fixed sample kit, not the live content: publishing from the editor must never fail a test.
const raw = readFileSync(new URL('../src/templates/editorial/demo.json', import.meta.url), 'utf-8');
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
// Every local image "exists" except names containing "missing".
const opts = { fileExists: (rel: string) => !rel.includes('missing') };
const run = (mutate: (ex: any, d: any) => void) => {
  const d = JSON.parse(raw);
  d.expanded = clone(EMPTY_EXPANDED);
  mutate(d.expanded, d);
  return validateKit(d, opts);
};
const has = (list: string[], fragment: string) =>
  assert.ok(list.some((m) => m.includes(fragment)), `expected "${fragment}" in:\n${list.join('\n')}`);

describe('validateKit: extra pages (expanded)', () => {
  it('accepts the blank defaults and a missing block', () => {
    assert.deepEqual(run(() => {}).errors, []);
    const d = JSON.parse(raw);
    delete d.expanded;
    assert.deepEqual(validateKit(d, opts).errors, []);
  });

  it('accepts emptied lists (blank items and empty lists are hidden, not errors)', () => {
    const r = run((ex) => {
      for (const key of Object.keys(ex)) if (Array.isArray(ex[key])) ex[key] = [];
    });
    assert.deepEqual(r.errors, []);
  });

  it('accepts valid Instagram links and rejects anything else', () => {
    assert.deepEqual(
      run((ex) => {
        ex.contentWall[0].instagramUrl = 'https://www.instagram.com/reel/DA1b2C3d4E5/?igsh=x';
      }).errors,
      [],
    );
    for (const bad of ['https://www.tiktok.com/@a/video/1', '<blockquote class="instagram-media"></blockquote>', 'https://www.instagram.com/someone/']) {
      has(
        run((ex) => {
          ex.contentWall[0].instagramUrl = bad;
        }).errors,
        'expanded.contentWall[0].instagramUrl',
      );
    }
  });

  it('checks photos in the content wall and testimonials like every other photo', () => {
    const r = run((ex) => {
      ex.contentWall[0].image = './images/missing-wall.jpg';
      ex.testimonials[0].avatar = 'images/missing-face.jpg';
    });
    has(r.errors, 'expanded.contentWall[0].image');
    has(r.errors, 'expanded.testimonials[0].avatar');
    has(run((ex) => (ex.contentWall[0].image = '/images/a.jpg')).errors, 'root-absolute');
    assert.deepEqual(run((ex) => (ex.contentWall[0].image = 'images/ok.jpg')).errors, []);
  });

  it('checks photos outside the old fixed list (brand logos, any block)', () => {
    const r = run((_ex, d) => {
      d.brandPartners[0].logoUrl = './images/missing-logo.png';
    });
    has(r.errors, 'brandPartners[0].logoUrl');
  });

  it('requires unique, non-empty short codes in lists that have them', () => {
    const r = run((ex) => {
      ex.contentWall.push({ ...ex.contentWall[0] });
      ex.testimonials[0].id = '';
    });
    has(r.errors, 'expanded.contentWall: duplicate id');
    has(r.errors, 'expanded.testimonials[0].id');
  });

  it('rejects wrong types', () => {
    has(run((ex) => (ex.storyHeadline = 5)).errors, 'expanded.storyHeadline');
    has(run((ex) => (ex.storyParagraphs = [1])).errors, 'expanded.storyParagraphs');
    has(run((ex) => (ex.growth = [{ label: 'Jan', value: '12' }])).errors, 'expanded.growth[0]');
    has(run((ex) => (ex.faqs = [{ question: 'Q' }])).errors, 'expanded.faqs[0].answer');
    has(run((_ex, d) => (d.expanded = [])).errors, 'expanded must be');
  });

  it('warns about content that will be hidden or is incomplete', () => {
    has(run((ex) => (ex.contentWall[0].caption = 'Hi')).warnings, 'no photo or Instagram link');
    has(run((ex) => (ex.testimonials[0].quote = 'Lovely')).warnings, 'no name or brand');
  });
});

describe('launch rules: sample content of every design', () => {
  it('derives persona, contact and extra-page strings from each sample kit', () => {
    for (const t of TEMPLATE_METAS) {
      const strings = demoStrings(t.demo);
      for (const v of [t.demo.creator.fullName, t.demo.creator.handle, t.demo.contact.bookingEmail, t.demo.contact.phoneDisplay]) {
        if (v.trim().length >= 4) assert.ok(strings.includes(v.trim()), `${t.id}: ${v}`);
      }
      for (const tm of t.demo.expanded?.testimonials ?? []) {
        if (tm.name.trim().length >= 4) assert.ok(strings.includes(tm.name.trim()), `${t.id}: ${tm.name}`);
      }
    }
  });

  it('flags a kit that kept only a sample testimonial', () => {
    const t = TEMPLATE_METAS.find((m) => (m.demo.expanded?.testimonials ?? []).some((x) => x.name.trim()));
    assert.ok(t, 'a sample kit with testimonials exists');
    const d = JSON.parse(raw);
    d.meta.demoMode = false;
    d.expanded = clone(EMPTY_EXPANDED);
    d.expanded.testimonials[0] = clone(t.demo.expanded!.testimonials[0]);
    const f = launchFindings(JSON.stringify(d), d);
    assert.equal(launchBlocks(d, f), true);
  });

  it('flags three partners from any one design’s sample roster', () => {
    for (const t of TEMPLATE_METAS) {
      const names = t.demo.brandPartners.slice(0, 3).map((p) => ({ name: p.name }));
      if (names.length < 3) continue;
      const f = launchFindings(JSON.stringify({ brandPartners: names }), { brandPartners: names });
      assert.ok(f.some((x) => /brand-partner roster/.test(x.message)), t.id);
    }
  });
});
