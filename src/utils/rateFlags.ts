/** `?rates=true|false` override; anything else (or absent) is null. */
export function parseRatesParam(search: string): boolean | null {
  const param = new URLSearchParams(search).get('rates');
  if (param === 'true') return true;
  if (param === 'false') return false;
  return null;
}

/** A remote flag URL is only fetched when it is an absolute http(s) URL and not the demo placeholder. */
export function isUsableRemoteFlagUrl(url: string | null | undefined): boolean {
  const trimmed = (url ?? '').trim();
  if (!trimmed || trimmed.includes('placeholder-owner')) return false;
  try {
    const { protocol } = new URL(trimmed);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

/** Reads `{ "publicRatesEnabled": boolean }`; anything else is null (ignored). */
export function parseRemoteFlag(data: unknown): boolean | null {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
  const value = (data as Record<string, unknown>).publicRatesEnabled;
  return typeof value === 'boolean' ? value : null;
}
