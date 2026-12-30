import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import type { AudioSpec } from '../../types/quiz';
import {
  getAudioVolume,
  isAudioMuted,
  playAudioSpec,
  setAudioMuted,
  setAudioVolume,
  stopAllAudio,
} from '../../utils/audioEngine';
import { Button } from '../ui';

interface AudioPromptBoxProps {
  spec: AudioSpec;
}

export const AudioPromptBox: React.FC<AudioPromptBoxProps> = ({ spec }) => {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [muted, setMuted] = useState(() => isAudioMuted());
  const [volume, setVolume] = useState(() => getAudioVolume());
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setHasPlayed(false);
    return () => {
      stopRef.current?.();
      stopRef.current = null;
      stopAllAudio();
    };
  }, [spec]);

  const handlePlay = () => {
    stopRef.current?.();
    if (muted) {
      setMuted(false);
      setAudioMuted(false);
    }
    setIsPlaying(true);
    setHasPlayed(true);
    stopRef.current = playAudioSpec(spec, () => {
      setIsPlaying(false);
    });
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setVolume(next);
    setAudioVolume(next);
    if (next > 0 && muted) {
      setMuted(false);
      setAudioMuted(false);
    } else if (next === 0 && !muted) {
      setMuted(true);
      setAudioMuted(true);
    }
  };

  return (
    <div className="p-4 rounded-xl bg-surface-muted/70 border border-border-strong flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all ${
            isPlaying && !muted
              ? 'bg-accent text-text-inverse border-accent scale-105 shadow-sm'
              : 'bg-accent-soft-bg text-accent border-accent-border'
          }`}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />}
        </div>

        <div className="text-start">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">
              {isPlaying ? t('game.audio.playing') : t('game.audio.ready')}
            </span>
            {isPlaying && !muted && (
              <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-1 bg-accent rounded-full h-2 animate-pulse" />
                <span className="w-1 bg-accent rounded-full h-3.5 animate-pulse" />
                <span className="w-1 bg-accent rounded-full h-2.5 animate-pulse" />
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted mt-0.5">{t('game.audio.hint')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-border">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? t('game.audio.unmute') : t('game.audio.mute')}
            title={muted ? t('game.audio.unmute') : t('game.audio.mute')}
            className="text-text-secondary hover:text-accent transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={handleVolumeChange}
            aria-label={t('game.audio.volume')}
            className="w-16 accent-[var(--brand-amber)] cursor-pointer"
          />
        </div>

        <Button
          type="button"
          variant={hasPlayed ? 'secondary' : 'primary'}
          size="md"
          onClick={handlePlay}
          className="flex-1 sm:flex-initial shrink-0"
        >
          {hasPlayed ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{hasPlayed ? t('game.audio.replay') : t('game.audio.play')}</span>
        </Button>
      </div>
    </div>
  );
};
