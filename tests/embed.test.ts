import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clampEmbedHeight,
  cropEmbed,
  EMBED_MAX_HEIGHT,
  EMBED_MIN_HEIGHT,
  instagramEmbedSrc,
  kindLabel,
  parseMeasureMessage,
  shortInstagramUrl,
  wallItems,
} from '../src/embed/wall.ts';
import type { ContentWallItem } from '../src/types/mediaKit.ts';
import { parseInstagramUrl } from '../src/utils/instagram.ts';

const item = (over: Partial<ContentWallItem>): ContentWallItem => ({
  id: 'wall-1',
  image: '',
  imageAlt: '',
  instagramUrl: '',
  caption: '',
  ...over,
});

describe('wallItems', () => {
  it('skips blank rows (the editor default) and keeps order', () => {
    assert.deepEqual(wallItems([item({})]), []);
    assert.deepEqual(wallItems([item({ image: '   ', caption: 'only a caption' })]), []);
    const list = [
      item({ id: 'a', image: './images/a.jpg' }),
      item({ id: 'b' }),
      item({ id: 'c', instagramUrl: 'https://www.instagram.com/reel/Cabc12345/' }),
    ];
    assert.deepEqual(
      wallItems(list).map((e) => [e.kind, e.item.id]),
      [
        ['image', 'a'],
        ['instagram', 'c'],
      ]
    );
  });

  it('a valid Instagram link wins over an image; an invalid one falls back to the image', () => {
    const both = wallItems([item({ image: './images/a.jpg', instagramUrl: 'https://instagram.com/p/Cabc12345?igsh=x' })]);
    assert.equal(both[0].kind, 'instagram');
    if (both[0].kind === 'instagram') {
      assert.equal(both[0].link.canonicalUrl, 'https://www.instagram.com/p/Cabc12345/');
    }
    const bad = wallItems([item({ image: './images/a.jpg', instagramUrl: 'https://evil.example/p/Cabc12345/' })]);
    assert.deepEqual(bad.map((e) => e.kind), ['image']);
    assert.deepEqual(wallItems([item({ instagramUrl: '<blockquote class="instagram-media">' })]), []);
  });

  it('tolerates missing or malformed input', () => {
    assert.deepEqual(wallItems(undefined), []);
    assert.deepEqual(wallItems(null), []);
    assert.deepEqual(wallItems([null as unknown as ContentWallItem]), []);
  });
});

describe('Instagram embed helpers', () => {
  const reel = parseInstagramUrl('https://www.instagram.com/reel/Cabc12345/')!;
  const post = parseInstagramUrl('https://www.instagram.com/p/Cxyz98765/')!;

  it('labels and short links', () => {
    assert.equal(kindLabel('reel'), 'Reel');
    assert.equal(kindLabel('p'), 'Post');
    assert.equal(kindLabel('tv'), 'Video');
    assert.equal(kindLabel('reel', { post: 'Publicación', reel: 'Reel corto', video: 'Vídeo' }), 'Reel corto');
    assert.equal(shortInstagramUrl(reel), 'instagram.com/reel/Cabc12345');
  });

  it('embed src is always built from the parsed link on instagram.com', () => {
    assert.equal(instagramEmbedSrc(post), 'https://www.instagram.com/p/Cxyz98765/embed/captioned/');
    assert.equal(instagramEmbedSrc(post, false), 'https://www.instagram.com/p/Cxyz98765/embed/');
  });

  it('parseMeasureMessage reads JSON strings and objects, ignores everything else', () => {
    assert.equal(parseMeasureMessage('{"type":"MEASURE","details":{"height":812}}'), 812);
    assert.equal(parseMeasureMessage({ type: 'MEASURE', details: { height: '640' } }), 640);
    for (const bad of [
      'not json',
      '{"type":"OTHER","details":{"height":10}}',
      { type: 'MEASURE' },
      { type: 'MEASURE', details: { height: -5 } },
      { type: 'MEASURE', details: { height: 'tall' } },
      null,
      42,
      'x'.repeat(5000),
    ]) {
      assert.equal(parseMeasureMessage(bad), null, JSON.stringify(bad)?.slice(0, 40));
    }
  });

  it('cropEmbed keeps only the media, or nothing when the shape is implausible', () => {
    assert.deepEqual(cropEmbed(607, 400), { top: 54, height: 400 });
    assert.deepEqual(cropEmbed(707, 400), { top: 54, height: 500 });
    assert.equal(cropEmbed(300, 400), null);
    assert.equal(cropEmbed(1100, 326), null);
  });

  it('clampEmbedHeight keeps heights in 300..1100', () => {
    assert.equal(clampEmbedHeight(10), EMBED_MIN_HEIGHT);
    assert.equal(clampEmbedHeight(5000), EMBED_MAX_HEIGHT);
    assert.equal(clampEmbedHeight(640.6), 641);
    assert.equal(clampEmbedHeight(Number.NaN), EMBED_MIN_HEIGHT);
  });
});
