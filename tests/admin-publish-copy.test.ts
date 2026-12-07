import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { friendlyError, NO_PUSH_MESSAGE } from '../src/admin/lib/friendlyErrors.ts';

// Stand-in for GitHubError: the helper matches on `status` by duck typing.
function httpError(status: number, message = 'raw GitHub detail with a token ghp_secret') {
  return Object.assign(new Error(message), { status });
}

const BANNED = /\b(JSON|token|commit|push|branch|repo|repository|PAT|API|GitHub|deploy|redeploy|schema)\b/i;

describe('friendlyError: HTTP status branches', () => {
  it('401 asks the person to double-check the publishing pass', () => {
    assert.equal(
      friendlyError(httpError(401)),
      "That publishing pass didn't work. Double-check it and try again.",
    );
  });

  it('403 and 404 say the pass cannot update the site', () => {
    const expected = "That pass can't update your site. Ask whoever manages it for a new one.";
    assert.equal(friendlyError(httpError(403)), expected);
    assert.equal(friendlyError(httpError(404)), expected);
    assert.equal(NO_PUSH_MESSAGE, expected);
  });

  it('409 and 422 explain the site changed and edits are saved', () => {
    const expected =
      'Your site changed while you were editing. Press Go live again (your edits are saved).';
    assert.equal(friendlyError(httpError(409)), expected);
    assert.equal(friendlyError(httpError(422)), expected);
  });

  it('429 asks the person to wait a minute', () => {
    assert.equal(
      friendlyError(httpError(429)),
      'Lots of tries at once. Wait a minute and try again.',
    );
  });

  it('any 5xx says something went wrong on our side', () => {
    const expected = 'Something went wrong on our side. Try again in a moment.';
    for (const status of [500, 502, 503, 504, 599]) {
      assert.equal(friendlyError(httpError(status)), expected, `status ${status}`);
    }
  });

  it('an unmapped status falls through to the generic message', () => {
    assert.equal(
      friendlyError(httpError(400)),
      'Something went wrong. Try again, and if it keeps happening let us know.',
    );
  });

  it('a status takes priority over a message that mentions fetch', () => {
    assert.equal(
      friendlyError(httpError(401, 'fetch exploded')),
      "That publishing pass didn't work. Double-check it and try again.",
    );
  });
});

describe('friendlyError: network and capability branches', () => {
  it('a TypeError means the connection failed', () => {
    assert.equal(
      friendlyError(new TypeError('Failed to fetch')),
      "Couldn't connect. Check your internet and try again.",
    );
  });

  it('a message mentioning fetch means the connection failed', () => {
    assert.equal(
      friendlyError(new Error('request to fetch failed')),
      "Couldn't connect. Check your internet and try again.",
    );
  });

  it('a message saying the token cannot push uses the no-permission copy', () => {
    assert.equal(
      friendlyError(new Error('This token cannot push to the repository. Use a token with Contents: Read and write.')),
      "That pass can't update your site. Ask whoever manages it for a new one.",
    );
  });
});

describe('friendlyError: fallbacks and safety', () => {
  it('an unknown Error gets the generic message', () => {
    assert.equal(
      friendlyError(new Error('boom')),
      'Something went wrong. Try again, and if it keeps happening let us know.',
    );
  });

  it('non-error values get the generic message', () => {
    const generic = 'Something went wrong. Try again, and if it keeps happening let us know.';
    assert.equal(friendlyError(undefined), generic);
    assert.equal(friendlyError(null), generic);
    assert.equal(friendlyError('plain string'), generic);
    assert.equal(friendlyError(42), generic);
    assert.equal(friendlyError({ message: 'no status here' }), generic);
  });

  it('a non-numeric status is ignored', () => {
    assert.equal(
      friendlyError({ status: '401', message: 'x' }),
      'Something went wrong. Try again, and if it keeps happening let us know.',
    );
  });

  it('never echoes the original message', () => {
    const secret = 'ghp_secretvalue owner/private-repo';
    for (const err of [httpError(401, secret), httpError(500, secret), new Error(secret)]) {
      assert.equal(friendlyError(err).includes('ghp_secretvalue'), false);
      assert.equal(friendlyError(err).includes('private-repo'), false);
    }
  });

  it('every message is free of developer words', () => {
    const samples = [401, 403, 404, 409, 422, 429, 500, 400].map((s) => friendlyError(httpError(s)));
    samples.push(
      friendlyError(new TypeError('x')),
      friendlyError(new Error('boom')),
      friendlyError(new Error('This token cannot push')),
    );
    for (const text of samples) {
      assert.equal(BANNED.test(text), false, `banned word in: ${text}`);
    }
  });
});

describe('admin copy', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const publish = read('../src/admin/PublishPanel.tsx');
  const login = read('../src/admin/LoginDialog.tsx');

  it('LoginDialog uses the friendly sign-in copy', () => {
    for (const text of [
      'Welcome back ✨',
      'Enter your editor password to start editing your kit.',
      'Editor password',
      "Let's go",
      'Not now',
      "Hmm, that's not it. Try again?",
      'Too many tries. Try again in ${Math.ceil(lockMs / 1000)}s.',
    ]) {
      assert.ok(login.includes(text), `LoginDialog missing: ${text}`);
    }
    for (const old of ['Editor sign-in', 'Admin key', 'Incorrect key', 'Too many attempts', 'Unlock</', '>Cancel<']) {
      assert.equal(login.includes(old), false, `LoginDialog still has: ${old}`);
    }
  });

  it('PublishPanel uses the friendly publishing copy', () => {
    for (const text of [
      'Go live 🚀',
      "Ready to share your changes? You'll need your publishing pass",
      'Publishing pass',
      'Site details (only if someone asked you to fill this in)',
      'Site name',
      'Version',
      'Unlock publishing',
      'Checking…',
      'Unlocked ✓',
      'Not unlocked yet',
      'Going live…',
      'Nothing new to share yet',
      '1 text change',
      'Ready to go live? Your changes will show on your site in about 2 minutes.',
      "You're live! ✨ Your update will show up in about 2 minutes.",
      'See what changed',
      'Fix the items marked “Needs a look” first.',
      "You're live! Photos may take a moment to refresh.",
      'Load the latest version',
      'Replace it with mine',
    ]) {
      assert.ok(publish.includes(text), `PublishPanel missing: ${text}`);
    }
  });

  it('PublishPanel no longer shows the old technical copy', () => {
    for (const old of [
      'GitHub token',
      'Commit message',
      'Repository (owner/repo)',
      'Connect',
      'View commit',
      'Publish<',
      'Committed.',
      'Nothing to publish.',
    ]) {
      assert.equal(publish.includes(old), false, `PublishPanel still has: ${old}`);
    }
  });

  it('PublishPanel always uses the constant commit message', () => {
    assert.ok(publish.includes("const DEFAULT_MESSAGE = 'Update media kit via editor';"));
    assert.equal(publish.includes('setMessage'), false);
  });
});
