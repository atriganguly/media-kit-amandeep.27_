import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createGitHubClient, GitHubError, utf8ToBase64, type FetchLike } from '../src/admin/lib/github.ts';
import { fitWithin, outputTypeFor, publishedImageName } from '../src/admin/lib/images.ts';
import { liveHasNewerChanges, parseDraft } from '../src/admin/lib/publishGuard.ts';
import { normalizeKit } from '../src/admin/lib/templates.ts';

const kit = (name: string, city = 'Pune') => normalizeKit({ meta: {}, creator: { name, city } });
const text = (doc: unknown) => `${JSON.stringify(doc, null, 2)}\n`;

describe('liveHasNewerChanges', () => {
  it('allows publishing when the site is still what the draft started from', () => {
    assert.equal(liveHasNewerChanges(kit('A'), text(kit('A')), kit('Mine')), false);
  });

  it('flags changes made elsewhere after the draft started', () => {
    assert.equal(liveHasNewerChanges(kit('A'), text(kit('A', 'Delhi')), kit('Mine')), true);
  });

  it('ignores key order', () => {
    const reordered = '{"creator":{"city":"Pune","name":"A"},"meta":{}}';
    assert.equal(liveHasNewerChanges(kit('A'), reordered, kit('Mine')), false);
  });

  it('is quiet when the site already matches the draft', () => {
    assert.equal(liveHasNewerChanges(kit('A'), text(kit('B')), kit('B')), false);
  });

  it('asks when the starting point is unknown or the live file is unreadable', () => {
    assert.equal(liveHasNewerChanges(null, text(kit('A')), kit('Mine')), true);
    assert.equal(liveHasNewerChanges(kit('A'), '{oops', kit('Mine')), true);
  });
});

describe('parseDraft', () => {
  it('reads a draft with its starting point', () => {
    const draft = parseDraft(JSON.stringify({ doc: kit('Mine'), base: kit('A') }));
    assert.deepEqual(draft, { doc: kit('Mine'), base: kit('A') });
  });

  it('reads an older draft that was just the kit', () => {
    assert.deepEqual(parseDraft(JSON.stringify(kit('Mine'))), { doc: kit('Mine'), base: null });
  });

  it('rejects junk', () => {
    assert.equal(parseDraft('{oops'), null);
    assert.equal(parseDraft('[1]'), null);
  });
});

describe('commit with an expected file', () => {
  it('writes nothing when the file changed on the branch', async () => {
    const methods: string[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      methods.push(init?.method ?? 'GET');
      const body = url.includes('/contents/')
        ? { content: utf8ToBase64('newer'), sha: 's' }
        : url.includes('/git/ref/')
          ? { object: { sha: 'head1' } }
          : { tree: { sha: 't' } };
      return { ok: true, status: 200, json: async () => body };
    };
    const client = createGitHubClient('t0ken', { owner: 'a', repo: 'b', branch: 'main' }, fetchImpl);
    await assert.rejects(
      client.commit({
        message: 'm',
        upserts: [{ path: 'src/data/kit.data.json', contentBase64: 'e30=' }],
        deletions: [],
        expect: { path: 'src/data/kit.data.json', text: 'older' },
      }),
      (err: unknown) => err instanceof GitHubError && err.status === 409,
    );
    assert.deepEqual([...new Set(methods)], ['GET']);
  });
});

describe('published photos', () => {
  it('shrinks to the longest side and never enlarges', () => {
    assert.deepEqual(fitWithin(4000, 3000, 2000), { width: 2000, height: 1500 });
    assert.deepEqual(fitWithin(800, 600, 2000), { width: 800, height: 600 });
  });

  it('saves AVIF as WebP', () => {
    assert.equal(outputTypeFor('image/avif'), 'image/webp');
    assert.equal(outputTypeFor('image/png'), 'image/png');
  });

  it('names photos by contents and real format', () => {
    assert.equal(publishedImageName('IMG 0001.JPEG', 'image/jpeg', 'ab12cd34'), 'img-0001-ab12cd34.jpg');
    assert.equal(publishedImageName('a.avif', 'image/png', 'ff'), 'a-ff.png');
    assert.ok(publishedImageName(`${'x'.repeat(200)}.png`, 'image/png', 'ab12cd34').endsWith('-ab12cd34.png'));
  });
});
