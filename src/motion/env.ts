// When is motion allowed? Pure decision + a tiny browser boot. Node-importable.
//
// Motion is OFF when any of these hold:
//   - the browser is automated (navigator.webdriver: the PDF / OG image build, screenshot scripts)
//   - the visitor prefers reduced motion
//   - <html data-motion="off"> or `?motion=off` in the URL
//   - the page is being printed
// When OFF, `html.js-motion` is absent, so every reveal starts (and stays) in its final state.

export interface MotionEnv {
  webdriver?: boolean;
  reducedMotion?: boolean;
  print?: boolean;
  /** Value of <html data-motion>. */
  attr?: string | null;
  /** `motion` URL search param. */
  query?: string | null;
}

export function isMotionAllowed(env: MotionEnv): boolean {
  if (env.webdriver || env.reducedMotion || env.print) return false;
  if (env.attr === 'off' || env.query === 'off') return false;
  return true;
}

const hasWindow = () => typeof window !== 'undefined' && typeof document !== 'undefined';

function media(query: string): boolean {
  return hasWindow() && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

export function readMotionEnv(): MotionEnv {
  if (!hasWindow()) return { print: true };
  return {
    webdriver: Boolean(navigator.webdriver),
    reducedMotion: media('(prefers-reduced-motion: reduce)'),
    print: media('print'),
    attr: document.documentElement.dataset.motion ?? null,
    query: new URLSearchParams(window.location.search).get('motion'),
  };
}

/** Live check; call when an animation is about to start. */
export function motionAllowed(): boolean {
  return isMotionAllowed(readMotionEnv());
}

/** True in automated browsers (PDF/OG build): render final states, load images eagerly, skip embeds. */
export function isAutomated(): boolean {
  return hasWindow() && Boolean(navigator.webdriver);
}

/** `loading` value for images: lazy for visitors, eager for the PDF build (it waits for every image). */
export function imageLoading(): 'lazy' | 'eager' {
  return isAutomated() ? 'eager' : 'lazy';
}

let booted = false;

function sync() {
  const root = document.documentElement;
  if (new URLSearchParams(window.location.search).get('motion') === 'off') root.dataset.motion = 'off';
  root.classList.toggle('js-motion', motionAllowed());
}

/**
 * Idempotent. Adds `js-motion` to <html> when motion is allowed and keeps it in step with the
 * reduced-motion setting. Every motion component calls it from a layout effect (before paint).
 */
export function bootMotion(): void {
  if (!hasWindow()) return;
  sync();
  if (booted) return;
  booted = true;
  if (typeof window.matchMedia === 'function') {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
  }
}
