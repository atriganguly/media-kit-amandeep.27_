// Turns publishing / sign-in failures into plain sentences for the editor UI.
// Pure: no DOM, no imports. Never echoes the original message, since it may
// name tokens or repository details.

/** Shown when the publishing pass is valid but lacks write permission. */
export const NO_PUSH_MESSAGE =
  "That pass can't update your site. Ask whoever manages it for a new one.";

const MESSAGES = {
  unauthorized: "That publishing pass didn't work. Double-check it and try again.",
  forbidden: NO_PUSH_MESSAGE,
  conflict:
    'Your site changed while you were editing. Refresh this page and try again (your edits are saved).',
  rateLimited: 'Lots of tries at once. Wait a minute and try again.',
  server: 'Something went wrong on our side. Try again in a moment.',
  network: "Couldn't connect. Check your internet and try again.",
  generic: 'Something went wrong. Try again, and if it keeps happening let us know.',
} as const;

function statusOf(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const { status } = err as { status: unknown };
    if (typeof status === 'number') return status;
  }
  return null;
}

function messageOf(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const { message } = err as { message: unknown };
    if (typeof message === 'string') return message;
  }
  return '';
}

export function friendlyError(err: unknown): string {
  const status = statusOf(err);
  if (status !== null) {
    if (status === 401) return MESSAGES.unauthorized;
    if (status === 403 || status === 404) return MESSAGES.forbidden;
    if (status === 409 || status === 422) return MESSAGES.conflict;
    if (status === 429) return MESSAGES.rateLimited;
    if (status >= 500 && status <= 599) return MESSAGES.server;
  }

  if (err instanceof TypeError) return MESSAGES.network;

  const message = messageOf(err);
  if (message.startsWith('This token cannot push')) return NO_PUSH_MESSAGE;
  if (message.toLowerCase().includes('fetch')) return MESSAGES.network;

  return MESSAGES.generic;
}
