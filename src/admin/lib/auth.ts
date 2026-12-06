const PBKDF2_ITERATIONS = 210000;
const KEY_BITS = 256;
const MAX_LOCK_MS = 300_000;

function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

export async function hashAdminKey(key: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const subtle = globalThis.crypto.subtle;
  const keyMaterial = await subtle.importKey('raw', encoder.encode(key), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: encoder.encode(salt),
      iterations: PBKDF2_ITERATIONS,
    },
    keyMaterial,
    KEY_BITS,
  );
  return toHex(new Uint8Array(bits));
}

export function constantTimeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export async function verifyAdminKey(
  input: string,
  expectedHash: string,
  salt: string,
): Promise<boolean> {
  if (!expectedHash || !salt || !input) return false;
  const hash = await hashAdminKey(input, salt);
  return constantTimeEqual(hash, expectedHash);
}

export interface LoginThrottle {
  remainingMs(now: number): number;
  recordFailure(now: number): void;
  reset(): void;
}

export function createLoginThrottle(): LoginThrottle {
  let failures = 0;
  let lockedUntil = 0;

  return {
    remainingMs(now: number): number {
      return Math.max(0, lockedUntil - now);
    },
    recordFailure(now: number): void {
      failures += 1;
      const lockMs = Math.min(2 ** (failures - 1) * 1000, MAX_LOCK_MS);
      lockedUntil = now + lockMs;
    },
    reset(): void {
      failures = 0;
      lockedUntil = 0;
    },
  };
}
