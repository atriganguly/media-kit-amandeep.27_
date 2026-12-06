// Small validation helpers shared by templates' `validateExtension`.
import type { ExtensionReport } from './types.ts';

type Obj = Record<string, unknown>;

export function asObject(value: unknown, report: ExtensionReport): Obj | null {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) return value as Obj;
  report.error('must be an object.');
  return null;
}

export function checkString(obj: Obj, key: string, report: ExtensionReport): void {
  if (typeof obj[key] !== 'string') report.error(`${key} must be text (it can be empty).`);
}

/** A non-empty list of { title, text } items, at most `max` long. */
export function checkTitleTextList(obj: Obj, key: string, max: number, report: ExtensionReport): void {
  const list = obj[key];
  if (!Array.isArray(list) || list.length === 0) {
    report.error(`${key} must be a non-empty list.`);
    return;
  }
  if (list.length > max) report.warn(`${key} has more than ${max} items; the extra ones may not fit the page.`);
  list.forEach((item, i) => {
    if (item === null || typeof item !== 'object' || typeof (item as Obj).title !== 'string' || typeof (item as Obj).text !== 'string') {
      report.error(`${key}[${i}] needs text for both title and text (they can be empty).`);
    }
  });
}
