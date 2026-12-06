import { useEffect, useRef, useState, type FormEvent } from 'react';
import { verifyAdminKey, createLoginThrottle } from './lib/auth.ts';

export interface LoginDialogProps {
  onUnlock(): void;
  onCancel(): void;
}

const INPUT =
  'w-full rounded-sm border border-hairline bg-surface px-3 py-2 text-sm text-ink-primary focus:outline-none focus:ring-1 focus:ring-bronze';
const BUTTON =
  'rounded-sm border border-hairline px-3 py-1.5 text-xs font-medium hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50';

export function LoginDialog({ onUnlock, onCancel }: LoginDialogProps) {
  // Created once per mount; the throttle lives in a ref so re-renders keep its failure count.
  const throttle = useRef(createLoginThrottle()).current;
  const inputRef = useRef<HTMLInputElement>(null);
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const lockMs = throttle.remainingMs(now);
  const locked = lockMs > 0;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Tick the countdown only while locked.
  useEffect(() => {
    if (!locked) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [locked]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || locked || key === '') return;
    setBusy(true);
    setError(null);

    let ok = false;
    try {
      ok = await verifyAdminKey(key, __ADMIN_KEY_HASH__, __ADMIN_SALT__);
    } catch {
      ok = false;
    }

    if (ok) {
      throttle.reset();
      setKey('');
      onUnlock();
      return;
    }

    const failedAt = Date.now();
    throttle.recordFailure(failedAt);
    setNow(failedAt);
    setKey('');
    setBusy(false);
    setError("Hmm, that's not it. Try again?");
    inputRef.current?.focus();
  }

  return (
    <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
        aria-describedby="admin-login-help"
        className="w-full max-w-sm border border-hairline bg-canvas p-5 shadow-xl"
      >
        <h2 id="admin-login-title" className="font-serif text-lg text-ink-primary">
          Welcome back ✨
        </h2>
        <p id="admin-login-help" className="mt-2 text-xs text-ink-secondary">
          Enter your editor password to start editing your kit.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-ink-primary">Editor password</span>
            <input
              ref={inputRef}
              type="password"
              autoComplete="off"
              spellCheck={false}
              required
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className={INPUT}
            />
          </label>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}
          {locked && (
            <p role="status" aria-live="polite" className="text-xs text-ink-secondary">
              {`Too many tries. Try again in ${Math.ceil(lockMs / 1000)}s.`}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onCancel} className={BUTTON}>
              Not now
            </button>
            <button type="submit" disabled={busy || locked || key === ''} className={BUTTON}>
              {busy ? 'Checking…' : "Let's go"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
