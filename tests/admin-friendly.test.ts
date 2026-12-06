import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { friendlyKey, friendlyPath } from '../src/admin/lib/friendly.ts';

const BANNED = [
  'json', 'token', 'commit', 'push', 'branch', 'repo', 'schema', 'array',
  'object', 'field', 'key', 'path', 'id', 'url', 'asset', 'deploy',
];

describe('friendlyKey', () => {
  it('turns list positions into 1-based numbers', () => {
    assert.equal(friendlyKey(0), '#1');
    assert.equal(friendlyKey(2), '#3');
  });

  it('maps known keys to plain labels', () => {
    assert.equal(friendlyKey('meta'), 'Page settings');
    assert.equal(friendlyKey('creator'), 'About you');
    assert.equal(friendlyKey('pricing'), 'Rates');
    assert.equal(friendlyKey('startingPriceUsd'), 'Starting price (USD)');
    assert.equal(friendlyKey('heroImage'), 'Cover photo');
    assert.equal(friendlyKey('instagramUrl'), 'Instagram link');
    assert.equal(friendlyKey('id'), "Short code (don't change)");
  });

  it('uses the parent key to pick between meanings', () => {
    assert.equal(friendlyKey('value', 'purchasingPowerSignals'), 'Figure');
    assert.equal(friendlyKey('value', 'headlineMetrics'), 'Number');
    assert.equal(friendlyKey('code', 'topCountries'), 'Country code');
  });

  it('falls back to sentence case for unknown keys', () => {
    assert.equal(friendlyKey('someNewThing'), 'Some new thing');
    assert.equal(friendlyKey('sourceUrl'), 'Source link');
    assert.equal(friendlyKey('bookingFeeUsd'), 'Booking fee (USD)');
    assert.equal(friendlyKey('packageId'), 'Package');
  });

  it('never returns banned developer words for known keys', () => {
    const samples = ['meta', 'creator', 'pricing', 'instagramUrl', 'canonicalPdfPath', 'label', 'other', 'verticalFit'];
    for (const key of samples) {
      const label = friendlyKey(key).toLowerCase();
      for (const word of BANNED) {
        assert.ok(!new RegExp(`\\b${word}\\b`).test(label), `"${label}" contains "${word}"`);
      }
    }
  });
});

describe('friendlyPath', () => {
  it('rewrites a data path inside a validation message', () => {
    assert.equal(
      friendlyPath('pricing.packages[0].startingPriceUsd must be a non-negative number.'),
      'Rates › Packages #1 › Starting price (USD) must be a non-negative number.',
    );
  });

  it('leaves quoted values alone and rewrites only the path around them', () => {
    assert.equal(
      friendlyPath('Value "meta.lastUpdated" for meta.lastUpdated is not allowed.'),
      'Value "meta.lastUpdated" for Page settings › Last updated is not allowed.',
    );
  });

  it('leaves messages with no data path unchanged', () => {
    const msg = 'Something went wrong, please try again.';
    assert.equal(friendlyPath(msg), msg);
  });

  it('leaves web addresses and email addresses alone', () => {
    const msg = 'See https://example.com/press.html or write to hi@atri.dev.';
    assert.equal(friendlyPath(msg), msg);
  });
});
