// Editor safety: new list items, draft/kit normalisation, and image references.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateKit } from '../scripts/validate-kit.ts';
import { findImageReferences, isImageRefTo } from '../src/admin/lib/images.ts';
import {
  appendTo,
  findItemSample,
  isImageField,
  isLongTextPath,
  newListItem,
  setAt,
  uniqueItemId,
  type Json,
} from '../src/admin/lib/jsonTree.ts';
import { friendlyKey } from '../src/admin/lib/friendly.ts';
import { keepNewerShape, normalizeKit } from '../src/admin/lib/templates.ts';
import { EMPTY_EXPANDED } from '../src/data/expanded.ts';
import { getTemplateMeta, TEMPLATE_METAS } from '../src/templates/meta.ts';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const opts = { fileExists: (rel: string) => existsSync(publicDir + rel) };
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
// A fixed sample kit, not the live content: publishing from the editor must never fail a test.
const kit = (): any => JSON.parse(readFileSync(new URL('../src/templates/editorial/demo.json', import.meta.url), 'utf-8'));
const SAMPLES: Json[] = [{ expanded: EMPTY_EXPANDED } as unknown as Json, ...TEMPLATE_METAS.map((t) => clone(t.demo) as unknown as Json)];

describe('newListItem ("Add another")', () => {
  it('shapes the item like the list’s first item, with a fresh short code', () => {
    const doc: any = clone(getTemplateMeta('editorial').demo);
    const item: any = newListItem(doc, ['caseStudies'], SAMPLES);
    assert.equal(typeof item, 'object');
    assert.deepEqual(Object.keys(item), Object.keys(doc.caseStudies[0]));
    assert.notEqual(item.id, '');
    assert.ok(!doc.caseStudies.some((c: any) => c.id === item.id), 'id is unique');
  });

  it('works on an emptied list by borrowing the shape from the published kit or a sample', () => {
    let doc: any = clone(getTemplateMeta('editorial').demo);
    doc = setAt(doc, ['caseStudies'], []);
    doc = setAt(doc, ['pricing', 'packages'], []);
    const cs: any = newListItem(doc, ['caseStudies'], SAMPLES);
    const pkg: any = newListItem(doc, ['pricing', 'packages'], SAMPLES);
    assert.equal(typeof cs, 'object', 'not a bare text line');
    assert.ok('heroImage' in cs && 'metrics' in cs);
    assert.ok('startingPriceUsd' in pkg && pkg.startingPriceUsd === 0);
    assert.match(cs.id, /^case-study-1$/);
  });

  it('works on nested lists of a new item (e.g. a new campaign’s metrics)', () => {
    let doc: any = clone(getTemplateMeta('editorial').demo);
    doc = appendTo(doc, ['caseStudies'], newListItem(doc, ['caseStudies'], SAMPLES));
    const last = doc.caseStudies.length - 1;
    assert.deepEqual(doc.caseStudies[last].metrics, []);
    const metric: any = newListItem(doc, ['caseStudies', last, 'metrics'], SAMPLES);
    assert.equal(typeof metric, 'object');
    assert.deepEqual(Object.keys(metric).sort(), Object.keys(doc.caseStudies[0].metrics[0]).sort());
  });

  it('works for the extra pages and for design blocks when emptied', () => {
    let doc: any = normalizeKit(clone(getTemplateMeta('bold').demo) as unknown as Json);
    doc = setAt(doc, ['expanded', 'testimonials'], []);
    doc = setAt(doc, ['templateData', 'bold', 'highlights'], []);
    const t: any = newListItem(doc, ['expanded', 'testimonials'], SAMPLES);
    assert.deepEqual(Object.keys(t).sort(), ['avatar', 'brand', 'id', 'name', 'quote', 'role']);
    assert.equal(t.id, 'testimonial-1');
    const h: any = newListItem(doc, ['templateData', 'bold', 'highlights'], SAMPLES);
    assert.deepEqual(h, { title: '', text: '' });
  });

  it('keeps the kit valid after adding to every list', () => {
    let doc: any = normalizeKit(clone(getTemplateMeta('maison').demo) as unknown as Json);
    for (const path of [['expanded', 'contentWall'], ['expanded', 'extendedMetrics'], ['expanded', 'growth'], ['expanded', 'faqs']]) {
      doc = appendTo(doc, path, newListItem(doc, path, SAMPLES));
    }
    assert.deepEqual(validateKit(doc, opts).errors, []);
  });

  it('falls back to plain text only when no example exists anywhere', () => {
    assert.equal(newListItem({ things: [] }, ['things'], SAMPLES), '');
    assert.equal(findItemSample({ things: [] }, ['things'], []), undefined);
  });

  it('uniqueItemId follows the existing pattern and skips taken codes', () => {
    assert.equal(uniqueItemId([{ id: 'metric-1' }, { id: 'metric-2' }], ['x']), 'metric-3');
    assert.equal(uniqueItemId([{ id: 'pkg-3' }], ['packages']), 'pkg-2');
    assert.equal(uniqueItemId([{ id: 'reel-2' }, { id: 'reel-3' }], ['x']), 'reel-4');
    assert.equal(uniqueItemId([], ['usageRightsMultipliers']), 'usage-rights-multiplier-1');
    assert.equal(uniqueItemId([], ['caseStudies']), 'case-study-1');
  });
});

describe('text boxes', () => {
  it('picks a multi-line box by the kind of text, not its current length', () => {
    assert.equal(isLongTextPath(['creator', 'bio']), true);
    assert.equal(isLongTextPath(['expanded', 'storyParagraphs', 2]), true);
    assert.equal(isLongTextPath(['expanded', 'testimonials', 0, 'quote']), true);
    assert.equal(isLongTextPath(['creator', 'fullName']), false);
    assert.equal(isLongTextPath(['expanded', 'contentWall', 0, 'instagramUrl']), false);
  });

  it('treats testimonial photos and content wall photos as photos', () => {
    assert.equal(isImageField(['expanded', 'testimonials', 0, 'avatar']), true);
    assert.equal(isImageField(['expanded', 'contentWall', 0, 'image']), true);
  });
});

describe('normalizeKit (older kits and drafts)', () => {
  it('adds the extra pages and the active design’s fields without changing anything else', () => {
    const doc: any = clone(getTemplateMeta('bold').demo);
    delete doc.expanded;
    delete doc.templateData;
    const out: any = normalizeKit(doc);
    assert.deepEqual(out.expanded, EMPTY_EXPANDED);
    assert.ok(out.templateData.bold);
    assert.deepEqual(out.creator, doc.creator);
    const keys = Object.keys(out);
    assert.equal(keys.indexOf('expanded'), keys.indexOf('pricing') - 1, 'extra pages sit before rates');
    assert.equal(doc.expanded, undefined, 'input is not mutated');
  });

  it('fills missing pieces inside an existing block and its items, keeping values', () => {
    const doc: any = kit();
    doc.expanded = { storyHeadline: 'Mine', testimonials: [{ quote: 'Great', name: 'Ana' }] };
    const out: any = normalizeKit(doc);
    assert.equal(out.expanded.storyHeadline, 'Mine');
    assert.deepEqual(out.expanded.faqs, EMPTY_EXPANDED.faqs);
    assert.deepEqual(out.expanded.testimonials[0], { quote: 'Great', name: 'Ana', id: '', role: '', brand: '', avatar: '' });
  });

  it('is a no-op on every sample kit', () => {
    for (const t of TEMPLATE_METAS) {
      if (!t.demo.expanded) continue;
      assert.deepEqual(normalizeKit(clone(t.demo) as unknown as Json), clone(t.demo), t.id);
    }
  });

  it('produces kits that validate', () => {
    const doc: any = kit();
    delete doc.expanded;
    assert.deepEqual(validateKit(normalizeKit(doc), opts).errors, []);
  });
});

describe('keepNewerShape (publishing an older draft)', () => {
  it('keeps sections the live file has that the draft lacks, and never overrides the draft', () => {
    const live: any = kit();
    live.meta.palette = 'claret';
    live.futureBlock = { a: 1 };
    const draft: any = kit();
    draft.creator.fullName = 'Draft Name';
    const out: any = keepNewerShape(draft, live);
    assert.equal(out.creator.fullName, 'Draft Name');
    assert.equal(out.meta.palette, 'claret');
    assert.deepEqual(out.futureBlock, { a: 1 });
  });
});

describe('image references', () => {
  it('counts both ./images/x and images/x as uses of the same photo', () => {
    const doc = { a: './images/me.jpg', b: 'images/me.jpg', c: 'images/me.jpg?v=2', d: './images/other.jpg' };
    assert.deepEqual(findImageReferences(doc, 'me.jpg'), [['a'], ['b'], ['c']]);
    assert.equal(isImageRefTo('https://x.example/images/me.jpg', 'me.jpg'), false);
  });

  it('finds photos used by the extra pages', () => {
    const doc: any = kit();
    doc.expanded = clone(EMPTY_EXPANDED);
    doc.expanded.contentWall[0].image = 'images/wall.jpg';
    doc.expanded.testimonials[0].avatar = './images/wall.jpg';
    assert.equal(findImageReferences(doc, 'wall.jpg').length, 2);
  });
});

describe('extra page labels', () => {
  const BANNED = ['json', 'token', 'commit', 'push', 'branch', 'repo', 'schema', 'array', 'object', 'field', 'key', 'path', 'id', 'url', 'asset', 'deploy'];
  it('has a plain label for every extra page key', () => {
    const keys = new Set<string>(['expanded', 'palette']);
    const walk = (node: unknown, parent: string) => {
      if (Array.isArray(node)) node.forEach((n) => walk(n, parent));
      else if (node && typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) {
          keys.add(`${parent}.${k}`);
          walk(v, k);
        }
      }
    };
    walk(EMPTY_EXPANDED, 'expanded');
    for (const entry of keys) {
      const [parent, key] = entry.includes('.') ? entry.split('.') : [undefined, entry];
      const label = friendlyKey(key, parent);
      if (key === 'id') continue;
      assert.ok(label.length > 2, entry);
      for (const word of BANNED) assert.doesNotMatch(label.toLowerCase(), new RegExp(`\\b${word}\\b`), `${entry}: "${label}"`);
    }
    assert.equal(
      friendlyKey('instagramUrl', 'contentWall'),
      'Instagram post or reel link — visitors tap the tile to watch it on your page. A photo here is its cover (optional)',
    );
    assert.equal(friendlyKey('palette', 'meta'), 'Colour palette');
  });
});
