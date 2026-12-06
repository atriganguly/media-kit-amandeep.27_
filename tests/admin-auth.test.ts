import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  constantTimeEqual,
  createLoginThrottle,
  hashAdminKey,
  verifyAdminKey,
} from '../src/admin/lib/auth.ts';

describe('hashAdminKey', () => {
  it('is deterministic and returns 64 lowercase hex chars', async () => {
    const a = await hashAdminKey('correct horse', 'salt-1');
    const b = await hashAdminKey('correct horse', 'salt-1');
    assert.equal(a, b);
    assert.match(a, /^[0-9a-f]{64}$/);
  });

  it('produces a different hash for a different salt', async () => {
    const a = await hashAdminKey('correct horse', 'salt-1');
    const b = await hashAdminKey('correct horse', 'salt-2');
    assert.notEqual(a, b);
  });
});

describe('verifyAdminKey', () => {
  it('accepts the right key and rejects a wrong key', async () => {
    const salt = 'pepper-salt';
    const expected = await hashAdminKey('secret-key', salt);
    assert.equal(await verifyAdminKey('secret-key', expected, salt), true);
    assert.equal(await verifyAdminKey('secret-kex', expected, salt), false);
  });

  it('rejects when the expected hash is empty', async () => {
    assert.equal(await verifyAdminKey('secret-key', '', 'salt'), false);
  });

  it('rejects when the salt or the input is empty', async () => {
    const expected = await hashAdminKey('secret-key', 'salt');
    assert.equal(await verifyAdminKey('secret-key', expected, ''), false);
    assert.equal(await verifyAdminKey('', expected, 'salt'), false);
  });
});

describe('constantTimeEqual', () => {
  it('returns true only for identical strings', () => {
    assert.equal(constantTimeEqual('abc', 'abc'), true);
    assert.equal(constantTimeEqual('', ''), true);
    assert.equal(constantTimeEqual('abc', 'abd'), false);
    assert.equal(constantTimeEqual('abc', 'ABC'), false);
  });

  it('returns false for different lengths, including prefixes', () => {
    assert.equal(constantTimeEqual('abc', 'abcd'), false);
    assert.equal(constantTimeEqual('abcd', 'abc'), false);
    assert.equal(constantTimeEqual('', 'a'), false);
  });
});

describe('createLoginThrottle', () => {
  it('is unlocked before any failure', () => {
    const throttle = createLoginThrottle();
    assert.equal(throttle.remainingMs(0), 0);
  });

  it('locks for 1s, 2s, 4s... doubling after each failure', () => {
    const throttle = createLoginThrottle();
    const now = 1_000_000;
    const expected = [1000, 2000, 4000, 8000, 16000];
    expected.forEach((lockMs) => {
      throttle.recordFailure(now);
      assert.equal(throttle.remainingMs(now), lockMs);
    });
  });

  it('caps the lock at 300 seconds', () => {
    const throttle = createLoginThrottle();
    const now = 0;
    for (let i = 0; i < 12; i++) throttle.recordFailure(now);
    assert.equal(throttle.remainingMs(now), 300_000);
  });

  it('counts down from the failure time and reaches zero', () => {
    const throttle = createLoginThrottle();
    throttle.recordFailure(10_000);
    assert.equal(throttle.remainingMs(10_400), 600);
    assert.equal(throttle.remainingMs(11_000), 0);
    assert.equal(throttle.remainingMs(20_000), 0);
  });

  it('reset clears the lock and the failure count', () => {
    const throttle = createLoginThrottle();
    for (let i = 0; i < 3; i++) throttle.recordFailure(0);
    assert.equal(throttle.remainingMs(0), 4000);
    throttle.reset();
    assert.equal(throttle.remainingMs(0), 0);
    throttle.recordFailure(0);
    assert.equal(throttle.remainingMs(0), 1000);
  });
});
