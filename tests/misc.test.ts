import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clampPercent, stackSegments } from '../src/utils/percent.ts';
import { isUsableRemoteFlagUrl, parseRatesParam, parseRemoteFlag } from '../src/utils/rateFlags.ts';

describe('clampPercent', () => {
  it('clamps to 0..100 and zeroes non-finite input', () => {
    assert.equal(clampPercent(42), 42);
    assert.equal(clampPercent(-5), 0);
    assert.equal(clampPercent(140), 100);
    assert.equal(clampPercent(Number.NaN), 0);
    assert.equal(clampPercent(Number.POSITIVE_INFINITY), 0);
  });
});

describe('stackSegments', () => {
  it('lays segments end to end', () => {
    assert.deepEqual(stackSegments([79, 19, 2]), [
      { x: 0, width: 79 },
      { x: 79, width: 19 },
      { x: 98, width: 2 },
    ]);
  });
  it('never overflows the 100-unit track', () => {
    assert.deepEqual(stackSegments([80, 30, 10]), [
      { x: 0, width: 80 },
      { x: 80, width: 20 },
      { x: 100, width: 0 },
    ]);
    assert.deepEqual(stackSegments([-10, 50]), [
      { x: 0, width: 0 },
      { x: 0, width: 50 },
    ]);
  });
});

describe('parseRatesParam', () => {
  it('reads only the exact strings true/false', () => {
    assert.equal(parseRatesParam('?rates=true'), true);
    assert.equal(parseRatesParam('?x=1&rates=false'), false);
    assert.equal(parseRatesParam('?rates=TRUE'), null);
    assert.equal(parseRatesParam('?rates=1'), null);
    assert.equal(parseRatesParam(''), null);
  });
});

describe('isUsableRemoteFlagUrl', () => {
  it('accepts absolute http(s) URLs only', () => {
    assert.equal(isUsableRemoteFlagUrl('https://gist.githubusercontent.com/me/abc/raw/flag.json'), true);
    assert.equal(isUsableRemoteFlagUrl(''), false);
    assert.equal(isUsableRemoteFlagUrl('   '), false);
    assert.equal(isUsableRemoteFlagUrl('./flag.json'), false);
    assert.equal(isUsableRemoteFlagUrl('javascript:alert(1)'), false);
  });
  it('ignores the demo placeholder Gist', () => {
    assert.equal(
      isUsableRemoteFlagUrl('https://gist.githubusercontent.com/placeholder-owner/x/raw/flag.json'),
      false
    );
  });
});

describe('parseRemoteFlag', () => {
  it('returns the boolean flag', () => {
    assert.equal(parseRemoteFlag({ publicRatesEnabled: true }), true);
    assert.equal(parseRemoteFlag({ publicRatesEnabled: false, other: 1 }), false);
  });
  it('ignores anything that is not a boolean flag', () => {
    for (const value of [
      null,
      undefined,
      'true',
      [true],
      {},
      { publicRatesEnabled: 'false' },
      { publicRatesEnabled: 0 },
    ]) {
      assert.equal(parseRemoteFlag(value), null, JSON.stringify(value));
    }
  });
});
