// Semantic integrity checks for src/data/kit.data.json that the TypeScript types cannot
// express: unique ids, valid vertical references, sane percentages and prices, safe URLs,
// and local images that actually exist in public/. Pure: file access goes through
// `fileExists`, so tests can run it on in-memory data.
//
// tsc already checks the *shape* of the JSON; this module stays defensive anyway so the
// CLI gives readable output even on data that would not typecheck.

import { getTemplateMeta, hasTemplate, TEMPLATE_METAS } from '../src/templates/meta.ts';

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

export interface ValidateOptions {
  /** Is `relPath` (relative to public/, e.g. "images/a.jpg") present? */
  fileExists: (relPath: string) => boolean;
}

/** Must match ALL_VERTICALS in src/types/mediaKit.ts. */
const ALL = 'all';
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;

type Json = any;

/** Keys whose string value is an image reference. Keep in sync with src/admin/lib/jsonTree.ts (a test checks it). */
export const IMAGE_KEYS = [
  'heroImage',
  'heroPortraitUrl',
  'ogImage',
  'logo',
  'logoUrl',
  'image',
  'imageUrl',
];

/** Every [path, value] under `node` whose key is an image key and whose value is a string. */
function imageRefs(node: Json, path: string, out: Array<[string, string]> = []): Array<[string, string]> {
  if (Array.isArray(node)) {
    node.forEach((item, i) => imageRefs(item, `${path}[${i}]`, out));
  } else if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      const where = `${path}.${key}`;
      if (typeof value === 'string' && IMAGE_KEYS.includes(key)) out.push([where, value]);
      else imageRefs(value, where, out);
    }
  }
  return out;
}

const list = (v: Json): Json[] => (Array.isArray(v) ? v : []);
const isStr = (v: Json): v is string => typeof v === 'string';
const nonEmpty = (v: Json): boolean => isStr(v) && v.trim().length > 0;
const isNum = (v: Json): v is number => typeof v === 'number' && Number.isFinite(v);

function urlKind(raw: string): 'http' | 'relative' | 'root-absolute' | 'other' {
  const s = raw.trim();
  if (s.startsWith('//')) return 'other';
  if (s.startsWith('/')) return 'root-absolute';
  let parsed: URL;
  try {
    parsed = new URL(s, 'https://relative.invalid/');
  } catch {
    return 'other';
  }
  if (parsed.host === 'relative.invalid') return 'relative';
  return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? 'http' : 'other';
}

export function validateKit(data: Json, { fileExists }: ValidateOptions): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { errors: ['kit.data.json must contain a JSON object.'], warnings };
  }

  const meta = data.meta ?? {};
  const creator = data.creator ?? {};
  const pricing = data.pricing ?? {};
  const contact = data.contact ?? {};
  const audience = data.audience ?? {};

  const uniqueIds = (items: Json[], where: string, key = 'id') => {
    const seen = new Set<string>();
    items.forEach((item, i) => {
      const id = item?.[key];
      if (!nonEmpty(id)) {
        errors.push(`${where}[${i}].${key} must be a non-empty string.`);
      } else if (seen.has(id)) {
        errors.push(`${where}: duplicate ${key} "${id}".`);
      } else {
        seen.add(id);
      }
    });
  };

  // --- Verticals -----------------------------------------------------------
  const verticals = list(data.verticals);
  uniqueIds(verticals, 'verticals');
  const verticalIds = new Set(verticals.map((v) => v?.id).filter(isStr));
  const filterIds = [...verticalIds].filter((id) => id !== ALL);
  if (filterIds.length > 0 && !verticalIds.has(ALL)) {
    errors.push(
      `verticals has filters but no "${ALL}" entry, so visitors cannot return to the full kit.`
    );
  }
  verticals.forEach((v, i) => {
    if (!nonEmpty(v?.label) || !nonEmpty(v?.shortLabel)) {
      errors.push(`verticals[${i}] needs a non-empty label and shortLabel.`);
    }
  });

  const checkVerticalRef = (value: Json, where: string) => {
    if (!isStr(value) || (value !== ALL && !verticalIds.has(value))) {
      errors.push(`${where} references unknown vertical "${String(value)}".`);
    }
  };

  // --- Ids & references ------------------------------------------------------
  uniqueIds(list(data.headlineMetrics), 'headlineMetrics');
  if (list(data.headlineMetrics).length === 0) warnings.push('headlineMetrics is empty.');

  const caseStudies = list(data.caseStudies);
  uniqueIds(caseStudies, 'caseStudies');
  caseStudies.forEach((cs, i) => checkVerticalRef(cs?.vertical, `caseStudies[${i}].vertical`));

  const partners = list(data.brandPartners);
  const partnerKeys = new Set<string>();
  partners.forEach((p, i) => {
    checkVerticalRef(p?.vertical, `brandPartners[${i}].vertical`);
    if (!nonEmpty(p?.name)) errors.push(`brandPartners[${i}].name must be a non-empty string.`);
    const key = `${p?.name}|${p?.vertical}`;
    if (partnerKeys.has(key)) warnings.push(`brandPartners: "${p?.name}" is listed twice.`);
    partnerKeys.add(key);
  });

  // --- Pricing -------------------------------------------------------------
  const packages = list(pricing.packages);
  uniqueIds(packages, 'pricing.packages');
  packages.forEach((pkg, i) => {
    const where = `pricing.packages[${i}]`;
    list(pkg?.verticalFit).forEach((v: Json, j: number) =>
      checkVerticalRef(v, `${where}.verticalFit[${j}]`)
    );
    if (!isNum(pkg?.startingPriceUsd) || pkg.startingPriceUsd < 0) {
      errors.push(`${where}.startingPriceUsd must be a non-negative number.`);
    }
    if (!isNum(pkg?.turnaroundDays) || pkg.turnaroundDays < 0) {
      errors.push(`${where}.turnaroundDays must be a non-negative number.`);
    }
  });
  for (const id of filterIds) {
    if (!packages.some((pkg) => list(pkg?.verticalFit).includes(id))) {
      warnings.push(`No rate package lists vertical "${id}" in verticalFit.`);
    }
  }
  for (const key of ['usageRightsMultipliers', 'exclusivityMultipliers'] as const) {
    const options = list(pricing[key]);
    uniqueIds(options, `pricing.${key}`);
    if (options.length === 0) {
      warnings.push(`pricing.${key} is empty: the rate estimator will not render.`);
    }
    options.forEach((o, i) => {
      if (!isNum(o?.multiplier) || o.multiplier <= 0) {
        errors.push(`pricing.${key}[${i}].multiplier must be a positive number.`);
      }
    });
  }
  if (packages.length === 0) warnings.push('pricing.packages is empty: the rate card will not render.');

  // --- Percentages -----------------------------------------------------------
  const pct = (value: Json, where: string) => {
    if (!isNum(value) || value < 0 || value > 100) {
      errors.push(`${where} must be a number from 0 to 100 (got ${JSON.stringify(value)}).`);
      return 0;
    }
    return value;
  };
  const gender = audience.genderSplit ?? {};
  const genderSum = (['female', 'male', 'other'] as const).reduce(
    (sum, k) => sum + pct(gender[k], `audience.genderSplit.${k}`),
    0
  );
  if (Math.abs(genderSum - 100) > 1) {
    errors.push(`audience.genderSplit should add up to 100 (got ${genderSum}).`);
  }
  for (const key of ['ageBrackets', 'topCountries'] as const) {
    const sum = list(audience[key]).reduce(
      (acc: number, item: Json, i: number) => acc + pct(item?.percentage, `audience.${key}[${i}].percentage`),
      0
    );
    if (sum > 101) errors.push(`audience.${key} percentages add up to ${sum}, more than 100.`);
  }

  // --- URLs & images -----------------------------------------------------------
  const requireHttp = (value: Json, where: string, optional = false) => {
    if (optional && (!isStr(value) || value.trim() === '')) return;
    if (!isStr(value) || urlKind(value) !== 'http') {
      errors.push(`${where} must be an absolute http(s) URL (got ${JSON.stringify(value)}).`);
    }
  };
  requireHttp(meta.liveUrl, 'meta.liveUrl');
  requireHttp(creator.instagramUrl, 'creator.instagramUrl');
  requireHttp(pricing.remoteFlagUrl, 'pricing.remoteFlagUrl', true);

  const checkAsset = (value: Json, where: string, { mustExist = true, optional = false } = {}) => {
    if (optional && (!isStr(value) || value.trim() === '')) return;
    if (!nonEmpty(value)) {
      errors.push(`${where} must be a non-empty URL or relative path.`);
      return;
    }
    const kind = urlKind(value);
    if (kind === 'root-absolute') {
      errors.push(
        `${where} "${value}" is root-absolute; GitHub Pages serves the site from a sub-path, so use "./${value.replace(/^\/+/, '')}".`
      );
    } else if (kind === 'other') {
      errors.push(`${where} "${value}" must be an http(s) URL or a relative path.`);
    } else if (kind === 'relative' && mustExist) {
      const rel = value.trim().replace(/^\.\//, '').split(/[?#]/)[0];
      let decoded = rel;
      try {
        decoded = decodeURIComponent(rel);
      } catch {
        // Malformed escape: check the path as written.
      }
      if (rel.startsWith('../') || !fileExists(decoded)) {
        errors.push(`${where} "${value}" does not exist in public/.`);
      }
    }
  };
  checkAsset(creator.heroPortraitUrl, 'creator.heroPortraitUrl');
  caseStudies.forEach((cs, i) => checkAsset(cs?.heroImage, `caseStudies[${i}].heroImage`));
  // Generated at build time by scripts/generate-pdf.mjs, so it is not in public/.
  checkAsset(meta.canonicalPdfPath, 'meta.canonicalPdfPath', { mustExist: false });
  checkAsset(meta.ogImage, 'meta.ogImage', {
    optional: true,
    mustExist: meta.ogImage?.trim?.().replace(/^\.\//, '') !== 'og-image.png',
  });

  if (!nonEmpty(meta.pdfFileName) || /[\\/:*?"<>|]/.test(meta.pdfFileName) || !/\.pdf$/i.test(meta.pdfFileName)) {
    errors.push('meta.pdfFileName must be a plain file name ending in .pdf.');
  }

  // --- Design (template) -------------------------------------------------------
  const templateData =
    data.templateData !== null && typeof data.templateData === 'object' && !Array.isArray(data.templateData)
      ? data.templateData
      : {};
  if (meta.template !== undefined && !hasTemplate(meta.template)) {
    errors.push(`meta.template "${String(meta.template)}" is not a known design.`);
  }
  const activeTemplate = getTemplateMeta(meta.template);
  for (const id of Object.keys(templateData)) {
    if (!TEMPLATE_METAS.some((t) => t.id === id)) {
      warnings.push(`templateData.${id} belongs to a design that no longer exists.`);
    }
  }
  // Images inside any design's extra fields must exist, whether or not that design is active.
  for (const [where, value] of imageRefs(templateData, 'templateData')) {
    checkAsset(value, where, { optional: true });
  }
  if (activeTemplate.validateExtension) {
    const ext = templateData[activeTemplate.id];
    if (ext === undefined) {
      errors.push(`templateData.${activeTemplate.id} is missing.`);
    } else {
      activeTemplate.validateExtension(ext, {
        error: (m) => errors.push(`templateData.${activeTemplate.id}: ${m}`),
        warn: (m) => warnings.push(`templateData.${activeTemplate.id}: ${m}`),
      });
    }
  }

  // --- Required text & contact ------------------------------------------------
  for (const [value, where] of [
    [creator.fullName, 'creator.fullName'],
    [creator.handle, 'creator.handle'],
  ] as const) {
    if (!nonEmpty(value)) errors.push(`${where} must be a non-empty string.`);
  }
  for (const key of ['bookingEmail', 'pressEmail'] as const) {
    if (!isStr(contact[key]) || !EMAIL_RE.test(contact[key].trim())) {
      errors.push(`contact.${key} must be a valid email address (got ${JSON.stringify(contact[key])}).`);
    }
  }

  return { errors, warnings };
}
