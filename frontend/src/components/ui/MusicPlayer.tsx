import { FC, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

export const MusicPlayer: FC<{
  isPlaying: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (v: number) => void;
}> = ({ isPlaying, volume, onToggle, onVolumeChange }) => {
  const [showVolume, setShowVolume] = useState(false);

  return (
    <div className="fixed right-3 top-3 z-40 flex items-center rounded-full border border-border bg-surface p-1 shadow-md">
      <button type="button" onClick={onToggle} aria-label={isPlaying ? 'Pause music' : 'Play music'} className="flex h-touch w-touch items-center justify-center rounded-full bg-primary text-on-primary transition-colors duration-fast hover:bg-primary-hover">
        {isPlaying ? <Pause size={20} strokeWidth={1.5} aria-hidden="true" /> : <Play size={20} strokeWidth={1.5} aria-hidden="true" />}
      </button>
      <button type="button" onClick={() => setShowVolume(!showVolume)} aria-label="Volume" aria-expanded={showVolume} className="flex h-touch w-touch items-center justify-center rounded-full text-text-muted transition-colors duration-fast hover:bg-surface-alt hover:text-text">
        {volume === 0 ? <VolumeX size={20} strokeWidth={1.5} aria-hidden="true" /> : <Volume2 size={20} strokeWidth={1.5} aria-hidden="true" />}
      </button>
      {showVolume && (
        <div className="absolute right-0 top-full mt-2 rounded-lg border border-border bg-surface px-4 shadow-md">
          <input type="range" min="0" max="1" step="0.1" value={volume} onChange={(e) => onVolumeChange(parseFloat(e.target.value))} aria-label="Music volume" className="h-touch w-32 accent-primary" />
        </div>
      )}
    </div>
  );
};
