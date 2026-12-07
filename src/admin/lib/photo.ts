// Browser-only: redraws a photo before it is uploaded. The new file carries none of the
// original's hidden details (camera, date, GPS location) and is small enough to publish.
import { fitWithin, MAX_IMAGE_BYTES, MAX_IMAGE_EDGE, outputTypeFor } from './images.ts';

const QUALITY = 0.82;
const SHRINK = 0.75;
const ATTEMPTS = 4;

function encode(source: ImageBitmap, width: number, height: number, type: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return Promise.reject(new Error('Could not prepare this photo.'));
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not prepare this photo.'))),
      type,
      QUALITY,
    );
  });
}

/**
 * The file to publish. Never falls back to the original bytes, except for GIFs: redrawing
 * would drop their animation, and they do not carry camera or location details.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  let result: Blob = file;
  if (file.type !== 'image/gif') {
    let source: ImageBitmap;
    try {
      source = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      throw new Error('This photo could not be opened. Try saving it as a JPG first.');
    }
    try {
      let edge = MAX_IMAGE_EDGE;
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const { width, height } = fitWithin(source.width, source.height, edge);
        result = await encode(source, width, height, outputTypeFor(file.type));
        if (result.size <= MAX_IMAGE_BYTES) break;
        edge = Math.round(Math.max(width, height) * SHRINK);
      }
    } finally {
      source.close();
    }
  }
  if (result.size > MAX_IMAGE_BYTES) {
    throw new Error(`This photo is still too large (max ${MAX_IMAGE_BYTES / (1024 * 1024)} MB).`);
  }
  return result;
}

/** A few characters unique to the file's contents. */
export async function contentTag(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest, 0, 4), (b) => b.toString(16).padStart(2, '0')).join('');
}
