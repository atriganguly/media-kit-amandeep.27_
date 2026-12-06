import { ALL_VERTICALS, type NicheVerticalId, type RatePackage } from '../types/mediaKit.ts';

/** Items shown for a vertical filter: everything for ALL_VERTICALS, otherwise exact matches. */
export function filterByVertical<T extends { vertical: NicheVerticalId }>(
  items: readonly T[],
  verticalId: NicheVerticalId
): T[] {
  return verticalId === ALL_VERTICALS ? [...items] : items.filter((i) => i.vertical === verticalId);
}

export function packagesForVertical(
  packages: readonly RatePackage[],
  verticalId: NicheVerticalId
): RatePackage[] {
  return verticalId === ALL_VERTICALS
    ? [...packages]
    : packages.filter((pkg) => pkg.verticalFit.includes(verticalId));
}

/** The package the estimator shows by default for a vertical ('' when none fits). */
export function defaultPackageId(
  packages: readonly RatePackage[],
  verticalId: NicheVerticalId
): string {
  return packagesForVertical(packages, verticalId)[0]?.id ?? '';
}

/**
 * Package selection after switching vertical. A selection that was still the
 * previous vertical's default follows the new default (so switching back to
 * "all" does not register as a quote customisation); an explicit choice is
 * kept while it still fits, otherwise it falls back to the new default.
 */
export function packageIdAfterVerticalChange(
  packages: readonly RatePackage[],
  selectedId: string,
  fromVertical: NicheVerticalId,
  toVertical: NicheVerticalId
): string {
  const nextDefault = defaultPackageId(packages, toVertical);
  if (selectedId === defaultPackageId(packages, fromVertical)) return nextDefault;
  const fits = packagesForVertical(packages, toVertical).some((pkg) => pkg.id === selectedId);
  return fits ? selectedId : nextDefault;
}

export function estimateTotal(basePrice: number, ...multipliers: number[]): number {
  return Math.round(multipliers.reduce((total, m) => total * m, basePrice));
}

/** 1 -> "1x", 1.35 -> "1.35x", 1.5 -> "1.5x". */
export function formatMultiplier(multiplier: number): string {
  return `${Number(multiplier.toFixed(2))}x`;
}
