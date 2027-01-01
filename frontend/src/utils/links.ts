/**
 * Couples type these links themselves. React puts `javascript:` into href and src unchanged, so every
 * link is checked here as well as on the server: older values may be stored unchecked.
 */
const BASE = 'https://invitation.invalid';

function parse(url: string | undefined): URL | null {
  if (!url) return null;
  try {
    const parsed = new URL(url, BASE);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
  } catch {
    return null;
  }
}

/** The link itself when it leads to a web page or a file on this site, otherwise an empty string. */
export function safeLink(url: string | undefined): string {
  return url && parse(url) ? url : '';
}

/** Only Google Maps may be framed on the invitation. Short goo.gl links cannot be framed. */
export function mapEmbedUrl(url: string | undefined): string {
  const parsed = parse(url);
  const google = ['www.google.com', 'google.com', 'maps.google.com'].includes(parsed?.host || '');
  return url && google && parsed?.protocol === 'https:' && /^\/maps(\/|$)/.test(parsed.pathname) ? url : '';
}

export function isSpotifyEmbed(url: string): boolean {
  const parsed = parse(url);
  return parsed?.protocol === 'https:' && parsed.host === 'open.spotify.com' && parsed.pathname.startsWith('/embed/');
}
