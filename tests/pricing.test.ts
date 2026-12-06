import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ALL_VERTICALS, type RatePackage } from '../src/types/mediaKit.ts';
import {
  defaultPackageId,
  estimateTotal,
  filterByVertical,
  formatMultiplier,
  packageIdAfterVerticalChange,
  packagesForVertical,
} from '../src/utils/pricing.ts';

const pkg = (id: string, verticalFit: string[]): RatePackage => ({
  id,
  name: id,
  verticalFit,
  startingPriceUsd: 1000,
  turnaroundDays: 5,
  deliverables: [],
  idealFor: '',
});

// Mirrors the demo data: reel fits everything, carousel skips hospitality,
// residency is the only hospitality-first package after reel.
const packages = [
  pkg('reel', ['all', 'beauty', 'fashion', 'hotels']),
  pkg('carousel', ['all', 'fashion', 'beauty']),
  pkg('residency', ['all', 'hotels', 'fashion']),
];

describe('filterByVertical', () => {
  const items = [
    { id: 1, vertical: 'beauty' },
    { id: 2, vertical: 'hotels' },
  ];
  it('returns everything for ALL_VERTICALS (as a copy)', () => {
    const result = filterByVertical(items, ALL_VERTICALS);
    assert.deepEqual(result, items);
    assert.notEqual(result, items);
  });
  it('filters by exact vertical id', () => {
    assert.deepEqual(filterByVertical(items, 'hotels'), [{ id: 2, vertical: 'hotels' }]);
    assert.deepEqual(filterByVertical(items, 'unknown'), []);
    assert.deepEqual(filterByVertical([], 'beauty'), []);
  });
});

describe('packagesForVertical / defaultPackageId', () => {
  it('filters by verticalFit', () => {
    assert.deepEqual(
      packagesForVertical(packages, 'hotels').map((p) => p.id),
      ['reel', 'residency']
    );
    assert.equal(packagesForVertical(packages, ALL_VERTICALS).length, 3);
  });
  it('defaults to the first fitting package, or "" when none', () => {
    assert.equal(defaultPackageId(packages, ALL_VERTICALS), 'reel');
    assert.equal(defaultPackageId(packages, 'nothing'), '');
    assert.equal(defaultPackageId([], ALL_VERTICALS), '');
  });
});

describe('packageIdAfterVerticalChange', () => {
  it('keeps an explicit choice that still fits', () => {
    assert.equal(packageIdAfterVerticalChange(packages, 'carousel', ALL_VERTICALS, 'fashion'), 'carousel');
  });
  it('replaces an explicit choice that no longer fits with the new default', () => {
    assert.equal(packageIdAfterVerticalChange(packages, 'carousel', ALL_VERTICALS, 'hotels'), 'reel');
  });
  it('lets an untouched default follow the new default (back to "all" is not a customisation)', () => {
    assert.equal(packageIdAfterVerticalChange(packages, 'reel', 'hotels', ALL_VERTICALS), 'reel');
    // "hotels" defaults to spa, "all" defaults to reel: an untouched spa must become reel.
    const hotelsFirst = [pkg('reel', ['all', 'beauty']), pkg('spa', ['all', 'hotels'])];
    assert.equal(packageIdAfterVerticalChange(hotelsFirst, 'spa', 'hotels', ALL_VERTICALS), 'reel');
    // ...whereas spa explicitly picked in "all" stays picked when moving to "hotels".
    assert.equal(packageIdAfterVerticalChange(hotelsFirst, 'spa', ALL_VERTICALS, 'hotels'), 'spa');
  });
  it('returns "" when nothing fits the new vertical', () => {
    assert.equal(packageIdAfterVerticalChange(packages, 'carousel', ALL_VERTICALS, 'nothing'), '');
  });
});

describe('estimateTotal / formatMultiplier', () => {
  it('multiplies and rounds to whole units', () => {
    assert.equal(estimateTotal(6500, 1.35, 1.25), 10969);
    assert.equal(estimateTotal(4800), 4800);
    assert.equal(estimateTotal(1000, 1, 1), 1000);
  });
  it('formats multipliers without trailing zeros', () => {
    assert.equal(formatMultiplier(1), '1x');
    assert.equal(formatMultiplier(1.35), '1.35x');
    assert.equal(formatMultiplier(1.5), '1.5x');
    assert.equal(formatMultiplier(1.333333), '1.33x');
  });
});
