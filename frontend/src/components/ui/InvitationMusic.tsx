import { FC, useEffect } from 'react';
import type { MusicTrack } from '../../api/types';
import { useMusic } from '../../hooks/useMusic';
import { safeLink } from '../../utils/links';
import { MusicEmbed } from './MusicEmbed';
import { MusicPlayer } from './MusicPlayer';

/** The active track of an invitation: our player for audio files, the provider's player for the rest. */
export const InvitationMusic: FC<{ track: MusicTrack | null }> = ({ track }) => {
  const { isPlaying, volume, toggle, changeVolume, setMusicUrl, source } = useMusic();

  const url = safeLink(track?.url);

  useEffect(() => {
    if (track && url) setMusicUrl(url, track.source);
  }, [track]);

  if (!track || !url || !source) return null;
  if (source === 'direct') return <MusicPlayer isPlaying={isPlaying} volume={volume} onToggle={toggle} onVolumeChange={changeVolume} />;
  return <MusicEmbed url={url} source={source} title={track.title} />;
};
