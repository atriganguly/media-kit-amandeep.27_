import type { Json, Path } from './jsonTree.ts';

export const IMAGE_DIR = 'public/images';
/** Largest photo that gets published. */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
/** Largest photo that can be picked; it is shrunk before publishing. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
/** Longest side of a published photo, in pixels. */
export const MAX_IMAGE_EDGE = 2000;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'];
const MAX_BASE_LENGTH = 80;

function trimEdges(s: string): string {
  return s.replace(/^[-.]+/, '').replace(/[-.]+$/, '');
}

export function sanitizeImageName(original: string): string {
  const basename = original.split(/[\\/]/).pop() ?? '';
  const lower = basename.toLowerCase();
  const dot = lower.lastIndexOf('.');
  const ext = dot >= 0 ? lower.slice(dot + 1) : '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw new Error(`Unsupported image extension: ${ext || '(none)'}`);
  }
  const rawBase = lower.slice(0, dot);
  let base = trimEdges(rawBase.replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-'));
  base = trimEdges(base.slice(0, MAX_BASE_LENGTH));
  if (base === '') base = 'image';
  return `${base}.${ext}`;
}

export function uniqueImageName(name: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(name)) return name;
  const dot = name.lastIndexOf('.');
  const base = dot >= 0 ? name.slice(0, dot) : name;
  const ext = dot >= 0 ? name.slice(dot) : '';
  let n = 2;
  while (used.has(`${base}-${n}${ext}`)) n++;
  return `${base}-${n}${ext}`;
}

/** Size that fits inside a square of side `edge`, keeping proportions and never enlarging. */
export function fitWithin(width: number, height: number, edge: number): { width: number; height: number } {
  const scale = Math.min(1, edge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** Format a redrawn photo is saved in. Browsers cannot write AVIF, so it becomes WebP. */
export function outputTypeFor(type: string): string {
  return type === 'image/avif' ? 'image/webp' : type;
}

/**
 * Published file name: the cleaned original name, a tag from the contents (so two different
 * "IMG_0001.jpg" never replace each other) and the extension of the format actually written.
 */
export function publishedImageName(original: string, type: string, tag: string): string {
  const clean = sanitizeImageName(original);
  const dot = clean.lastIndexOf('.');
  const extension = type === 'image/jpeg' ? 'jpg' : type.replace('image/', '');
  return sanitizeImageName(`${clean.slice(0, dot).slice(0, MAX_BASE_LENGTH - tag.length - 1)}-${tag}.${extension}`);
}

export function imageRefFor(fileName: string): string {
  return `./images/${fileName}`;
}

export function imageFileFromRef(ref: string): string | null {
  let rest: string;
  if (ref.startsWith('./images/')) rest = ref.slice('./images/'.length);
  else if (ref.startsWith('images/')) rest = ref.slice('images/'.length);
  else return null;
  if (rest === '' || rest.includes('/') || rest.includes('\\')) return null;
  return rest;
}

export function validateImageFile(file: { type: string; size: number; name: string }): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported file type: ${file.type || 'unknown'}`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `Image is too large (max ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB)`;
  }
  try {
    sanitizeImageName(file.name);
  } catch (err) {
    return err instanceof Error ? err.message : 'Invalid file name';
  }
  return null;
}

/** Does `value` point at public/images/<fileName>? Accepts `./images/x` and `images/x`. */
export function isImageRefTo(value: string, fileName: string): boolean {
  return imageFileFromRef(value.trim().split(/[?#]/)[0]) === fileName;
}

/** Every place in `doc` that uses public/images/<fileName> (either way of writing it). */
export function findImageReferences(doc: Json, fileName: string): Path[] {
  const out: Path[] = [];
  const walk = (node: Json, path: Path): void => {
    if (typeof node === 'string') {
      if (isImageRefTo(node, fileName)) out.push(path);
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((child, i) => walk(child, [...path, i]));
      return;
    }
    for (const key of Object.keys(node)) {
      walk(node[key], [...path, key]);
    }
  };
  walk(doc, []);
  return out;
}
