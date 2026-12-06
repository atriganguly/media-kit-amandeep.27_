import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRepo,
  createGitHubClient,
  GitHubError,
  utf8ToBase64,
  base64ToUtf8,
  type FetchLike,
  type CommitPlan,
} from '../src/admin/lib/github.ts';

const TOKEN = 'ghp_test_secret_token_value';
const REF = { owner: 'acme', repo: 'kit', branch: 'main' };

interface Recorded {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: any;
}

interface Reply {
  status: number;
  body?: unknown;
}

function fakeFetch(route: (url: string, method: string, body: any) => Reply) {
  const calls: Recorded[] = [];
  const fetchImpl: FetchLike = async (url, init) => {
    const method = init?.method ?? 'GET';
    const body = init?.body !== undefined ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, headers: init?.headers ?? {}, body });
    const reply = route(url, method, body);
    return {
      ok: reply.status >= 200 && reply.status < 300,
      status: reply.status,
      json: async () => reply.body,
    };
  };
  return { fetchImpl, calls };
}

function happyRoute(url: string, method: string, body: any): Reply {
  if (method === 'GET' && url.endsWith('/git/ref/heads/main')) {
    return { status: 200, body: { object: { sha: 'head1' } } };
  }
  if (method === 'GET' && url.endsWith('/git/commits/head1')) {
    return { status: 200, body: { sha: 'head1', tree: { sha: 'base-tree' } } };
  }
  if (method === 'POST' && url.endsWith('/git/blobs')) {
    return { status: 201, body: { sha: `blob-${body.content}` } };
  }
  if (method === 'POST' && url.endsWith('/git/trees')) {
    return { status: 201, body: { sha: 'new-tree' } };
  }
  if (method === 'POST' && url.endsWith('/git/commits')) {
    return { status: 201, body: { sha: 'new-commit' } };
  }
  if (method === 'PATCH' && url.endsWith('/git/refs/heads/main')) {
    return { status: 200, body: { ref: 'refs/heads/main' } };
  }
  return { status: 500, body: { message: `unexpected ${method} ${url}` } };
}

function plan(overrides: Partial<CommitPlan> = {}): CommitPlan {
  return {
    message: 'Update media kit',
    upserts: [
      { path: 'public/images/a.jpg', contentBase64: 'AAAA' },
      { path: 'src/data/kit.data.json', contentBase64: 'e30=' },
    ],
    deletions: ['public/images/old.jpg'],
    ...overrides,
  };
}

test('parseRepo accepts owner/repo and returns a RepoRef', () => {
  assert.deepEqual(parseRepo('acme/kit.site_1-x', 'main'), {
    owner: 'acme',
    repo: 'kit.site_1-x',
    branch: 'main',
  });
});

test('parseRepo rejects malformed repository strings', () => {
  for (const bad of ['', 'owner', 'a/b/c', 'a b/c', 'owner/repo ', '/repo', 'owner/', '../repo', 'a/..']) {
    assert.throws(() => parseRepo(bad, 'main'), /owner\/repo/, `expected rejection for ${JSON.stringify(bad)}`);
  }
});

test('parseRepo rejects bad branch names', () => {
  for (const bad of ['', 'a..b', 'has space', 'tab\there', 'back\\slash']) {
    assert.throws(() => parseRepo('acme/kit', bad), /Branch/, `expected rejection for ${JSON.stringify(bad)}`);
  }
});

test('commit runs the Git Data API calls in order with correct bodies', async () => {
  const { fetchImpl, calls } = fakeFetch(happyRoute);
  const client = createGitHubClient(TOKEN, REF, fetchImpl);

  const result = await client.commit(plan());

  assert.deepEqual(
    calls.map((c) => `${c.method} ${new URL(c.url).pathname}`),
    [
      'GET /repos/acme/kit/git/ref/heads/main',
      'GET /repos/acme/kit/git/commits/head1',
      'POST /repos/acme/kit/git/blobs',
      'POST /repos/acme/kit/git/blobs',
      'POST /repos/acme/kit/git/trees',
      'POST /repos/acme/kit/git/commits',
      'PATCH /repos/acme/kit/git/refs/heads/main',
    ],
  );

  assert.deepEqual(calls[2].body, { content: 'AAAA', encoding: 'base64' });
  assert.deepEqual(calls[3].body, { content: 'e30=', encoding: 'base64' });

  assert.deepEqual(calls[4].body, {
    base_tree: 'base-tree',
    tree: [
      { path: 'public/images/a.jpg', mode: '100644', type: 'blob', sha: 'blob-AAAA' },
      { path: 'src/data/kit.data.json', mode: '100644', type: 'blob', sha: 'blob-e30=' },
      { path: 'public/images/old.jpg', mode: '100644', type: 'blob', sha: null },
    ],
  });

  assert.deepEqual(calls[5].body, {
    message: 'Update media kit',
    tree: 'new-tree',
    parents: ['head1'],
  });

  assert.deepEqual(calls[6].body, { sha: 'new-commit', force: false });

  assert.deepEqual(result, {
    commitSha: 'new-commit',
    url: 'https://github.com/acme/kit/commit/new-commit',
  });
});

test('commit sends auth and version headers, and Content-Type only on bodies', async () => {
  const { fetchImpl, calls } = fakeFetch(happyRoute);
  await createGitHubClient(TOKEN, REF, fetchImpl).commit(plan());

  for (const call of calls) {
    assert.equal(call.headers.Authorization, `Bearer ${TOKEN}`);
    assert.equal(call.headers.Accept, 'application/vnd.github+json');
    assert.equal(call.headers['X-GitHub-Api-Version'], '2022-11-28');
  }
  assert.equal(calls[0].headers['Content-Type'], undefined);
  assert.equal(calls[2].headers['Content-Type'], 'application/json');
});

test('commit rejects disallowed or unsafe paths before any network call', async () => {
  const badPaths = [
    '/etc/passwd',
    'public/images/../../secret',
    'public\\images\\a.jpg',
    'src/data/other.json',
    'README.md',
    'public/images',
    'public/images/',
    'public/images/a.jpg/../b',
    'public//images/a.jpg',
  ];
  for (const bad of badPaths) {
    const { fetchImpl, calls } = fakeFetch(happyRoute);
    const client = createGitHubClient(TOKEN, REF, fetchImpl);
    await assert.rejects(
      client.commit(plan({ upserts: [{ path: bad, contentBase64: 'AAAA' }], deletions: [] })),
      /path|Path/i,
      `expected rejection for ${bad}`,
    );
    assert.equal(calls.length, 0, `no requests should be made for ${bad}`);
  }

  const { fetchImpl, calls } = fakeFetch(happyRoute);
  await assert.rejects(
    createGitHubClient(TOKEN, REF, fetchImpl).commit(plan({ upserts: [], deletions: ['../etc/hosts'] })),
    /Invalid file path|not allowed/,
  );
  assert.equal(calls.length, 0);
});

test('commit rejects an empty plan before any network call', async () => {
  const { fetchImpl, calls } = fakeFetch(happyRoute);
  await assert.rejects(
    createGitHubClient(TOKEN, REF, fetchImpl).commit(plan({ upserts: [], deletions: [] })),
    /empty/,
  );
  assert.equal(calls.length, 0);
});

test('commit reports a moved branch on a 409/422 ref update', async () => {
  const { fetchImpl } = fakeFetch((url, method, body) => {
    if (method === 'PATCH') return { status: 422, body: { message: 'Update is not a fast forward' } };
    return happyRoute(url, method, body);
  });
  await assert.rejects(
    createGitHubClient(TOKEN, REF, fetchImpl).commit(plan()),
    (err: unknown) => {
      assert.ok(err instanceof GitHubError);
      assert.equal(err.status, 422);
      assert.match(err.message, /moved.*Reload and retry/);
      return true;
    },
  );
});

test('errors carry the status and never leak the token', async () => {
  const { fetchImpl } = fakeFetch(() => ({ status: 401, body: { message: `Bad credentials: ${TOKEN}` } }));
  const client = createGitHubClient(TOKEN, REF, fetchImpl);
  await assert.rejects(client.commit(plan()), (err: unknown) => {
    assert.ok(err instanceof GitHubError);
    assert.equal(err.status, 401);
    assert.ok(!err.message.includes(TOKEN), 'token must not appear in the error message');
    return true;
  });
  await assert.rejects(client.verifyAccess(), (err: unknown) => {
    assert.ok(err instanceof GitHubError);
    assert.ok(!(err as Error).message.includes(TOKEN));
    return true;
  });
});

test('listImages returns only files from the contents API', async () => {
  const { fetchImpl, calls } = fakeFetch(() => ({
    status: 200,
    body: [
      { type: 'file', name: 'a.jpg', path: 'public/images/a.jpg', size: 10, sha: 's1' },
      { type: 'dir', name: 'sub', path: 'public/images/sub', size: 0, sha: 's2' },
    ],
  }));
  const images = await createGitHubClient(TOKEN, REF, fetchImpl).listImages();
  assert.deepEqual(images, [{ name: 'a.jpg', path: 'public/images/a.jpg', size: 10, sha: 's1' }]);
  assert.equal(calls[0].url, 'https://api.github.com/repos/acme/kit/contents/public/images?ref=main');
});

test('listImages returns [] on 404', async () => {
  const { fetchImpl } = fakeFetch(() => ({ status: 404, body: { message: 'Not Found' } }));
  assert.deepEqual(await createGitHubClient(TOKEN, REF, fetchImpl).listImages(), []);
});

test('verifyAccess reads permissions.push', async () => {
  const pushable = fakeFetch(() => ({ status: 200, body: { permissions: { push: true } } }));
  assert.deepEqual(await createGitHubClient(TOKEN, REF, pushable.fetchImpl).verifyAccess(), { canPush: true });
  assert.equal(pushable.calls[0].method, 'GET');
  assert.equal(new URL(pushable.calls[0].url).pathname, '/repos/acme/kit');

  const readOnly = fakeFetch(() => ({ status: 200, body: { permissions: { push: false } } }));
  assert.deepEqual(await createGitHubClient(TOKEN, REF, readOnly.fetchImpl).verifyAccess(), { canPush: false });
});

test('getFileText decodes base64 UTF-8 content with embedded newlines', async () => {
  const encoded = utf8ToBase64('{"name":"Zoë ✓"}\n');
  const wrapped = `${encoded.slice(0, 8)}\n${encoded.slice(8)}\n`;
  const { fetchImpl, calls } = fakeFetch(() => ({
    status: 200,
    body: { type: 'file', content: wrapped, encoding: 'base64', sha: 'file-sha' },
  }));
  const file = await createGitHubClient(TOKEN, REF, fetchImpl).getFileText('src/data/kit.data.json');
  assert.deepEqual(file, { text: '{"name":"Zoë ✓"}\n', sha: 'file-sha' });
  assert.equal(calls[0].url, 'https://api.github.com/repos/acme/kit/contents/src/data/kit.data.json?ref=main');
});

test('base64 helpers round-trip non-ASCII and large text', () => {
  assert.equal(utf8ToBase64('é'), 'w6k=');
  const samples = ['', 'plain ascii', 'Zoë — 日本語 🎉', 'é'.repeat(40000)];
  for (const sample of samples) {
    assert.equal(base64ToUtf8(utf8ToBase64(sample)), sample);
  }
});
