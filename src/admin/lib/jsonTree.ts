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
