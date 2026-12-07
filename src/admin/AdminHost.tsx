import { useEffect, useMemo, useRef, useState } from 'react';
import { launchBlocks, launchFindings } from '../../scripts/launch-rules.ts';
import { validateKit } from '../../scripts/validate-kit.ts';
import { EMPTY_EXPANDED } from '../data/expanded.ts';
import { getTemplateMeta, TEMPLATE_METAS } from '../templates/meta.ts';
import type { MediaKitData } from '../types/mediaKit.ts';
import { DesignPicker } from './DesignPicker.tsx';
import { ImageManager } from './ImageManager.tsx';
import { LoginDialog } from './LoginDialog.tsx';
import { PublishPanel, type PublishedSnapshot } from './PublishPanel.tsx';
import { TreeEditor } from './TreeEditor.tsx';
import { findImageReferences, publishedImageName, uniqueImageName, validateImageFile } from './lib/images.ts';
import { contentTag, preparePhoto } from './lib/photo.ts';
import { parseDraft, type Draft } from './lib/publishGuard.ts';
import { friendlyPath } from './lib/friendly.ts';
import {
  activePaletteId,
  activeTemplateId,
  isDemoMode,
  isHiddenPath,
  normalizeKit,
  switchPalette,
  switchTemplate,
} from './lib/templates.ts';
import type { Json } from './lib/jsonTree.ts';
import type { RemoteImage, StagedImage } from './types.ts';

export interface AdminHostProps {
  committed: MediaKitData;
  onDraftChange: (draft: MediaKitData | null) => void;
  onClose: () => void;
}

// Versioned: bump when the kit's shape changes. Older drafts are read once, brought up to the
// current shape (normalizeKit) and moved to the new key.
const DRAFT_KEY = 'mkbp-admin-draft-v3';
const LEGACY_DRAFT_KEYS = ['mkbp-admin-draft-v2', 'mkbp-admin-draft'];
const IMAGE_PREFIX = 'images/';
const REMOTE_BASE = './images/';
const BUTTON =
  'rounded-sm border border-hairline px-2.5 py-1 text-xs font-medium hover:bg-surface disabled:opacity-50';

type TabId = 'content' | 'design' | 'images' | 'publish';
const TABS: { id: TabId; label: string }[] = [
  { id: 'content', label: 'Edit' },
  { id: 'design', label: 'Design' },
  { id: 'images', label: 'Photos' },
  { id: 'publish', label: 'Go live' },
];

function cloneJson(value: unknown): Json {
  return JSON.parse(JSON.stringify(value)) as Json;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong.';
}

function readDraft(): Draft | null {
  try {
    for (const key of [DRAFT_KEY, ...LEGACY_DRAFT_KEYS]) {
      const raw = localStorage.getItem(key);
      if (raw !== null) return parseDraft(raw);
    }
    return null;
  } catch {
    return null;
  }
}

/** Example kits that shape new list items when a list is empty (see newListItem). */
const SAMPLE_KITS: Json[] = [
  { expanded: EMPTY_EXPANDED } as unknown as Json,
  ...TEMPLATE_METAS.map((t) => cloneJson(t.demo)),
];

function readAsBase64(file: Blob): Promise<string> {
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
    if (draft) return { ...draft, restored: true };
    const doc = normalizeKit(cloneJson(committed));
    return { doc, base: doc, restored: false };
  });
  // Last published document: the committed prop only changes after a redeploy.
  const [baseline, setBaseline] = useState<Json>(() => normalizeKit(cloneJson(committed)));
  const [doc, setDoc] = useState<Json>(initial.doc);
  // The published kit the current edits started from (see publishGuard).
  const [base, setBase] = useState<Json | null>(initial.base);
  const [restored, setRestored] = useState(initial.restored);

  const [tab, setTab] = useState<TabId>('content');
  const [collapsed, setCollapsed] = useState(false);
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
  // Placeholder/demo content: a heads-up while demo mode is on, a blocker once it is off.
  const launch = useMemo(() => {
    const findings = launchFindings(JSON.stringify(doc, null, 2), doc);
    return { findings, blocking: launchBlocks(doc, findings) };
  }, [doc]);
  const hasErrors = report.errors.length > 0 || launch.blocking;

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
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ doc: JSON.parse(docJson), base }));
      for (const key of LEGACY_DRAFT_KEYS) localStorage.removeItem(key);
    } catch {
      // Storage unavailable or full: the draft just is not kept across reloads.
    }
  }, [docJson, baselineJson, base]);

  useEffect(() => {
    if (report.errors.length > 0) return;
    // Identical to the bundled kit: pass null so the page uses the committed data.
    // Reparsing gives an untyped value; validateKit above has already checked its shape.
    if (docJson === committedJson) {
      onDraftChangeRef.current(null);
      return;
    }
    // Staged images are not deployed yet: point the preview at their local blob URLs.
    let previewJson = docJson;
    for (const img of stagedRef.current) {
      for (const ref of [`./images/${img.name}`, `images/${img.name}`]) {
        previewJson = previewJson.split(JSON.stringify(ref)).join(JSON.stringify(img.previewUrl));
      }
    }
    onDraftChangeRef.current(JSON.parse(previewJson) as MediaKitData);
  }, [doc, docJson, report.errors.length, committedJson, staged]);

  useEffect(() => {
    return () => onDraftChangeRef.current(null);
  }, []);

  function selectTab(id: TabId) {
    setTab(id);
  }

  const activeDesign = useMemo(() => activeTemplateId(doc), [doc]);
  const demoOn = useMemo(() => isDemoMode(doc), [doc]);
  const activePalette = useMemo(() => activePaletteId(doc), [doc]);
  const itemSamples = useMemo(
    () => [baseline, cloneJson(getTemplateMeta(activeDesign).demo), ...SAMPLE_KITS],
    [baseline, activeDesign],
  );

  function choosePalette(id: string) {
    try {
      setDoc(switchPalette(doc, id));
    } catch (err) {
      window.alert(errorMessage(err));
    }
  }

  function chooseDesign(id: string) {
    if (id === activeDesign) return;
    if (
      demoOn &&
      !window.confirm(
        'Switching designs replaces your sample content with the new design’s sample content. Continue?',
      )
    ) {
      return;
    }
    try {
      setDoc(switchTemplate(doc, id));
    } catch (err) {
      window.alert(errorMessage(err));
    }
  }

  function discardDraft() {
    if (!window.confirm('Start over? Your unsaved edits will be erased.')) return;
    setDoc(cloneJson(baseline));
    setBase(baseline);
    setRestored(false);
  }

  /** Drops the draft in favour of the kit as it is on the site right now. */
  function loadLive(live: Json) {
    const next = normalizeKit(live);
    setDoc(next);
    setBaseline(next);
    setBase(next);
    setPendingDeletes([]);
    setRestored(false);
  }

  async function addImage(file: File): Promise<string | null> {
    const problem = validateImageFile(file);
    if (problem) return problem;
    let photo: Blob;
    let contentBase64: string;
    let fileName: string;
    try {
      photo = await preparePhoto(file);
      contentBase64 = await readAsBase64(photo);
      fileName = publishedImageName(file.name, photo.type, await contentTag(photo));
    } catch (err) {
      return errorMessage(err);
    }
    // Names are checked after the await, against the latest staged list.
    const taken = [...remote.map((r) => r.name), ...stagedRef.current.map((s) => s.name)];
    const name = uniqueImageName(fileName, taken);
    setStaged([
      ...stagedRef.current,
      {
        name,
        contentBase64,
        previewUrl: URL.createObjectURL(photo),
        size: photo.size,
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
    setBase(snapshot.doc);
    setRestored(false);
  }

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="no-print fixed bottom-4 right-4 z-50 rounded-sm border border-hairline bg-canvas px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-primary shadow-md"
      >
        Edit your kit ✏️
      </button>
    );
  }

  return (
    <aside
      aria-label="Your kit editor"
      className="no-print fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-hairline bg-canvas text-ink-primary shadow-xl sm:w-[28rem]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <h2 className="font-serif text-lg">Your kit editor ✨</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => setCollapsed(true)} className={BUTTON}>
            Hide
          </button>
          <button type="button" onClick={onClose} className={BUTTON}>
            Done
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {restored && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-2 border border-hairline bg-surface px-3 py-2 text-xs"
          >
            <span>Welcome back! Your unsaved edits are still here.</span>
            <button type="button" onClick={discardDraft} className={BUTTON}>
              Start over
            </button>
          </div>
        )}

        <section
          aria-label="Needs a look"
          className="mb-4 max-h-48 overflow-y-auto border border-hairline bg-surface px-3 py-2 text-xs"
        >
          {report.errors.length === 0 && report.warnings.length === 0 && launch.findings.length === 0 ? (
            <p className="text-ink-secondary">All good ✓ Nothing to fix.</p>
          ) : (
            <>
              <p className="mb-1 font-medium text-ink-primary">Needs a look</p>
              <ul className="space-y-1">
                {report.errors.map((msg, i) => (
                  <li key={`e${i}`} className="text-red-700">
                    {friendlyPath(msg)}
                  </li>
                ))}
                {launch.findings.map((f, i) => (
                  <li key={`l${i}`} className={launch.blocking ? 'text-red-700' : 'text-amber-700'}>
                    {f.friendly}
                  </li>
                ))}
                {report.warnings.map((msg, i) => (
                  <li key={`w${i}`} className="text-amber-700">
                    {friendlyPath(msg)}
                  </li>
                ))}
              </ul>
              {launch.blocking && (
                <p className="mt-2 text-ink-secondary">
                  Your kit can’t go live until the red items are fixed.
                </p>
              )}
            </>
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
          <TreeEditor
            doc={doc}
            onChange={setDoc}
            imageChoices={imageChoices}
            isHidden={(path) => isHiddenPath(path, activeDesign)}
            itemSamples={itemSamples}
          />
        </div>

        <div
          id="admin-panel-design"
          role="tabpanel"
          aria-labelledby="admin-tab-design"
          hidden={tab !== 'design'}
        >
          <DesignPicker
            activeId={activeDesign}
            demoMode={demoOn}
            onChoose={chooseDesign}
            paletteId={activePalette}
            onChoosePalette={choosePalette}
          />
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
          id="admin-panel-publish"
          role="tabpanel"
          aria-labelledby="admin-tab-publish"
          hidden={tab !== 'publish'}
        >
          <PublishPanel
            doc={doc}
            base={base}
            onLoadLive={loadLive}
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
