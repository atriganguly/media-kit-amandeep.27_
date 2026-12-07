import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isInstagramUrl, parseInstagramUrl } from '../src/utils/instagram.ts';

describe('parseInstagramUrl', () => {
  it('accepts post, reel and tv links and builds canonical + embed links', () => {
    assert.deepEqual(parseInstagramUrl('https://www.instagram.com/p/C4bXyZ12AbC/'), {
      kind: 'p',
      code: 'C4bXyZ12AbC',
      canonicalUrl: 'https://www.instagram.com/p/C4bXyZ12AbC/',
      embedUrl: 'https://www.instagram.com/p/C4bXyZ12AbC/embed/captioned/',
    });
    assert.equal(parseInstagramUrl('https://www.instagram.com/reel/DA1b2C3d4E5/')?.kind, 'reel');
    assert.equal(parseInstagramUrl('https://www.instagram.com/tv/B_x-y_z1234/')?.kind, 'tv');
  });

  it('normalises "reels", a bare host, a missing slash and letter case of the path', () => {
    const r = parseInstagramUrl('https://instagram.com/reels/DA1b2C3d4E5');
    assert.equal(r?.kind, 'reel');
    assert.equal(r?.canonicalUrl, 'https://www.instagram.com/reel/DA1b2C3d4E5/');
    assert.equal(parseInstagramUrl('https://WWW.Instagram.com/P/C4bXyZ12AbC/')?.kind, 'p');
  });

  it('keeps the code case-sensitive', () => {
    assert.equal(parseInstagramUrl('https://www.instagram.com/p/AbCdEf12345/')?.code, 'AbCdEf12345');
  });

  it('accepts a username prefix and drops it', () => {
    const r = parseInstagramUrl('https://www.instagram.com/some.creator_1/p/C4bXyZ12AbC/');
    assert.equal(r?.canonicalUrl, 'https://www.instagram.com/p/C4bXyZ12AbC/');
    assert.equal(parseInstagramUrl('https://www.instagram.com/some.creator/reel/DA1b2C3d4E5/')?.kind, 'reel');
  });

  it('strips query strings and hashes, and trims spaces', () => {
    const r = parseInstagramUrl('  https://www.instagram.com/p/C4bXyZ12AbC/?utm_source=ig_web_copy_link&igsh=abc#x  ');
    assert.equal(r?.canonicalUrl, 'https://www.instagram.com/p/C4bXyZ12AbC/');
    assert.equal(r?.embedUrl, 'https://www.instagram.com/p/C4bXyZ12AbC/embed/captioned/');
  });

  it('rejects everything else', () => {
    const bad = [
      '',
      '   ',
      'http://www.instagram.com/p/C4bXyZ12AbC/', // not https
      'https://instagram.com.evil.example/p/C4bXyZ12AbC/',
      'https://evil.example/instagram.com/p/C4bXyZ12AbC/',
      'https://m.instagram.com/p/C4bXyZ12AbC/',
      'https://www.instagram.com/someone/', // profile
      'https://www.instagram.com/stories/someone/1234567890/',
      'https://www.instagram.com/p/', // no code
      'https://www.instagram.com/p/C4bXyZ12AbC/embed/', // embed URL, not a post link
      'https://www.instagram.com/p/C4b%3CscriptZ/',
      'https://www.instagram.com/p/abc/', // too short to be a code
      'https://user:pass@www.instagram.com/p/C4bXyZ12AbC/',
      'https://www.instagram.com:8443/p/C4bXyZ12AbC/',
      'javascript:alert(1)//www.instagram.com/p/C4bXyZ12AbC/',
      'www.instagram.com/p/C4bXyZ12AbC/', // no scheme
      '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/C4bXyZ12AbC/"></blockquote>',
      '<iframe src="https://www.instagram.com/p/C4bXyZ12AbC/embed"></iframe>',
      'https://www.instagram.com/p/C4bXyZ12AbC/ https://www.instagram.com/p/D4bXyZ12AbC/',
      'https://www.instagram.com/a/b/p/C4bXyZ12AbC/',
    ];
    for (const url of bad) assert.equal(parseInstagramUrl(url), null, url);
    for (const v of [null, undefined, 42, {}, ['https://www.instagram.com/p/C4bXyZ12AbC/']]) {
      assert.equal(parseInstagramUrl(v), null);
    }
  });

  it('isInstagramUrl mirrors parseInstagramUrl', () => {
    assert.equal(isInstagramUrl('https://www.instagram.com/p/C4bXyZ12AbC/'), true);
    assert.equal(isInstagramUrl('https://example.com/p/C4bXyZ12AbC/'), false);
  });
});
