import { useState } from 'react';
import { createGitHubClient, parseRepo, utf8ToBase64, type RepoRef } from './lib/github.ts';
import { IMAGE_DIR } from './lib/images.ts';
import type { Json } from './lib/jsonTree.ts';
import type { RemoteImage, StagedImage } from './types.ts';

const KIT_PATH = 'src/data/kit.data.json';
const DEFAULT_MESSAGE = 'Update media kit via editor';
const INPUT =
  'w-full rounded-sm border border-hairline bg-surface px-3 py-2 text-sm text-ink-primary focus:outline-none focus:ring-1 focus:ring-bronze read-only:opacity-70';
const BUTTON =
  'rounded-sm border border-hairline px-3 py-1.5 text-xs font-medium hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50';
const PRIMARY =
  'rounded-sm bg-ink-primary px-3 py-1.5 text-xs font-medium text-canvas hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40';

/** What was committed, so the caller can clear exactly those staged items. */
export interface PublishedSnapshot {
  doc: Json;
  stagedNames: string[];
  deletedNames: string[];
}

export interface PublishPanelProps {
  doc: Json;
  staged: StagedImage[];
  pendingDeletes: string[];
  hasErrors: boolean;
  onRemoteImages(list: RemoteImage[]): void;
  onPublished(snapshot: PublishedSnapshot): void;
}

type Client = ReturnType<typeof createGitHubClient>;

interface Session {
  client: Client;
  ref: RepoRef;
  /** kit.data.json on the branch as of the last read or commit. */
  remoteText: string;
}

const REPO_DEFAULT = __ADMIN_REPO__;
const BRANCH_DEFAULT = __ADMIN_BRANCH__ || 'main';

function serializeKit(doc: Json): string {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong.';
}

export function PublishPanel({
  doc,
  staged,
  pendingDeletes,
  hasErrors,
  onRemoteImages,
  onPublished,
}: PublishPanelProps) {
  const [repo, setRepo] = useState(REPO_DEFAULT);
  const [branch, setBranch] = useState(BRANCH_DEFAULT);
  // Token lives only in React state: never persisted, gone on reload.
  const [token, setToken] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState<'connect' | 'publish' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [commitUrl, setCommitUrl] = useState<string | null>(null);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);

  const serialized = serializeKit(doc);
  const kitChanged = session !== null && serialized !== session.remoteText;
  const changeCount =
    (kitChanged ? 1 : 0) + staged.length + pendingDeletes.length;
  const canPublish = session !== null && !hasErrors && changeCount > 0 && busy === null;

  // Any change to the connection inputs invalidates the verified session.
  function changeRepo(value: string) {
    setRepo(value);
    setSession(null);
  }
  function changeBranch(value: string) {
    setBranch(value);
    setSession(null);
  }
  function changeToken(value: string) {
    setToken(value);
    setSession(null);
  }

  async function connect() {
    setBusy('connect');
    setError(null);
    setCommitUrl(null);
    try {
      const ref = parseRepo(repo.trim(), branch.trim());
      const client = createGitHubClient(token.trim(), ref);
      const { canPush } = await client.verifyAccess();
      if (!canPush) {
        setSession(null);
        setError(
          'This token cannot push to the repository. Use a token with Contents: Read and write.',
        );
        return;
      }
      const [images, kit] = await Promise.all([
        client.listImages(),
        client.getFileText(KIT_PATH),
      ]);
      setSession({ client, ref, remoteText: kit.text });
      onRemoteImages(images.map((img) => ({ name: img.name, size: img.size })));
    } catch (err) {
      setSession(null);
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function publish() {
    if (!session) return;
    const upserts = [
      { path: KIT_PATH, contentBase64: utf8ToBase64(serialized) },
      ...staged.map((img) => ({
        path: `${IMAGE_DIR}/${img.name}`,
        contentBase64: img.contentBase64,
      })),
    ];
    const deletions = pendingDeletes.map((name) => `${IMAGE_DIR}/${name}`);
    const commitMessage = message.trim() || DEFAULT_MESSAGE;

    const { owner, repo: repoName, branch: branchName } = session.ref;
    const confirmed = window.confirm(
      `Commit ${upserts.length} file(s) and delete ${deletions.length} file(s) on branch "${branchName}" of ${owner}/${repoName}?\n\nThe live site redeploys automatically after the commit.`,
    );
    if (!confirmed) return;

    setBusy('publish');
    setError(null);
    setCommitUrl(null);
    try {
      const result = await session.client.commit({
        message: commitMessage,
        upserts,
        deletions,
      });
      setCommitUrl(result.url);
      setSession({ ...session, remoteText: serialized });

      try {
        const images = await session.client.listImages();
        onRemoteImages(images.map((img) => ({ name: img.name, size: img.size })));
      } catch (err) {
        setError(`Committed, but the image list could not be refreshed: ${errorMessage(err)}`);
      }

      onPublished({
        doc,
        stagedNames: staged.map((img) => img.name),
        deletedNames: [...pendingDeletes],
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="admin-publish-heading" className="space-y-4 text-sm">
      <div className="space-y-2">
        <h3 id="admin-publish-heading" className="font-serif text-base text-ink-primary">
          Publish
        </h3>
        <p className="text-xs text-ink-secondary">
          Use a fine-grained personal access token limited to this repository only, with
          Contents: Read and write. The token stays in memory: it is gone when the page
          reloads and is never written to storage.
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-medium">Repository (owner/repo)</span>
        <input
          value={repo}
          readOnly={REPO_DEFAULT !== ''}
          onChange={(event) => changeRepo(event.target.value)}
          placeholder="owner/repo"
          autoComplete="off"
          spellCheck={false}
          className={INPUT}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-medium">Branch</span>
        <input
          value={branch}
          onChange={(event) => changeBranch(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          className={INPUT}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-medium">GitHub token</span>
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={token}
          onChange={(event) => changeToken(event.target.value)}
          className={INPUT}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={connect}
          disabled={busy !== null || token.trim() === ''}
          className={BUTTON}
        >
          {busy === 'connect' ? 'Connecting...' : 'Connect'}
        </button>
        <p className="text-xs text-ink-secondary">
          {session
            ? `Connected to ${session.ref.owner}/${session.ref.repo} on ${session.ref.branch}.`
            : 'Not connected.'}
        </p>
      </div>

      {session && (
        <p className="text-xs text-ink-secondary">
          Pending: {kitChanged ? 'kit data changed' : 'no content changes'},{' '}
          {staged.length} image(s) to add, {pendingDeletes.length} to delete.
        </p>
      )}

      <label className="block space-y-1">
        <span className="text-xs font-medium">Commit message</span>
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          autoComplete="off"
          className={INPUT}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={publish} disabled={!canPublish} className={PRIMARY}>
          {busy === 'publish' ? 'Publishing...' : 'Publish'}
        </button>
        {session && hasErrors && (
          <p className="text-xs text-red-700">Fix the problems listed above before publishing.</p>
        )}
        {session && !hasErrors && changeCount === 0 && (
          <p className="text-xs text-ink-secondary">Nothing to publish.</p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}

      {commitUrl && (
        <p role="status" className="text-xs text-ink-primary">
          Committed.{' '}
          <a
            href={commitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            View commit
          </a>
          . The site redeploys automatically in ~2 minutes.
        </p>
      )}
    </section>
  );
}
