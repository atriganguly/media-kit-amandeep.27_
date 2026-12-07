import { useState, type ChangeEvent, type ReactNode } from 'react';
import type { ImageManagerProps } from './types.ts';

const buttonClass =
  'rounded border border-hairline px-2 py-0.5 text-xs text-ink-secondary hover:text-ink-primary disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-1 focus:ring-bronze';
const badgeClass =
  'rounded border border-bronze px-1.5 py-px text-[10px] uppercase tracking-wide text-bronze';
const deleteBadgeClass =
  'rounded border border-ink-secondary px-1.5 py-px text-[10px] uppercase tracking-wide text-ink-secondary';

function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatUsage(count: number): string {
  return `Used in ${count} ${count === 1 ? 'spot' : 'spots'}`;
}

export function ImageManager(props: ImageManagerProps) {
  const { remote, staged, pendingDeletes, usageCount, onAdd, onStageDelete, onUndoDelete, onUnstage, remoteBase } =
    props;
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    setBusy(true);
    setErrors([]);
    const messages: string[] = [];
    try {
      for (const file of files) {
        try {
          const error = await onAdd(file);
          if (error) messages.push(`${file.name}: ${error}`);
        } catch (err) {
          messages.push(`${file.name}: ${err instanceof Error ? err.message : 'Upload failed'}`);
        }
      }
    } finally {
      setErrors(messages);
      setBusy(false);
      input.value = '';
    }
  }

  const cards: ReactNode[] = [];

  remote.forEach((image) => {
    const pending = pendingDeletes.includes(image.name);
    const usage = usageCount(image.name);
    const deleteTitle =
      usage > 0
        ? 'This photo is still used on your kit. Swap it out first.'
        : 'Delete this photo when you go live.';
    cards.push(
      <li
        key={`remote-${image.name}`}
        className="flex flex-col overflow-hidden rounded border border-hairline bg-surface"
      >
        <div className="aspect-square bg-canvas">
          <img
            src={remoteBase + image.name}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover ${pending ? 'opacity-50' : ''}`}
          />
        </div>
        <div className="space-y-1 p-2">
          <div className="flex items-center justify-between gap-2">
            <span
              title={image.name}
              className={`truncate text-xs font-medium text-ink-primary ${pending ? 'line-through' : ''}`}
            >
              {image.name}
            </span>
            {pending && <span className={deleteBadgeClass}>Will be removed</span>}
          </div>
          <p className="text-xs text-ink-secondary">
            {formatKb(image.size)} · {formatUsage(usage)}
          </p>
          {pending ? (
            <button
              type="button"
              className={buttonClass}
              aria-label={`Undo delete of ${image.name}`}
              onClick={() => onUndoDelete(image.name)}
            >
              Undo
            </button>
          ) : (
            <button
              type="button"
              className={buttonClass}
              aria-label={`Delete ${image.name}`}
              title={deleteTitle}
              disabled={usage > 0}
              onClick={() => onStageDelete(image.name)}
            >
              Delete
            </button>
          )}
        </div>
      </li>,
    );
  });

  staged.forEach((image) => {
    cards.push(
      <li
        key={`staged-${image.name}`}
        className="flex flex-col overflow-hidden rounded border border-hairline bg-surface"
      >
        <div className="aspect-square bg-canvas">
          <img src={image.previewUrl} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="space-y-1 p-2">
          <div className="flex items-center justify-between gap-2">
            <span title={image.name} className="truncate text-xs font-medium text-ink-primary">
              {image.name}
            </span>
            <span className={badgeClass}>New</span>
          </div>
          <p className="text-xs text-ink-secondary">
            {formatKb(image.size)} · {formatUsage(usageCount(image.name))}
          </p>
          <button
            type="button"
            className={buttonClass}
            aria-label={`Remove ${image.name}`}
            onClick={() => onUnstage(image.name)}
          >
            Remove
          </button>
        </div>
      </li>,
    );
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-secondary">Upload photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              onChange={handleFiles}
              className="text-xs text-ink-primary file:mr-2 file:rounded file:border file:border-hairline file:bg-canvas file:px-2 file:py-1 file:text-xs"
            />
          </label>
          <p className="text-xs text-ink-secondary">
            JPG, PNG, WebP, AVIF or GIF. Photos are resized for the web, and hidden details such as where they were taken are removed. New photos go live when you press Go live.
          </p>
          {busy && <p className="text-xs text-ink-secondary">Adding images…</p>}
        </div>
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded border border-bronze p-2 text-xs text-ink-primary">
          {errors.map((message, i) => (
            <li key={i}>{message}</li>
          ))}
        </ul>
      )}

      {cards.length === 0 ? (
        <p className="text-xs text-ink-secondary">Your current photos show up here once you unlock publishing. Photos you add now appear straight away.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{cards}</ul>
      )}
    </section>
  );
}
