import { useEffect, useState } from 'react';
import { isUsableRemoteFlagUrl, parseRatesParam, parseRemoteFlag } from '../utils/rateFlags.ts';

export type RateVisibilitySource = 'url-override' | 'remote-flag' | 'static-default';

export interface RateVisibilityState {
  isVisible: boolean;
  source: RateVisibilitySource;
  isLoading: boolean;
  hasUrlOverride: boolean;
}

const REMOTE_FLAG_TIMEOUT_MS = 1500;

const getUrlOverride = (): boolean | null =>
  typeof window === 'undefined' ? null : parseRatesParam(window.location.search);

/**
 * Presentation toggle for the rate card (NOT access control: rates are in the public bundle).
 * Precedence: ?rates=true|false, then the remote JSON flag, then pricing.defaultPublicVisible.
 */
export function useRateVisibility(
  defaultPublicVisible: boolean,
  remoteFlagUrl: string
): RateVisibilityState {
  const [state, setState] = useState<RateVisibilityState>(() => {
    const override = getUrlOverride();
    if (override !== null) {
      return { isVisible: override, source: 'url-override', isLoading: false, hasUrlOverride: true };
    }
    return {
      isVisible: defaultPublicVisible,
      source: 'static-default',
      isLoading: isUsableRemoteFlagUrl(remoteFlagUrl),
      hasUrlOverride: false,
    };
  });

  useEffect(() => {
    const override = getUrlOverride();
    if (override !== null) {
      setState({ isVisible: override, source: 'url-override', isLoading: false, hasUrlOverride: true });
      return;
    }

    const staticDefault: RateVisibilityState = {
      isVisible: defaultPublicVisible,
      source: 'static-default',
      isLoading: false,
      hasUrlOverride: false,
    };

    if (!isUsableRemoteFlagUrl(remoteFlagUrl)) {
      setState(staticDefault);
      return;
    }

    setState({ ...staticDefault, isLoading: true });
    // `cancelled` distinguishes an unmount/re-run (ignore the result) from the timeout (fall back).
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REMOTE_FLAG_TIMEOUT_MS);

    fetch(remoteFlagUrl.trim(), { cache: 'no-store', signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Remote flag responded ${res.status}`);
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        if (cancelled) return;
        const flag = parseRemoteFlag(data);
        setState(
          flag === null ? staticDefault : { ...staticDefault, isVisible: flag, source: 'remote-flag' }
        );
      })
      .catch(() => {
        if (!cancelled) setState(staticDefault);
      })
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [defaultPublicVisible, remoteFlagUrl]);

  return state;
}
