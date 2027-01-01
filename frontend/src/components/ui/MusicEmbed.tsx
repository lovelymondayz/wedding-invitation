import { FC, useState } from 'react';
import { ChevronUp, Music } from 'lucide-react';
import { isSpotifyEmbed } from '../../utils/links';

interface MusicEmbedProps {
  url: string;
  source: string;
  title?: string;
}

/**
 * Converts various music URLs to their embed equivalents
 */
function getEmbedUrl(url: string, source: string): string | null {
  if (source === 'spotify') {
    // Convert open.spotify.com/track/ID to embed
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    if (match) return `https://open.spotify.com/embed/track/${match[1]}`;
    // Already an embed URL
    if (isSpotifyEmbed(url)) return url;
    return null;
  }

  if (source === 'youtube') {
    let videoId = '';
    const ytMatch = url.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) videoId = ytMatch[1];
    if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=0`;
    return null;
  }

  if (source === 'soundcloud') {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%237b2d3b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`;
  }

  return null;
}

/**
 * The provider's own player has the play button; ours only shows or hides it.
 * Hiding keeps the frame mounted, so the song goes on.
 */
export const MusicEmbed: FC<MusicEmbedProps> = ({ url, source, title }) => {
  const embedUrl = getEmbedUrl(url, source);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const pill = 'flex h-touch max-w-full items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-text shadow-md transition-colors duration-fast hover:bg-surface-alt';

  if (!embedUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`fixed right-3 top-3 z-40 ${pill}`}>
        <Music size={20} strokeWidth={1.5} className="shrink-0 text-primary" aria-hidden="true" />
        <span className="truncate">{title || 'Music'}</span>
      </a>
    );
  }

  return (
    <div className="fixed right-3 top-3 z-40 flex w-72 flex-col items-end gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setLoaded(true);
        }}
        className={pill}
      >
        {open ? <ChevronUp size={20} strokeWidth={1.5} className="shrink-0 text-primary" aria-hidden="true" /> : <Music size={20} strokeWidth={1.5} className="shrink-0 text-primary" aria-hidden="true" />}
        <span className="truncate">{title || 'Music'}</span>
      </button>
      {loaded && (
        <iframe
          src={embedUrl}
          height={source === 'spotify' ? '80' : '150'}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          title={title || 'Music player'}
          tabIndex={open ? undefined : -1}
          aria-hidden={!open}
          className={`w-full rounded-lg border border-border bg-surface shadow-md ${open ? '' : 'pointer-events-none absolute opacity-0'}`}
        />
      )}
    </div>
  );
};
