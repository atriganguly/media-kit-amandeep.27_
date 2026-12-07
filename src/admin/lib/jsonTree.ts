// Immutable helpers for editing a JSON document by path.
// Every write returns a new document; untouched branches are shared with the input.

export type Path = (string | number)[];

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

type Container = Json[] | { [k: string]: Json };

export const IMAGE_FIELD_KEYS = [
  'heroImage',
  'heroPortraitUrl',
  'ogImage',
  'logo',
  'logoUrl',
  'image',
  'imageUrl',
  'avatar',
];

/** Text that is usually longer than one line: always edited in a multi-line box. */
export const LONG_TEXT_KEYS = [
  'bio',
  'editorialBio',
  'editorialNote',
  'summary',
  'description',
  'clientQuote',
  'quote',
  'text',
  'answer',
  'pullQuote',
  'storyParagraphs',
  'privateInquiryMessage',
];

function isContainer(v: Json | undefined): v is Container {
  return v !== null && v !== undefined && typeof v === 'object';
}

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isIndex(key: string | number, length: number): key is number {
  return typeof key === 'number' && Number.isInteger(key) && key >= 0 && key < length;
}

function formatPath(path: Path): string {
  return path.length === 0 ? '(root)' : path.map(String).join('.');
}

export function getAt(doc: Json, path: Path): Json | undefined {
  let cur: Json | undefined = doc;
  for (const key of path) {
    if (!isContainer(cur)) return undefined;
    if (Array.isArray(cur)) {
      if (!isIndex(key, cur.length)) return undefined;
      cur = cur[key];
    } else {
      if (typeof key !== 'string' || !hasOwn(cur, key)) return undefined;
      cur = cur[key];
    }
  }
  return cur;
}

export function setAt(doc: Json, path: Path, value: Json): Json {
  if (path.length === 0) return value;
  const parentPath = path.slice(0, -1);
  const key = path[path.length - 1];
  const parent = getAt(doc, parentPath);
  if (!isContainer(parent)) {
    throw new Error(`Parent does not exist at ${formatPath(parentPath)}`);
  }
  let updated: Json;
  if (Array.isArray(parent)) {
    // Index == length appends; anything else outside 0..length is an error.
    if (typeof key !== 'number' || !Number.isInteger(key) || key < 0 || key > parent.length) {
      throw new Error(`Invalid array index ${String(key)} at ${formatPath(parentPath)}`);
    }
    const copy = parent.slice();
    copy[key] = value;
    updated = copy;
  } else {
    if (typeof key !== 'string') {
      throw new Error(`Object key must be a string, got ${String(key)}`);
    }
    updated = { ...parent, [key]: value };
  }
  return setAt(doc, parentPath, updated);
}

export function removeAt(doc: Json, path: Path): Json {
  if (path.length === 0) throw new Error('Cannot remove the document root');
  const parentPath = path.slice(0, -1);
  const key = path[path.length - 1];
  const parent = getAt(doc, parentPath);
  if (!isContainer(parent)) {
    throw new Error(`Parent does not exist at ${formatPath(parentPath)}`);
  }
  let updated: Json;
  if (Array.isArray(parent)) {
    if (!isIndex(key, parent.length)) {
      throw new Error(`Invalid array index ${String(key)} at ${formatPath(parentPath)}`);
    }
    const copy = parent.slice();
    copy.splice(key, 1);
    updated = copy;
  } else {
    if (typeof key !== 'string' || !hasOwn(parent, key)) {
      throw new Error(`No key ${String(key)} at ${formatPath(parentPath)}`);
    }
    const copy = { ...parent };
    delete copy[key];
    updated = copy;
  }
  return setAt(doc, parentPath, updated);
}

export function moveItem(doc: Json, arrayPath: Path, from: number, to: number): Json {
  const arr = getAt(doc, arrayPath);
  if (!Array.isArray(arr)) throw new Error(`Not an array at ${formatPath(arrayPath)}`);
  const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < arr.length;
  if (!inRange(from) || !inRange(to) || from === to) return doc;
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return setAt(doc, arrayPath, copy);
}

export function appendTo(doc: Json, arrayPath: Path, item: Json): Json {
  const arr = getAt(doc, arrayPath);
  if (!Array.isArray(arr)) throw new Error(`Not an array at ${formatPath(arrayPath)}`);
  return setAt(doc, arrayPath, [...arr, item]);
}

// Blank item shaped like `sample`: strings -> '', numbers -> 0, booleans -> false,
// arrays -> [], objects recursed. null is kept as null.
export function cloneTemplate(sample: Json): Json {
  if (sample === null) return null;
  if (typeof sample === 'string') return '';
  if (typeof sample === 'number') return 0;
  if (typeof sample === 'boolean') return false;
  if (Array.isArray(sample)) return [];
  const out: { [k: string]: Json } = {};
  for (const key of Object.keys(sample)) {
    out[key] = cloneTemplate(sample[key]);
  }
  return out;
}

function isPlainObject(v: Json | undefined): v is { [k: string]: Json } {
  return v !== null && v !== undefined && typeof v === 'object' && !Array.isArray(v);
}

// First non-empty list at `path` inside `node`. A list position in the path matches that
// position first, then any other, so a sibling's list can serve as the sample.
function firstFilledList(node: Json | undefined, path: Path): Json[] | undefined {
  if (path.length === 0) return Array.isArray(node) && node.length > 0 ? node : undefined;
  const [head, ...rest] = path;
  if (typeof head === 'number') {
    if (!Array.isArray(node)) return undefined;
    const order = [head, ...node.keys()].filter((i, n, all) => i < node.length && all.indexOf(i) === n);
    for (const i of order) {
      const hit = firstFilledList(node[i], rest);
      if (hit) return hit;
    }
    return undefined;
  }
  if (!isPlainObject(node) || !hasOwn(node, head)) return undefined;
  return firstFilledList(node[head], rest);
}

/**
 * A sample item for the list at `arrayPath`: its own first item, else the first item of the
 * same list elsewhere in `doc` (e.g. another campaign's metrics), else in `samples` (e.g. the
 * published kit and the designs' sample kits). Undefined when no example exists anywhere.
 */
export function findItemSample(doc: Json, arrayPath: Path, samples: Json[] = []): Json | undefined {
  for (const source of [doc, ...samples]) {
    const hit = firstFilledList(source, arrayPath);
    if (hit) return hit[0];
  }
  return undefined;
}

/** A short code not used by any item of `list`, e.g. `metric-3` next to `metric-1`, `metric-2`. */
export function uniqueItemId(list: Json[], arrayPath: Path): string {
  const taken = new Set(
    list.map((item) => (isPlainObject(item) && typeof item.id === 'string' ? item.id : '')).filter(Boolean),
  );
  const firstId = [...taken][0];
  let base = firstId?.replace(/-?\d+$/, '') ?? '';
  if (!base) {
    const named = [...arrayPath].reverse().find((p): p is string => typeof p === 'string') ?? 'item';
    base = named
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/(ie)?s$/, (_m, ie) => (ie ? 'y' : '')) || 'item';
  }
  let n = list.length + 1;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/**
 * A blank new item for the list at `arrayPath`, shaped like an existing example (see
 * findItemSample), with a fresh short code when items have one. Plain text when there is no
 * example anywhere.
 */
export function newListItem(doc: Json, arrayPath: Path, samples: Json[] = []): Json {
  const list = getAt(doc, arrayPath);
  if (!Array.isArray(list)) throw new Error(`Not an array at ${formatPath(arrayPath)}`);
  const sample = findItemSample(doc, arrayPath, samples);
  if (sample === undefined) return '';
  const item = cloneTemplate(sample);
  if (isPlainObject(item) && hasOwn(item, 'id') && typeof item.id === 'string') {
    item.id = uniqueItemId(list, arrayPath);
  }
  return item;
}

/** Should the text at `path` use a multi-line box? Decided by name, so it never flips mid-typing. */
export function isLongTextPath(path: Path): boolean {
  const named = [...path].reverse().find((p): p is string => typeof p === 'string');
  return named !== undefined && LONG_TEXT_KEYS.includes(named);
}

export function kindOf(v: Json): 'string' | 'number' | 'boolean' | 'null' | 'array' | 'object' {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'string') return 'string';
  if (typeof v === 'number') return 'number';
  if (typeof v === 'boolean') return 'boolean';
  return 'object';
}

export function isImageField(path: Path): boolean {
  if (path.length === 0) return false;
  const last = path[path.length - 1];
  return typeof last === 'string' && IMAGE_FIELD_KEYS.includes(last);
}

export function labelFor(key: string | number): string {
  if (typeof key === 'number') return `#${key + 1}`;
  const spaced = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
