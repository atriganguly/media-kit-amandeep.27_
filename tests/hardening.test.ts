import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { keepNewerShape } from '../src/admin/lib/templates.ts';
import { contentSecurityPolicy } from '../src/utils/csp.ts';

describe('keepNewerShape after switching designs', () => {
  it('does not bring back a removed design block', () => {
    const live = { meta: { template: 'bold' }, templateData: { bold: { a: '1' } } };
    assert.deepEqual(keepNewerShape({ meta: { template: 'editorial' } }, live), { meta: { template: 'editorial' } });
  });

  it('keeps blocks of designs this editor does not know', () => {
    const live = { meta: {}, templateData: { someday: { a: '1' } } };
    assert.deepEqual(keepNewerShape({ meta: {} }, live), live);
  });
});

describe('contentSecurityPolicy', () => {
  it('allows only its own scripts and GitHub', () => {
    const policy = contentSecurityPolicy('');
    assert.match(policy, /script-src 'self';/);
    assert.match(policy, /connect-src 'self' https:\/\/api\.github\.com;/);
  });

  it('adds the remote rate flag host only when it is https', () => {
    assert.match(contentSecurityPolicy('https://gist.githubusercontent.com/a/b/raw'), /https:\/\/gist\.githubusercontent\.com/);
    assert.doesNotMatch(contentSecurityPolicy('http://example.com/flag'), /example\.com/);
  });
});
