import { useId, type ReactNode } from 'react';
import type { TreeEditorProps } from './types.ts';
import {
  appendTo,
  cloneTemplate,
  isImageField,
  moveItem,
  removeAt,
  setAt,
  type Json,
  type Path,
} from './lib/jsonTree.ts';
import { imageFileFromRef, imageRefFor } from './lib/images.ts';
import { friendlyKey } from './lib/friendly.ts';

type JsonObject = { [k: string]: Json };

interface Ctx {
  doc: Json;
  onChange: (next: Json) => void;
  imageChoices: string[];
  idPrefix: string;
  isHidden?: (path: Path) => boolean;
}

const LONG_TEXT_LENGTH = 80;

const inputClass =
  'w-full rounded border border-hairline bg-canvas px-2 py-1 text-xs text-ink-primary focus:outline-none focus:ring-1 focus:ring-bronze';
const labelClass = 'text-xs font-medium text-ink-secondary';
const buttonClass =
  'rounded border border-hairline px-2 py-0.5 text-xs text-ink-secondary hover:text-ink-primary disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-1 focus:ring-bronze';
const sectionClass = 'rounded border border-hairline bg-surface';

function isObject(v: Json): v is JsonObject {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function idFor(ctx: Ctx, path: Path): string {
  return [ctx.idPrefix, ...path.map((p) => encodeURIComponent(String(p)))].join('-');
}

function commit(ctx: Ctx, path: Path, value: Json): void {
  ctx.onChange(setAt(ctx.doc, path, value));
}

// Nearest named (non-list) key above a path, used to pick the right friendly label.
function parentKeyOf(path: Path): string | undefined {
  for (let i = path.length - 1; i >= 0; i--) {
    const p = path[i];
    if (typeof p === 'string') return p;
  }
  return undefined;
}

export function TreeEditor(props: TreeEditorProps) {
  const idPrefix = useId();
  const ctx: Ctx = {
    doc: props.doc,
    onChange: props.onChange,
    imageChoices: props.imageChoices,
    idPrefix,
    isHidden: props.isHidden,
  };
  return (
    <div className="space-y-4">
      {isObject(props.doc)
        ? renderObjectBody(ctx, props.doc, [], 'Your kit')
        : renderNode(ctx, 'Your kit', props.doc, [])}
    </div>
  );
}

function renderObjectBody(ctx: Ctx, obj: JsonObject, path: Path, label: string): ReactNode {
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">{label}</legend>
      {Object.keys(obj)
        .filter((key) => !ctx.isHidden?.([...path, key]))
        .map((key) => (
        <div key={key}>
          {renderNode(ctx, friendlyKey(key, parentKeyOf(path)), obj[key], [...path, key])}
        </div>
      ))}
    </fieldset>
  );
}

function renderNode(ctx: Ctx, label: string, value: Json, path: Path): ReactNode {
  if (Array.isArray(value)) return renderArray(ctx, label, value, path);
  if (isObject(value)) {
    const count = Object.keys(value).length;
    return renderCollapsible(label, `${count} ${count === 1 ? 'item' : 'items'}`, renderObjectBody(ctx, value, path, label));
  }
  return renderScalar(ctx, label, value, path);
}

function renderCollapsible(label: string, meta: string, body: ReactNode): ReactNode {
  return (
    <details className={sectionClass}>
      <summary className="cursor-pointer select-none px-3 py-2 text-xs font-medium text-ink-primary">
        {label} <span className="font-normal text-ink-secondary">({meta})</span>
      </summary>
      <div className="space-y-3 border-t border-hairline p-3">{body}</div>
    </details>
  );
}

function renderArray(ctx: Ctx, label: string, arr: Json[], path: Path): ReactNode {
  const body = (
    <div className="space-y-3">
      {arr.length === 0 && <p className="text-xs text-ink-secondary">Nothing here yet.</p>}
      <ol className="space-y-3">
        {arr.map((item, i) => (
          <li key={i} className="avoid-break space-y-2 rounded border border-hairline bg-canvas p-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass}
                disabled={i === 0}
                aria-label={`Move ${friendlyKey(i)} of ${label} up`}
                onClick={() => ctx.onChange(moveItem(ctx.doc, path, i, i - 1))}
              >
                Move up
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={i === arr.length - 1}
                aria-label={`Move ${friendlyKey(i)} of ${label} down`}
                onClick={() => ctx.onChange(moveItem(ctx.doc, path, i, i + 1))}
              >
                Move down
              </button>
              <button
                type="button"
                className={buttonClass}
                aria-label={`Delete ${friendlyKey(i)} of ${label}`}
                onClick={() => {
                  if (window.confirm("Delete this? This can't be undone (but you can reset all edits any time).")) {
                    ctx.onChange(removeAt(ctx.doc, [...path, i]));
                  }
                }}
              >
                Delete
              </button>
            </div>
            {renderNode(ctx, friendlyKey(i), item, [...path, i])}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className={buttonClass}
        onClick={() => ctx.onChange(appendTo(ctx.doc, path, arr.length > 0 ? cloneTemplate(arr[0]) : ''))}
      >
        Add another
      </button>
    </div>
  );
  return renderCollapsible(label, `${arr.length} ${arr.length === 1 ? 'item' : 'items'}`, body);
}

function renderScalar(ctx: Ctx, label: string, value: Json, path: Path): ReactNode {
  const id = idFor(ctx, path);

  if (value === null) {
    return (
      <div className="grid gap-1">
        <span className={labelClass}>{label}</span>
        <span className="font-mono text-xs text-ink-secondary">null</span>
      </div>
    );
  }

  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-xs text-ink-primary">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => commit(ctx, path, e.currentTarget.checked)}
        />
        {label}
      </label>
    );
  }

  if (typeof value === 'number') {
    return (
      <div className="grid gap-1">
        <label htmlFor={id} className={labelClass}>{label}</label>
        <input
          id={id}
          type="number"
          className={inputClass}
          value={value}
          onChange={(e) => {
            const n = e.currentTarget.valueAsNumber;
            if (!Number.isNaN(n)) commit(ctx, path, n);
          }}
        />
      </div>
    );
  }

  if (typeof value === 'string') {
    if (isImageField(path)) return renderImageField(ctx, value, path, id);

    if (value.length > LONG_TEXT_LENGTH || value.includes('\n')) {
      return (
        <div className="grid gap-1">
          <label htmlFor={id} className={labelClass}>{label}</label>
          <textarea
            id={id}
            rows={3}
            className={inputClass}
            value={value}
            onChange={(e) => commit(ctx, path, e.currentTarget.value)}
          />
        </div>
      );
    }

    return (
      <div className="grid gap-1">
        <label htmlFor={id} className={labelClass}>{label}</label>
        <input
          id={id}
          type="text"
          className={inputClass}
          value={value}
          onChange={(e) => commit(ctx, path, e.currentTarget.value)}
        />
      </div>
    );
  }

  return null;
}

function renderImageField(ctx: Ctx, value: string, path: Path, id: string): ReactNode {
  const selectId = `${id}-select`;
  const file = imageFileFromRef(value);
  const selected = file !== null && ctx.imageChoices.includes(file) ? imageRefFor(file) : '';

  return (
    <div className="grid gap-1">
      <label htmlFor={selectId} className={labelClass}>Photo</label>
      <select
        id={selectId}
        className={inputClass}
        value={selected}
        onChange={(e) => {
          const next = e.currentTarget.value;
          if (next !== '') commit(ctx, path, next);
          else if (file !== null) commit(ctx, path, '');
        }}
      >
        <option value="">Pick a photo…</option>
        {ctx.imageChoices.map((name) => (
          <option key={name} value={imageRefFor(name)}>
            {name}
          </option>
        ))}
      </select>
      <label htmlFor={id} className="text-xs text-ink-secondary">or paste a link</label>
      <input
        id={id}
        type="text"
        className={inputClass}
        value={value}
        onChange={(e) => commit(ctx, path, e.currentTarget.value)}
      />
      {value !== '' && (
        <img
          src={value}
          alt=""
          className="h-16 w-16 rounded border border-hairline object-cover"
        />
      )}
    </div>
  );
}
