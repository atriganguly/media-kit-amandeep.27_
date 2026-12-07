/**
 * Content Security Policy for the built site. The page asks for a publishing token, so only
 * its own scripts may run and it may only talk to the places it needs.
 */
export function contentSecurityPolicy(remoteFlagUrl?: string): string {
  const connect = ["'self'", 'https://api.github.com'];
  try {
    const flag = new URL(remoteFlagUrl ?? '');
    if (flag.protocol === 'https:') connect.push(flag.origin);
  } catch {
    // No remote flag configured.
  }
  return [
    "default-src 'self'",
    "script-src 'self'",
    // React and the designs set style attributes.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    `connect-src ${[...new Set(connect)].join(' ')}`,
    'frame-src https://www.instagram.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}
