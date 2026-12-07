import { useState } from 'react';
import { createGitHubClient, parseRepo, utf8ToBase64, type RepoRef } from './lib/github.ts';
import { friendlyError, NO_PUSH_MESSAGE } from './lib/friendlyErrors.ts';
import { IMAGE_DIR } from './lib/images.ts';
import type { Json } from './lib/jsonTree.ts';
import { liveHasNewerChanges, withLiveShape } from './lib/publishGuard.ts';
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
  /** The published kit the edits started from, if known. */
  base: Json | null;
  onLoadLive(live: Json): void;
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

function countWord(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Plain-language summary of what is waiting to go live. */
function summarize(kitChanged: boolean, newPhotos: number, removedPhotos: number): string {
  const parts: string[] = [];
  if (kitChanged) parts.push('1 text change');
  if (newPhotos > 0) parts.push(countWord(newPhotos, 'new photo', 'new photos'));
  if (removedPhotos > 0) parts.push(countWord(removedPhotos, 'photo removed', 'photos removed'));
  return parts.length > 0 ? parts.join(', ') : 'Nothing new to share yet';
}

export function PublishPanel({
  doc,
  base,
  onLoadLive,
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

  /** Live version the person has chosen to replace with their own. */
  const [replaceText, setReplaceText] = useState<string | null>(null);

  const isNewer = (liveText: string) =>
    liveText !== replaceText && liveHasNewerChanges(base, liveText, doc);
  const newerLive = session !== null && isNewer(session.remoteText);

  const publishDoc = withLiveShape(doc, session?.remoteText);
  const serialized = serializeKit(publishDoc);
  const kitChanged = session !== null && serialized !== session.remoteText;
  const changeCount =
    (kitChanged ? 1 : 0) + staged.length + pendingDeletes.length;
  const canPublish = session !== null && !newerLive && !hasErrors && changeCount > 0 && busy === null;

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
        setError(NO_PUSH_MESSAGE);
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
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  function loadLatest() {
    if (!session) return;
    if (!window.confirm('Load the latest version? Your unsaved text edits will be erased.')) return;
    try {
      onLoadLive(JSON.parse(session.remoteText) as Json);
      setError(null);
    } catch {
      setError('The latest version could not be opened. Ask whoever manages your site.');
    }
  }

  async function publish() {
    if (!session) return;
    const confirmed = window.confirm(
      'Ready to go live? Your changes will show on your site in about 2 minutes.',
    );
    if (!confirmed) return;

    setBusy('publish');
    setError(null);
    setCommitUrl(null);
    try {
      // Read the site again: it may have changed since publishing was unlocked.
      const live = await session.client.getFileText(KIT_PATH);
      if (isNewer(live.text)) {
        setSession({ ...session, remoteText: live.text });
        return;
      }
      const nextDoc = withLiveShape(doc, live.text);
      const nextText = serializeKit(nextDoc);
      const result = await session.client.commit({
        message: DEFAULT_MESSAGE,
        upserts: [
          { path: KIT_PATH, contentBase64: utf8ToBase64(nextText) },
          ...staged.map((img) => ({
            path: `${IMAGE_DIR}/${img.name}`,
            contentBase64: img.contentBase64,
          })),
        ],
        deletions: pendingDeletes.map((name) => `${IMAGE_DIR}/${name}`),
        expect: { path: KIT_PATH, text: live.text },
      });
      setCommitUrl(result.url);
      setSession({ ...session, remoteText: nextText });
      setReplaceText(null);

      try {
        const images = await session.client.listImages();
        onRemoteImages(images.map((img) => ({ name: img.name, size: img.size })));
      } catch {
        setError("You're live! Photos may take a moment to refresh.");
      }

      onPublished({
        doc: nextDoc,
        stagedNames: staged.map((img) => img.name),
        deletedNames: [...pendingDeletes],
      });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="admin-publish-heading" className="space-y-4 text-sm">
      <div className="space-y-2">
        <h3 id="admin-publish-heading" className="font-serif text-base text-ink-primary">
          Go live 🚀
        </h3>
        <p className="text-xs text-ink-secondary">
          Ready to share your changes? You'll need your publishing pass (a one-time code from
          whoever manages your site). Paste it below. It stays only on this page and disappears
          when you close or refresh it.
        </p>
      </div>

      {REPO_DEFAULT === '' && (
        <details className="text-xs text-ink-secondary">
          <summary className="cursor-pointer">
            Site details (only if someone asked you to fill this in)
          </summary>
          <div className="mt-3 space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-primary">Site name</span>
              <input
                value={repo}
                onChange={(event) => changeRepo(event.target.value)}
                placeholder="yourname/your-kit"
                autoComplete="off"
                spellCheck={false}
                className={INPUT}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-primary">Version</span>
              <input
                value={branch}
                onChange={(event) => changeBranch(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                className={INPUT}
              />
            </label>
          </div>
        </details>
      )}

      <label className="block space-y-1">
        <span className="text-xs font-medium">Publishing pass</span>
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
          {busy === 'connect' ? 'Checking…' : 'Unlock publishing'}
        </button>
        <p className="text-xs text-ink-secondary">
          {session ? 'Unlocked ✓' : 'Not unlocked yet'}
        </p>
      </div>

      {session && (
        <p className="text-xs text-ink-secondary">
          {summarize(
            kitChanged,
            staged.length,
            pendingDeletes.length,
          )}
        </p>
      )}

      {newerLive && (
        <div role="alert" className="space-y-2 border border-hairline bg-surface px-3 py-2 text-xs">
          <p>
            Your site was changed somewhere else after you started these edits. Going live now would
            replace those changes with yours.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadLatest} className={BUTTON}>
              Load the latest version
            </button>
            <button
              type="button"
              onClick={() => setReplaceText(session.remoteText)}
              className={BUTTON}
            >
              Replace it with mine
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={publish} disabled={!canPublish} className={PRIMARY}>
          {busy === 'publish' ? 'Going live…' : 'Go live 🚀'}
        </button>
        {session && hasErrors && (
          <p className="text-xs text-red-700">Fix the items marked “Needs a look” first.</p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}

      {commitUrl && (
        <p role="status" className="text-xs text-ink-primary">
          You're live! ✨ Your update will show up in about 2 minutes.{' '}
          <a
            href={commitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            See what changed
          </a>
        </p>
      )}
    </section>
  );
}
