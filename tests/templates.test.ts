import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { launchBlocks, launchFindings } from '../scripts/launch-rules.ts';
import { IMAGE_KEYS, validateKit } from '../scripts/validate-kit.ts';
import { IMAGE_FIELD_KEYS } from '../src/admin/lib/jsonTree.ts';
import { friendlyKey } from '../src/admin/lib/friendly.ts';
import { activeTemplateId, isHiddenPath, switchTemplate } from '../src/admin/lib/templates.ts';
import { DEFAULT_TEMPLATE_ID, TEMPLATE_METAS, getTemplateMeta, hasTemplate } from '../src/templates/meta.ts';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const opts = { fileExists: (rel: string) => existsSync(publicDir + rel) };
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const real = (id: string) => {
  // A creator's own kit: demo mode off, own values, on top of a design.
  const d: any = clone(getTemplateMeta(id).demo);
  d.meta.demoMode = false;
  d.creator.fullName = 'Sam Rivera';
  d.creator.handle = '@samrivera';
  d.creator.tagline = 'My own words';
  d.pricing.packages[0].startingPriceUsd = 1234;
  return d;
};

// WCAG relative luminance contrast ratio.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('template registry', () => {
  it('has unique ids, a valid default, and ids that are safe for CSS attributes', () => {
    const ids = TEMPLATE_METAS.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(hasTemplate(DEFAULT_TEMPLATE_ID));
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/);
  });

  it('falls back to the default for missing or unknown ids', () => {
    assert.equal(getTemplateMeta(undefined).id, DEFAULT_TEMPLATE_ID);
    assert.equal(getTemplateMeta('nope').id, DEFAULT_TEMPLATE_ID);
    assert.equal(hasTemplate('nope'), false);
  });

  for (const t of TEMPLATE_METAS) {
    describe(`design "${t.id}"`, () => {
      it('has demo data that passes validation, in demo mode, tagged with its own id', () => {
        const { errors } = validateKit(t.demo, opts);
        assert.deepEqual(errors, []);
        assert.equal(t.demo.meta.demoMode, true);
        assert.equal(t.demo.meta.template, t.id);
      });

      it('has valid colours and a scannable QR pair (7:1 contrast, dark on light)', () => {
        for (const c of [t.themeColor, t.faviconBg, t.faviconFg, t.qr.fg, t.qr.bg, ...t.swatch]) {
          assert.match(c, /^#[0-9A-Fa-f]{6}$/);
        }
        assert.ok(luminance(t.qr.fg) < luminance(t.qr.bg), 'QR foreground must be darker than background');
        assert.ok(contrast(t.qr.fg, t.qr.bg) >= 7, `QR contrast ${contrast(t.qr.fg, t.qr.bg).toFixed(1)} < 7`);
      });

      it('has extension defaults that pass its own validation, with a non-empty list', () => {
        if (!t.extensionDefaults) return;
        const errors: string[] = [];
        t.validateExtension?.(t.extensionDefaults, { error: (m) => errors.push(m), warn: () => {} });
        assert.deepEqual(errors, []);
        for (const value of Object.values(t.extensionDefaults)) {
          if (Array.isArray(value)) assert.ok(value.length > 0, 'arrays must start non-empty (the editor clones item 1)');
        }
        assert.ok(t.demo.templateData?.[t.id as keyof NonNullable<typeof t.demo.templateData>], 'demo includes its block');
      });

      it('has marker patterns that flag its own demo content once demo mode is off', () => {
        const d: any = clone(t.demo);
        d.meta.demoMode = false;
        const raw = JSON.stringify(d);
        assert.equal(launchBlocks(d, launchFindings(raw, d)), true);
      });
    });
  }
});

describe('switchTemplate with demo mode off (real data)', () => {
  it('only changes the design: every creator value and other block is untouched', () => {
    const doc: any = real('editorial');
    doc.templateData = { bold: { heroKicker: 'mine', bannerText: '', highlights: [{ title: 'a', text: 'b' }] } };
    const next: any = switchTemplate(doc, 'clean');
    assert.equal(next.meta.template, 'clean');
    const { template: _a, ...metaBefore } = doc.meta;
    const { template: _b, ...metaAfter } = next.meta;
    assert.deepEqual(metaAfter, metaBefore);
    for (const key of ['creator', 'pricing', 'contact', 'audience', 'caseStudies', 'brandPartners', 'verticals']) {
      assert.deepEqual(next[key], doc[key], key);
    }
    assert.deepEqual(next.templateData.bold, doc.templateData.bold);
    assert.deepEqual(next.templateData.clean, { availability: '', values: [{ title: '', text: '' }] });
    assert.equal(doc.meta.template, 'editorial', 'input is not mutated');
  });

  it('never overwrites existing extension values, only fills missing keys', () => {
    const doc: any = real('clean');
    doc.templateData = { clean: { availability: 'Booking now' } };
    doc.meta.template = 'bold';
    const next: any = switchTemplate(doc, 'clean');
    assert.equal(next.templateData.clean.availability, 'Booking now');
    assert.deepEqual(next.templateData.clean.values, [{ title: '', text: '' }]);
  });

  it('restores earlier work on a round trip (A -> B -> A)', () => {
    const doc: any = real('bold');
    const there: any = switchTemplate(doc, 'clean');
    const back: any = switchTemplate(there, 'bold');
    assert.deepEqual(back.templateData.bold, doc.templateData.bold);
    assert.deepEqual(back.creator, doc.creator);
    assert.equal(back.meta.template, 'bold');
  });

  it('treats a missing demoMode as real data and never wipes it', () => {
    const doc: any = real('editorial');
    delete doc.meta.demoMode;
    const next: any = switchTemplate(doc, 'bold');
    assert.equal(next.creator.fullName, 'Sam Rivera');
  });

  it('produces documents that validate', () => {
    for (const from of TEMPLATE_METAS) {
      for (const to of TEMPLATE_METAS) {
        const next = switchTemplate(real(from.id), to.id);
        assert.deepEqual(validateKit(next, opts).errors, [], `${from.id} -> ${to.id}`);
      }
    }
  });
});

describe('switchTemplate with demo mode on (sample data)', () => {
  it('replaces the content with the new design’s sample content', () => {
    const doc: any = clone(getTemplateMeta('editorial').demo);
    doc.creator.fullName = 'Edited while demo was on';
    const next: any = switchTemplate(doc, 'bold');
    assert.deepEqual(next.creator, getTemplateMeta('bold').demo.creator);
    assert.equal(next.meta.template, 'bold');
    assert.equal(next.meta.demoMode, true);
    assert.ok(next.templateData.bold);
    assert.equal(next.templateData.clean, undefined, 'other designs’ blocks are dropped');
  });

  it('keeps the site address and file names so the build keeps working', () => {
    const doc: any = clone(getTemplateMeta('editorial').demo);
    doc.meta.liveUrl = 'https://example.org/kit/';
    doc.meta.pdfFileName = 'My-Kit.pdf';
    const next: any = switchTemplate(doc, 'clean');
    assert.equal(next.meta.liveUrl, 'https://example.org/kit/');
    assert.equal(next.meta.pdfFileName, 'My-Kit.pdf');
    assert.deepEqual(validateKit(next, opts).errors, []);
  });

  it('is a no-op for the design already in use', () => {
    const doc: any = clone(getTemplateMeta('bold').demo);
    doc.creator.fullName = 'Edited';
    assert.equal(switchTemplate(doc, 'bold'), doc);
    const implicit: any = clone(getTemplateMeta('editorial').demo);
    delete implicit.meta.template;
    implicit.creator.fullName = 'Edited';
    const same: any = switchTemplate(implicit, 'editorial');
    assert.equal(same.creator.fullName, 'Edited');
    assert.equal(same.meta.template, 'editorial');
  });
});

describe('switchTemplate errors', () => {
  it('rejects unknown designs and non-objects', () => {
    assert.throws(() => switchTemplate(real('editorial'), 'nope'), /Unknown design/);
    assert.throws(() => switchTemplate(null, 'bold'), /empty/);
  });
});

describe('design-aware validation', () => {
  it('rejects an unknown meta.template', () => {
    const d: any = real('editorial');
    d.meta.template = 'nope';
    assert.ok(validateKit(d, opts).errors.some((e) => e.includes('meta.template')));
  });

  it('validates only the active design’s block but warns about unknown ones', () => {
    const d: any = real('bold');
    d.templateData.clean = { garbage: true };
    d.templateData.ghost = {};
    const r = validateKit(d, opts);
    assert.deepEqual(r.errors, []);
    assert.ok(r.warnings.some((w) => w.includes('templateData.ghost')));
    d.templateData.bold.highlights = [];
    assert.ok(validateKit(d, opts).errors.some((e) => e.includes('templateData.bold')));
  });

  it('requires the active design’s block when it has extras', () => {
    const d: any = real('bold');
    delete d.templateData;
    assert.ok(validateKit(d, opts).errors.some((e) => e.includes('templateData.bold is missing')));
  });

  it('checks images inside any design’s extra fields', () => {
    const d: any = real('bold');
    d.templateData.clean = { cover: { image: './images/missing.jpg' } };
    assert.ok(validateKit(d, opts).errors.some((e) => e.includes('templateData.clean.cover.image')));
  });

  it('keeps the validator and editor lists of image keys in sync', () => {
    assert.deepEqual([...IMAGE_KEYS].sort(), [...IMAGE_FIELD_KEYS].sort());
  });
});

describe('launch rules across designs', () => {
  it('flags any design’s demo persona once demo mode is off, and not a real creator', () => {
    for (const t of TEMPLATE_METAS) {
      const d: any = clone(t.demo);
      d.meta.demoMode = false;
      assert.equal(launchBlocks(d, launchFindings(JSON.stringify(d), d)), true, t.id);
    }
    for (const t of TEMPLATE_METAS) {
      // Scrub every trace of the design's sample persona, as a real creator would.
      const scrubbed = JSON.stringify(real(t.id))
        .replace(/elena[-_\s]?vance/gi, 'Sam Rivera')
        .replaceAll(t.demo.creator.fullName, 'Sam Rivera')
        .replaceAll(t.demo.creator.handle, '@samrivera')
        .replaceAll(t.demo.creator.instagramUrl, 'https://instagram.com/samrivera');
      const d: any = JSON.parse(scrubbed);
      d.creator.instagramUrl = 'https://instagram.com/samrivera';
      d.contact = { ...d.contact, managerName: 'Sam', phoneDisplay: '+1 555 0000', bookingEmail: 'sam@samrivera.example', pressEmail: 'sam@samrivera.example' };
      d.caseStudies = d.caseStudies.map((c: any, i: number) => ({ ...c, brandName: `Real Brand ${i}`, heroImage: './images/a.jpg' }));
      d.creator.heroPortraitUrl = './images/me.jpg';
      d.brandPartners = [{ name: 'Acme', vertical: 'all', tier: 'x' }];
      const raw = JSON.stringify(d);
      assert.deepEqual(launchFindings(raw, d).filter((f) => !/demoMode/.test(f.message)).map((f) => f.message), [], t.id);
    }
  });

  it('uses plain language for the design-specific finding', () => {
    const d: any = clone(getTemplateMeta('bold').demo);
    for (const f of launchFindings(JSON.stringify(d), d)) {
      assert.doesNotMatch(f.friendly, /json|token|commit|branch|repo|meta\./i);
    }
  });
});

describe('editor helpers', () => {
  it('detects the active design, defaulting when missing or unknown', () => {
    assert.equal(activeTemplateId({ meta: {} }), DEFAULT_TEMPLATE_ID);
    assert.equal(activeTemplateId({ meta: { template: 'nope' } }), DEFAULT_TEMPLATE_ID);
    assert.equal(activeTemplateId({ meta: { template: 'bold' } }), 'bold');
  });

  it('hides the design id and other designs’ blocks, shows the active block', () => {
    assert.equal(isHiddenPath(['meta', 'template'], 'bold'), true);
    assert.equal(isHiddenPath(['meta', 'demoMode'], 'bold'), false);
    assert.equal(isHiddenPath(['templateData'], 'bold'), false);
    assert.equal(isHiddenPath(['templateData'], 'editorial'), true);
    assert.equal(isHiddenPath(['templateData', 'bold'], 'bold'), false);
    assert.equal(isHiddenPath(['templateData', 'clean'], 'bold'), true);
    assert.equal(isHiddenPath(['creator', 'fullName'], 'bold'), false);
  });

  it('gives friendly labels for design keys', () => {
    assert.equal(friendlyKey('template', 'meta'), 'Design');
    assert.equal(friendlyKey('templateData'), 'Design-specific details');
    assert.equal(friendlyKey('bold', 'templateData'), 'Bold design details');
    assert.equal(friendlyKey('heroKicker', 'bold'), 'Short line about what you make');
    assert.equal(friendlyKey('title', 'highlights'), 'Heading');
  });
});
