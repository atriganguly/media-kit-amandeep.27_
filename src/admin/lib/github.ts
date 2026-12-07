// Browser-safe GitHub REST client for the admin editor.
// No Node-only APIs: fetch is injectable so tests can substitute a fake.

export interface RepoRef {
  owner: string;
  repo: string;
  branch: string;
}

export interface StagedFile {
  path: string;
  /** base64 content, no data: prefix */
  contentBase64: string;
}

/** paths are repo-relative, e.g. 'public/images/a.jpg' */
export interface CommitPlan {
  message: string;
  upserts: StagedFile[];
  deletions: string[];
  /** Commit only if this file still reads exactly like this on the branch. */
  expect?: { path: string; text: string };
}

export type FetchLike = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;

type FetchResponse = Awaited<ReturnType<FetchLike>>;

const API_BASE = 'https://api.github.com';
const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const ALLOWED_FILE = 'src/data/kit.data.json';
const ALLOWED_DIR_PREFIX = 'public/images/';
const DEFAULT_IMAGE_DIR = 'public/images';

// GitHub lets browsers reuse answers for a minute; publishing must always see the latest.
const defaultFetch: FetchLike = (url, init) => globalThis.fetch(url, { ...init, cache: 'no-store' });

function validateRepoRef(ref: RepoRef): void {
  const { owner, repo, branch } = ref;
  if (!REPO_PATTERN.test(`${owner}/${repo}`) || owner === '.' || owner === '..' || repo === '.' || repo === '..') {
    throw new Error('Repository must be in the form owner/repo');
  }
  if (!branch || branch.includes('..') || /\s/.test(branch) || branch.includes('\\')) {
    throw new Error('Branch name is invalid');
  }
}

export function parseRepo(input: string, branch: string): RepoRef {
  if (typeof input !== 'string' || !REPO_PATTERN.test(input)) {
    throw new Error('Repository must be in the form owner/repo');
  }
  const [owner, repo] = input.split('/');
  const ref: RepoRef = { owner, repo, branch };
  validateRepoRef(ref);
  return ref;
}

export class GitHubError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

/** Structural checks shared by reads and writes. */
function assertSafePath(path: string): void {
  if (typeof path !== 'string' || path.length === 0) {
    throw new Error('File path must not be empty');
  }
  if (path.startsWith('/') || path.includes('\\')) {
    throw new Error(`Invalid file path: ${path}`);
  }
  if (path.split('/').some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`Invalid file path: ${path}`);
  }
}

function assertCommitPath(path: string): void {
  assertSafePath(path);
  const allowed =
    path === ALLOWED_FILE ||
    (path.startsWith(ALLOWED_DIR_PREFIX) && path.length > ALLOWED_DIR_PREFIX.length);
  if (!allowed) {
    throw new Error(`Path not allowed for commit: ${path}`);
  }
}

function validatePlan(plan: CommitPlan): void {
  if (typeof plan.message !== 'string' || plan.message.trim() === '') {
    throw new Error('Commit message is required');
  }
  if (plan.upserts.length === 0 && plan.deletions.length === 0) {
    throw new Error('Commit plan is empty');
  }
  const seen = new Set<string>();
  const claim = (path: string) => {
    if (seen.has(path)) throw new Error(`Duplicate path in commit plan: ${path}`);
    seen.add(path);
  };
  for (const file of plan.upserts) {
    assertCommitPath(file.path);
    if (typeof file.contentBase64 !== 'string') {
      throw new Error(`Missing content for ${file.path}`);
    }
    claim(file.path);
  }
  for (const path of plan.deletions) {
    assertCommitPath(path);
    claim(path);
  }
}

function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

function scrub(message: string, token: string): string {
  return token ? message.split(token).join('[redacted]') : message;
}

export function createGitHubClient(token: string, ref: RepoRef, fetchImpl: FetchLike = defaultFetch) {
  if (!token) throw new Error('A GitHub token is required');
  validateRepoRef(ref);

  const { owner, repo, branch } = ref;
  const repoBase = `/repos/${owner}/${repo}`;

  async function send(method: string, path: string, body?: unknown): Promise<FetchResponse> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    const init: { method: string; headers: Record<string, string>; body?: string } = { method, headers };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    return fetchImpl(`${API_BASE}${path}`, init);
  }

  async function toError(res: FetchResponse, method: string, path: string, hint?: string): Promise<GitHubError> {
    let detail = '';
    try {
      const data = await res.json();
      if (data && typeof data.message === 'string') detail = data.message;
    } catch {
      // body is not JSON; keep the status-only message
    }
    const msg = hint ?? `GitHub API ${res.status} on ${method} ${path}${detail ? `: ${detail}` : ''}`;
    return new GitHubError(scrub(msg, token), res.status);
  }

  async function call(method: string, path: string, body?: unknown): Promise<any> {
    const res = await send(method, path, body);
    if (!res.ok) throw await toError(res, method, path);
    return res.json();
  }

  async function verifyAccess(): Promise<{ canPush: boolean }> {
    const data = await call('GET', repoBase);
    return { canPush: data?.permissions?.push === true };
  }

  async function listImages(dir: string = DEFAULT_IMAGE_DIR): Promise<{ name: string; path: string; size: number; sha: string }[]> {
    assertSafePath(dir);
    const path = `${repoBase}/contents/${encodePath(dir)}?ref=${encodeURIComponent(branch)}`;
    const res = await send('GET', path);
    if (res.status === 404) return [];
    if (!res.ok) throw await toError(res, 'GET', path);
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .filter((item: any) => item?.type === 'file')
      .map((item: any) => ({ name: item.name, path: item.path, size: item.size, sha: item.sha }));
  }

  async function getFileText(path: string, at: string = branch): Promise<{ text: string; sha: string }> {
    assertSafePath(path);
    const data = await call('GET', `${repoBase}/contents/${encodePath(path)}?ref=${encodeURIComponent(at)}`);
    const b64 = String(data.content ?? '').replace(/\s/g, '');
    return { text: base64ToUtf8(b64), sha: data.sha };
  }

  async function commit(plan: CommitPlan): Promise<{ commitSha: string; url: string }> {
    // All validation happens before any network call.
    validatePlan(plan);

    const refPath = `${repoBase}/git/ref/heads/${encodePath(branch)}`;
    const head = await call('GET', refPath);
    const headSha: string = head.object.sha;

    // Checked against the commit being built on; the non-forced ref update covers the rest.
    if (plan.expect && (await getFileText(plan.expect.path, headSha)).text !== plan.expect.text) {
      throw new GitHubError(`${plan.expect.path} changed on ${branch}. Reload and retry.`, 409);
    }

    const headCommit = await call('GET', `${repoBase}/git/commits/${headSha}`);
    const baseTreeSha: string = headCommit.tree.sha;

    const tree: { path: string; mode: string; type: string; sha: string | null }[] = [];
    for (const file of plan.upserts) {
      const blob = await call('POST', `${repoBase}/git/blobs`, {
        content: file.contentBase64,
        encoding: 'base64',
      });
      tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    for (const path of plan.deletions) {
      tree.push({ path, mode: '100644', type: 'blob', sha: null });
    }

    const newTree = await call('POST', `${repoBase}/git/trees`, { base_tree: baseTreeSha, tree });
    const newCommit = await call('POST', `${repoBase}/git/commits`, {
      message: plan.message,
      tree: newTree.sha,
      parents: [headSha],
    });
    const commitSha: string = newCommit.sha;

    const patchPath = `${repoBase}/git/refs/heads/${encodePath(branch)}`;
    const patch = await send('PATCH', patchPath, { sha: commitSha, force: false });
    if (!patch.ok) {
      const moved = patch.status === 409 || patch.status === 422;
      const hint = moved
        ? `Branch ${branch} moved while this change was being committed. Reload and retry.`
        : undefined;
      throw await toError(patch, 'PATCH', patchPath, hint);
    }

    return { commitSha, url: `https://github.com/${owner}/${repo}/commit/${commitSha}` };
  }

  return { verifyAccess, listImages, getFileText, commit };
}

export function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const CHUNK = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

export function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}
