import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  appendTo,
  cloneTemplate,
  getAt,
  isImageField,
  kindOf,
  labelFor,
  moveItem,
  removeAt,
  setAt,
  type Json,
} from '../src/admin/lib/jsonTree.ts';
import {
  ALLOWED_IMAGE_TYPES,
  IMAGE_DIR,
  MAX_UPLOAD_BYTES,
  findImageReferences,
  imageFileFromRef,
  imageRefFor,
  sanitizeImageName,
  uniqueImageName,
  validateImageFile,
} from '../src/admin/lib/images.ts';

function doc(): Json {
  return {
    name: 'Ada',
    stats: { followers: 1200, rates: [{ label: 'Post', usd: 500 }] },
    tags: ['a', 'b', 'c'],
    active: true,
    nothing: null,
  };
}

describe('getAt', () => {
  it('reads nested values by path', () => {
    const d = doc();
    assert.equal(getAt(d, ['name']), 'Ada');
    assert.equal(getAt(d, ['stats', 'rates', 0, 'usd']), 500);
    assert.equal(getAt(d, []), d);
  });

  it('returns undefined for missing or mistyped paths', () => {
    const d = doc();
    assert.equal(getAt(d, ['missing']), undefined);
    assert.equal(getAt(d, ['tags', 5]), undefined);
    assert.equal(getAt(d, ['tags', -1]), undefined);
    assert.equal(getAt(d, ['tags', 'x']), undefined);
    assert.equal(getAt(d, ['name', 'x']), undefined);
    assert.equal(getAt(d, ['nothing', 'x']), undefined);
    assert.equal(getAt(d, ['stats', 'constructor']), undefined);
  });
});

describe('setAt', () => {
  it('sets a nested value without mutating the original', () => {
    const d = doc();
    const snapshot = JSON.stringify(d);
    const next = setAt(d, ['stats', 'followers'], 1500);
    assert.equal(getAt(next, ['stats', 'followers']), 1500);
    assert.equal(JSON.stringify(d), snapshot);
    assert.notEqual(next, d);
  });

  it('shares untouched branches (structural sharing)', () => {
    const d = doc() as { stats: Json; tags: Json };
    const next = setAt(d, ['name'], 'Grace') as { stats: Json; tags: Json };
    assert.equal(next.stats, d.stats);
    assert.equal(next.tags, d.tags);
  });

  it('sets array items and appends at length', () => {
    const d = doc();
    assert.deepEqual(getAt(setAt(d, ['tags', 1], 'z'), ['tags']), ['a', 'z', 'c']);
    assert.deepEqual(getAt(setAt(d, ['tags', 3], 'd'), ['tags']), ['a', 'b', 'c', 'd']);
  });

  it('returns the value for an empty path', () => {
    assert.deepEqual(setAt(doc(), [], 42), 42);
  });

  it('throws when the parent does not exist', () => {
    assert.throws(() => setAt(doc(), ['missing', 'deep'], 1), /Parent does not exist/);
    assert.throws(() => setAt(doc(), ['tags', 9, 'x'], 1), /Parent does not exist/);
  });

  it('throws on invalid array indexes and non-string object keys', () => {
    assert.throws(() => setAt(doc(), ['tags', 7], 'x'), /Invalid array index/);
    assert.throws(() => setAt(doc(), ['tags', -1], 'x'), /Invalid array index/);
    assert.throws(() => setAt(doc(), ['stats', 0], 'x'), /must be a string/);
  });
});

describe('removeAt', () => {
  it('deletes an object key immutably', () => {
    const d = doc();
    const next = removeAt(d, ['stats', 'followers']) as { stats: Record<string, Json> };
    assert.equal('followers' in next.stats, false);
    assert.equal(getAt(d, ['stats', 'followers']), 1200);
  });

  it('splices an array item immutably', () => {
    const d = doc();
    assert.deepEqual(getAt(removeAt(d, ['tags', 0]), ['tags']), ['b', 'c']);
    assert.deepEqual(getAt(d, ['tags']), ['a', 'b', 'c']);
  });

  it('throws for the root, missing keys and bad indexes', () => {
    assert.throws(() => removeAt(doc(), []), /root/);
    assert.throws(() => removeAt(doc(), ['nope']), /No key/);
    assert.throws(() => removeAt(doc(), ['tags', 3]), /Invalid array index/);
    assert.throws(() => removeAt(doc(), ['ghost', 'x']), /Parent does not exist/);
  });
});

describe('moveItem', () => {
  it('reorders items within an array', () => {
    const d = doc();
    assert.deepEqual(getAt(moveItem(d, ['tags'], 0, 2), ['tags']), ['b', 'c', 'a']);
    assert.deepEqual(getAt(moveItem(d, ['tags'], 2, 0), ['tags']), ['c', 'a', 'b']);
    assert.deepEqual(getAt(d, ['tags']), ['a', 'b', 'c']);
  });

  it('is a no-op for same, out-of-range or non-integer indexes', () => {
    const d = doc();
    assert.equal(moveItem(d, ['tags'], 1, 1), d);
    assert.equal(moveItem(d, ['tags'], 0, 3), d);
    assert.equal(moveItem(d, ['tags'], -1, 0), d);
    assert.equal(moveItem(d, ['tags'], 0.5, 1), d);
  });

  it('throws when the target is not an array', () => {
    assert.throws(() => moveItem(doc(), ['name'], 0, 1), /Not an array/);
  });
});

describe('appendTo', () => {
  it('appends an item immutably', () => {
    const d = doc();
    const next = appendTo(d, ['tags'], 'd');
    assert.deepEqual(getAt(next, ['tags']), ['a', 'b', 'c', 'd']);
    assert.deepEqual(getAt(d, ['tags']), ['a', 'b', 'c']);
  });

  it('appends to a nested array', () => {
    const next = appendTo(doc(), ['stats', 'rates'], { label: '', usd: 0 });
    assert.equal(getAt(next, ['stats', 'rates', 1, 'usd']), 0);
  });

  it('throws when the target is not an array', () => {
    assert.throws(() => appendTo(doc(), ['stats'], 1), /Not an array/);
    assert.throws(() => appendTo(doc(), ['missing'], 1), /Not an array/);
  });
});

describe('cloneTemplate', () => {
  it('blanks scalars and keeps the shape', () => {
    const sample: Json = {
      id: 'abc',
      name: 'Ada',
      count: 7,
      flag: true,
      tags: ['x'],
      nested: { label: 'Post', usd: 500, ok: false },
      nothing: null,
    };
    assert.deepEqual(cloneTemplate(sample), {
      id: '',
      name: '',
      count: 0,
      flag: false,
      tags: [],
      nested: { label: '', usd: 0, ok: false },
      nothing: null,
    });
  });

  it('does not alias the sample', () => {
    const sample = { nested: { label: 'x' } } as Json;
    const clone = cloneTemplate(sample) as { nested: Record<string, Json> };
    clone.nested.label = 'changed';
    assert.equal((sample as { nested: { label: string } }).nested.label, 'x');
  });
});

describe('kindOf', () => {
  it('classifies every JSON kind', () => {
    assert.equal(kindOf('s'), 'string');
    assert.equal(kindOf(1), 'number');
    assert.equal(kindOf(false), 'boolean');
    assert.equal(kindOf(null), 'null');
    assert.equal(kindOf([]), 'array');
    assert.equal(kindOf({}), 'object');
  });
});

describe('isImageField', () => {
  it('matches the known image keys in last position', () => {
    for (const key of ['heroImage', 'heroPortraitUrl', 'ogImage', 'logo', 'logoUrl', 'image', 'imageUrl']) {
      assert.equal(isImageField(['brand', key]), true, key);
    }
  });

  it('is case-sensitive and only checks the last key', () => {
    assert.equal(isImageField(['heroimage']), false);
    assert.equal(isImageField(['HeroImage']), false);
    assert.equal(isImageField(['heroImage', 'caption']), false);
    assert.equal(isImageField(['images', 0]), false);
    assert.equal(isImageField([]), false);
    assert.equal(isImageField(['name']), false);
  });
});

describe('labelFor', () => {
  it('turns camelCase keys into sentence-case labels', () => {
    assert.equal(labelFor('heroImage'), 'Hero image');
    assert.equal(labelFor('startingPriceUsd'), 'Starting price usd');
    assert.equal(labelFor('name'), 'Name');
  });

  it('keeps consecutive capitals together', () => {
    assert.equal(labelFor('logoURL'), 'Logo url');
  });

  it('numbers array indexes from 1', () => {
    assert.equal(labelFor(0), '#1');
    assert.equal(labelFor(4), '#5');
  });
});

describe('sanitizeImageName', () => {
  it('strips directories, spaces and accents, and lowercases', () => {
    assert.equal(sanitizeImageName('../Évil Name (1).JPG'), 'vil-name-1.jpg');
    assert.equal(sanitizeImageName('C:\\Users\\Me\\My Photo.PNG'), 'my-photo.png');
    assert.equal(sanitizeImageName('/abs/path/Hero_Shot.webp'), 'hero_shot.webp');
  });

  it('keeps a valid name unchanged', () => {
    assert.equal(sanitizeImageName('portrait-2.avif'), 'portrait-2.avif');
    assert.equal(sanitizeImageName('a.b.gif'), 'a.b.gif');
  });

  it('accepts every allowed extension', () => {
    for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']) {
      assert.equal(sanitizeImageName(`x.${ext}`), `x.${ext}`);
    }
  });

  it('falls back to "image" when the base is empty', () => {
    assert.equal(sanitizeImageName('!!!.png'), 'image.png');
    assert.equal(sanitizeImageName('.png'), 'image.png');
    assert.equal(sanitizeImageName('.jpg'), 'image.jpg');
  });

  it('trims dashes and dots from the base edges', () => {
    assert.equal(sanitizeImageName('--hi--.png'), 'hi.png');
    assert.equal(sanitizeImageName('..hi..png.png'), 'hi..png.png');
  });

  it('caps the base at 80 characters', () => {
    const out = sanitizeImageName(`${'a'.repeat(200)}.jpg`);
    assert.equal(out, `${'a'.repeat(80)}.jpg`);
  });

  it('rejects disallowed or missing extensions', () => {
    assert.throws(() => sanitizeImageName('script.js'), /Unsupported image extension: js/);
    assert.throws(() => sanitizeImageName('shell.php.exe'), /exe/);
    assert.throws(() => sanitizeImageName('noext'), /\(none\)/);
    assert.throws(() => sanitizeImageName('photo.'), /\(none\)/);
  });
});

describe('uniqueImageName', () => {
  it('returns the name when it is free', () => {
    assert.equal(uniqueImageName('a.png', ['b.png']), 'a.png');
    assert.equal(uniqueImageName('a.png', []), 'a.png');
  });

  it('appends -2, -3 before the extension until free', () => {
    assert.equal(uniqueImageName('a.png', ['a.png']), 'a-2.png');
    assert.equal(uniqueImageName('a.png', new Set(['a.png', 'a-2.png'])), 'a-3.png');
  });

  it('works for names without an extension', () => {
    assert.equal(uniqueImageName('a', ['a']), 'a-2');
  });
});

describe('image refs', () => {
  it('builds refs relative to the site root', () => {
    assert.equal(imageRefFor('a.png'), './images/a.png');
    assert.equal(IMAGE_DIR, 'public/images');
  });

  it('extracts file names from refs', () => {
    assert.equal(imageFileFromRef('./images/a.png'), 'a.png');
    assert.equal(imageFileFromRef('images/a.png'), 'a.png');
  });

  it('rejects refs that are not a single file in the image folder', () => {
    assert.equal(imageFileFromRef('https://example.com/a.png'), null);
    assert.equal(imageFileFromRef('/images/a.png'), null);
    assert.equal(imageFileFromRef('./images/sub/a.png'), null);
    assert.equal(imageFileFromRef('./images/'), null);
    assert.equal(imageFileFromRef('./images/..\\a.png'), null);
    assert.equal(imageFileFromRef('./other/a.png'), null);
  });
});

describe('validateImageFile', () => {
  it('accepts allowed types within the size limit', () => {
    for (const type of ALLOWED_IMAGE_TYPES) {
      assert.equal(validateImageFile({ type, size: 1000, name: 'a.jpg' }), null);
    }
    assert.equal(validateImageFile({ type: 'image/png', size: MAX_UPLOAD_BYTES, name: 'a.png' }), null);
  });

  it('rejects disallowed types', () => {
    assert.match(validateImageFile({ type: 'image/svg+xml', size: 10, name: 'a.svg' }) ?? '', /Unsupported file type/);
    assert.match(validateImageFile({ type: '', size: 10, name: 'a.jpg' }) ?? '', /unknown/);
  });

  it('rejects files over the size limit', () => {
    assert.match(
      validateImageFile({ type: 'image/png', size: MAX_UPLOAD_BYTES + 1, name: 'a.png' }) ?? '',
      /too large/,
    );
  });

  it('rejects names that cannot be sanitised', () => {
    assert.match(validateImageFile({ type: 'image/png', size: 10, name: 'a.exe' }) ?? '', /exe/);
  });
});

describe('findImageReferences', () => {
  it('finds every string leaf that points at the file', () => {
    const ref = imageRefFor('hero.png');
    const d: Json = {
      brand: { heroImage: ref, logo: './images/other.png' },
      creators: [{ heroPortraitUrl: ref }, { heroPortraitUrl: 'https://x.test/y.png' }],
      notes: `see ${ref}`,
      count: 3,
    };
    assert.deepEqual(findImageReferences(d, 'hero.png'), [
      ['brand', 'heroImage'],
      ['creators', 0, 'heroPortraitUrl'],
    ]);
  });

  it('returns an empty list when nothing matches', () => {
    assert.deepEqual(findImageReferences(doc(), 'nope.png'), []);
  });

  it('does not match object keys, only values', () => {
    const d: Json = { [imageRefFor('a.png')]: 'x' };
    assert.deepEqual(findImageReferences(d, 'a.png'), []);
  });
});
