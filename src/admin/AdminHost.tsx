import { useEffect, useMemo, useRef, useState } from 'react';
import { validateKit } from '../../scripts/validate-kit.ts';
import type { MediaKitData } from '../types/mediaKit.ts';
import { ImageManager } from './ImageManager.tsx';
import { LoginDialog } from './LoginDialog.tsx';
import { PublishPanel, type PublishedSnapshot } from './PublishPanel.tsx';
import { TreeEditor } from './TreeEditor.tsx';
import { findImageReferences, sanitizeImageName, uniqueImageName, validateImageFile } from './lib/images.ts';
import type { Json } from './lib/jsonTree.ts';
import type { RemoteImage, StagedImage } from './types.ts';

export interface AdminHostProps {
  committed: MediaKitData;
  onDraftChange: (draft: MediaKitData | null) => void;
  onClose: () => void;
}

const DRAFT_KEY = 'mkbp-admin-draft';
const IMAGE_PREFIX = 'images/';
const REMOTE_BASE = './images/';
const BUTTON =
  'rounded-sm border border-hairline px-2.5 py-1 text-xs font-medium hover:bg-surface disabled:opacity-50';

type TabId = 'content' | 'images' | 'raw' | 'publish';
const TABS: { id: TabId; label: string }[] = [
  { id: 'content', label: 'Content' },
  { id: 'images', label: 'Images' },
  { id: 'raw', label: 'Raw JSON' },
  { id: 'publish', label: 'Publish' },
];

function cloneJson(value: unknown): Json {
  return JSON.parse(JSON.stringify(value)) as Json;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong.';
}

function readDraft(): Json | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as Json;
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

export default function AdminHost(props: AdminHostProps) {
  const [unlocked, setUnlocked] = useState(false);
  if (!unlocked) {
    return <LoginDialog onUnlock={() => setUnlocked(true)} onCancel={props.onClose} />;
  }
  return <AdminDrawer {...props} />;
}

function AdminDrawer({ committed, onDraftChange, onClose }: AdminHostProps) {
  const committedJson = useMemo(() => JSON.stringify(committed), [committed]);

  // Starting point: a saved draft if one exists, otherwise the committed kit.
  const [initial] = useState(() => {
    const draft = readDraft();
    return draft
      ? { doc: draft, restored: true }
      : { doc: cloneJson(committed), restored: false };
  });
  // Last published document: the committed prop only changes after a redeploy.
  const [baseline, setBaseline] = useState<Json>(() => cloneJson(committed));
  const [doc, setDoc] = useState<Json>(initial.doc);
  const [restored, setRestored] = useState(initial.restored);

  const [tab, setTab] = useState<TabId>('content');
  const [collapsed, setCollapsed] = useState(false);
  const [rawText, setRawText] = useState('');
  const [rawError, setRawError] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [remote, setRemote] = useState<RemoteImage[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<string[]>([]);
  const [staged, setStagedState] = useState<StagedImage[]>([]);
  const stagedRef = useRef<StagedImage[]>([]);

  function setStaged(next: StagedImage[]) {
    stagedRef.current = next;
    setStagedState(next);
  }

  // Revoke preview URLs when the editor closes.
  useEffect(() => {
    return () => {
      for (const img of stagedRef.current) URL.revokeObjectURL(img.previewUrl);
    };
  }, []);

  const allImageNames = useMemo(
    () => [...remote.map((r) => r.name), ...staged.map((s) => s.name)],
    [remote, staged],
  );
  const imageChoices = useMemo(() => {
    const gone = new Set(pendingDeletes);
    return allImageNames.filter((name) => !gone.has(name)).sort();
  }, [allImageNames, pendingDeletes]);
  const imageSet = useMemo(() => new Set(imageChoices), [imageChoices]);
  // Images the published kit already references exist in the repo even before GitHub is
  // connected (and the remote list is loaded), unless the admin staged them for deletion.
  const fileExists = useMemo(
    () => (rel: string) => {
      if (!rel.startsWith(IMAGE_PREFIX)) return false;
      const name = rel.slice(IMAGE_PREFIX.length);
      if (imageSet.has(name)) return true;
      return !pendingDeletes.includes(name) && findImageReferences(baseline, name).length > 0;
    },
    [imageSet, pendingDeletes, baseline],
  );

  const report = useMemo(() => validateKit(doc, { fileExists }), [doc, fileExists]);
  const hasErrors = report.errors.length > 0;

  // Live preview hand-off. Keep the previous draft while the current one is invalid.
  const onDraftChangeRef = useRef(onDraftChange);
  useEffect(() => {
    onDraftChangeRef.current = onDraftChange;
  }, [onDraftChange]);

  const docJson = useMemo(() => JSON.stringify(doc), [doc]);
  const baselineJson = useMemo(() => JSON.stringify(baseline), [baseline]);

  useEffect(() => {
    try {
      if (docJson === baselineJson) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, docJson);
    } catch {
      // Storage unavailable or full: the draft just is not kept across reloads.
    }
  }, [docJson, baselineJson]);

  useEffect(() => {
    if (hasErrors) return;
    // Identical to the bundled kit: pass null so the page uses the committed data.
    // Reparsing gives an untyped value; validateKit above has already checked its shape.
    if (docJson === committedJson) {
      onDraftChangeRef.current(null);
      return;
    }
    // Staged images are not deployed yet: point the preview at their local blob URLs.
    let previewJson = docJson;
    for (const img of stagedRef.current) {
      previewJson = previewJson
        .split(JSON.stringify(`./images/${img.name}`))
        .join(JSON.stringify(img.previewUrl));
    }
    onDraftChangeRef.current(JSON.parse(previewJson) as MediaKitData);
  }, [doc, docJson, hasErrors, committedJson, staged]);

  useEffect(() => {
    return () => onDraftChangeRef.current(null);
  }, []);

  function selectTab(id: TabId) {
    if (id === 'raw' && tab !== 'raw') {
      setRawText(JSON.stringify(doc, null, 2));
      setRawError(null);
    }
    setTab(id);
  }

  function applyRaw() {
    let parsed: Json;
    try {
      parsed = JSON.parse(rawText) as Json;
    } catch (err) {
      setRawError(`Invalid JSON: ${errorMessage(err)}`);
      return;
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setRawError('The document must be a JSON object.');
      return;
    }
    setRawError(null);
    setDoc(parsed);
  }

  function discardDraft() {
    if (!window.confirm('Discard unsaved edits and go back to the published kit?')) return;
    setDoc(cloneJson(baseline));
    setRestored(false);
  }

  async function addImage(file: File): Promise<string | null> {
    const problem = validateImageFile(file);
    if (problem) return problem;
    let base: string;
    try {
      base = sanitizeImageName(file.name);
    } catch (err) {
      return errorMessage(err);
    }
    let contentBase64: string;
    try {
      contentBase64 = await readAsBase64(file);
    } catch (err) {
      return errorMessage(err);
    }
    // Names are checked after the await, against the latest staged list.
    const taken = [...remote.map((r) => r.name), ...stagedRef.current.map((s) => s.name)];
    const name = uniqueImageName(base, taken);
    setStaged([
      ...stagedRef.current,
      {
        name,
        contentBase64,
        previewUrl: URL.createObjectURL(file),
        size: file.size,
      },
    ]);
    return null;
  }

  function unstageImage(name: string) {
    for (const img of stagedRef.current) {
      if (img.name === name) URL.revokeObjectURL(img.previewUrl);
    }
    setStaged(stagedRef.current.filter((img) => img.name !== name));
  }

  function stageDelete(name: string) {
    // Referenced images cannot be deleted; ImageManager disables the control too.
    if (findImageReferences(doc, name).length > 0) return;
    setPendingDeletes((prev) => (prev.includes(name) ? prev : [...prev, name]));
  }

  function undoDelete(name: string) {
    setPendingDeletes((prev) => prev.filter((n) => n !== name));
  }

  function handlePublished(snapshot: PublishedSnapshot) {
    const done = new Set(snapshot.stagedNames);
    for (const img of stagedRef.current) {
      if (done.has(img.name)) URL.revokeObjectURL(img.previewUrl);
    }
    setStaged(stagedRef.current.filter((img) => !done.has(img.name)));
    const gone = new Set(snapshot.deletedNames);
    setPendingDeletes((prev) => prev.filter((n) => !gone.has(n)));
    setBaseline(snapshot.doc);
    setRestored(false);
  }

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="no-print fixed bottom-4 right-4 z-50 rounded-sm border border-hairline bg-canvas px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-primary shadow-md"
      >
        Media kit editor
      </button>
    );
  }

  return (
    <aside
      aria-label="Media kit editor"
      className="no-print fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-hairline bg-canvas text-ink-primary shadow-xl sm:w-[28rem]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <h2 className="font-serif text-lg">Media kit editor</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => setCollapsed(true)} className={BUTTON}>
            Collapse
          </button>
          <button type="button" onClick={onClose} className={BUTTON}>
            Close
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {restored && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-2 border border-hairline bg-surface px-3 py-2 text-xs"
          >
            <span>Restored unsaved draft</span>
            <button type="button" onClick={discardDraft} className={BUTTON}>
              Discard draft
            </button>
          </div>
        )}

        <section
          aria-label="Problems"
          className="mb-4 max-h-40 overflow-y-auto border border-hairline bg-surface px-3 py-2 text-xs"
        >
          {report.errors.length === 0 && report.warnings.length === 0 ? (
            <p className="text-ink-secondary">No problems found.</p>
          ) : (
            <ul className="space-y-1">
              {report.errors.map((msg, i) => (
                <li key={`e${i}`} className="text-red-700">
                  Error: {msg}
                </li>
              ))}
              {report.warnings.map((msg, i) => (
                <li key={`w${i}`} className="text-amber-700">
                  Warning: {msg}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div
          role="tablist"
          aria-label="Editor sections"
          className="mb-4 flex gap-1 border-b border-hairline"
          onKeyDown={(event) => {
            const index = TABS.findIndex((t) => t.id === tab);
            let next: number;
            if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
            else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
            else return;
            event.preventDefault();
            selectTab(TABS[next].id);
            tabRefs.current[next]?.focus();
          }}
        >
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`admin-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`admin-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => selectTab(t.id)}
              className={`-mb-px border-b-2 px-3 py-2 text-xs font-medium ${
                tab === t.id
                  ? 'border-bronze text-ink-primary'
                  : 'border-transparent text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* All panels stay mounted so the publish token and image state survive tab switches. */}
        <div
          id="admin-panel-content"
          role="tabpanel"
          aria-labelledby="admin-tab-content"
          hidden={tab !== 'content'}
        >
          <TreeEditor doc={doc} onChange={setDoc} imageChoices={imageChoices} />
        </div>

        <div
          id="admin-panel-images"
          role="tabpanel"
          aria-labelledby="admin-tab-images"
          hidden={tab !== 'images'}
        >
          <ImageManager
            remote={remote}
            staged={staged}
            pendingDeletes={pendingDeletes}
            usageCount={(name) => findImageReferences(doc, name).length}
            onAdd={addImage}
            onStageDelete={stageDelete}
            onUndoDelete={undoDelete}
            onUnstage={unstageImage}
            remoteBase={REMOTE_BASE}
          />
        </div>

        <div
          id="admin-panel-raw"
          role="tabpanel"
          aria-labelledby="admin-tab-raw"
          hidden={tab !== 'raw'}
          className="space-y-2"
        >
          <textarea
            aria-label="Raw kit JSON"
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            spellCheck={false}
            rows={24}
            className="w-full rounded-sm border border-hairline bg-surface p-2 font-mono text-[11px] text-ink-primary focus:outline-none focus:ring-1 focus:ring-bronze"
          />
          {rawError && (
            <p role="alert" className="text-xs text-red-700">
              {rawError}
            </p>
          )}
          <button type="button" onClick={applyRaw} className={BUTTON}>
            Apply JSON
          </button>
        </div>

        <div
          id="admin-panel-publish"
          role="tabpanel"
          aria-labelledby="admin-tab-publish"
          hidden={tab !== 'publish'}
        >
          <PublishPanel
            doc={doc}
            staged={staged}
            pendingDeletes={pendingDeletes}
            hasErrors={hasErrors}
            onRemoteImages={setRemote}
            onPublished={handlePublished}
          />
        </div>
      </div>
    </aside>
  );
}
