import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isHttpUrl, safeHref } from '../src/utils/url.ts';
import { normalizeSiteUrl, resolveSiteUrl } from '../src/utils/siteUrl.ts';

describe('safeHref', () => {
  it('keeps http(s), mailto, tel and relative links', () => {
    for (const href of [
      'https://instagram.com/x',
      'http://example.com',
      'mailto:a@b.co',
      'tel:+15550100',
      './media-kit.pdf',
      'media-kit.pdf',
      '../x',
      '#main-content',
    ]) {
      assert.equal(safeHref(href), href);
    }
  });

  it('trims surrounding whitespace', () => {
    assert.equal(safeHref('  https://a.example/  '), 'https://a.example/');
  });

  it('rejects script-capable and obfuscated schemes', () => {
    for (const href of [
      'javascript:alert(1)',
      ' JavaScript:alert(1)',
      'java\tscript:alert(1)',
      'java\nscript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
    ]) {
      assert.equal(safeHref(href), '#', href);
    }
  });

  it('uses the fallback for empty or missing input', () => {
    assert.equal(safeHref(''), '#');
    assert.equal(safeHref(undefined, ''), '');
    assert.equal(safeHref('   ', 'x'), 'x');
  });
});

describe('isHttpUrl', () => {
  it('accepts only absolute http(s) URLs', () => {
    assert.equal(isHttpUrl('https://a.example'), true);
    assert.equal(isHttpUrl('http://a.example/x'), true);
    assert.equal(isHttpUrl('./a'), false);
    assert.equal(isHttpUrl('mailto:a@b.co'), false);
    assert.equal(isHttpUrl('javascript:alert(1)'), false);
    assert.equal(isHttpUrl(''), false);
  });
});

describe('normalizeSiteUrl', () => {
  it('normalises to exactly one trailing slash', () => {
    assert.equal(normalizeSiteUrl('https://a.example/kit'), 'https://a.example/kit/');
    assert.equal(normalizeSiteUrl('https://a.example/kit///'), 'https://a.example/kit/');
    assert.equal(normalizeSiteUrl('https://a.example'), 'https://a.example/');
  });

  it('skips empty and invalid candidates in order', () => {
    assert.equal(normalizeSiteUrl(undefined, '', 'https://b.example/x/'), 'https://b.example/x/');
    assert.equal(normalizeSiteUrl('not a url', 'https://b.example'), 'https://b.example/');
    assert.equal(normalizeSiteUrl('ftp://a.example', 'javascript:alert(1)'), null);
    assert.equal(normalizeSiteUrl(), null);
  });

  it('resolveSiteUrl falls back to the JSON value outside Vite', () => {
    assert.equal(resolveSiteUrl('https://c.example/kit'), 'https://c.example/kit/');
  });
});
