import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2 } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import type { AudioSpec } from '../../types/quiz';
import { playAudioSpec } from '../../utils/audioSynth';
import { Button } from '../ui';

interface AudioPromptBoxProps {
  spec: AudioSpec;
}

export const AudioPromptBox: React.FC<AudioPromptBoxProps> = ({ spec }) => {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setHasPlayed(false);
    return () => {
      stopRef.current?.();
      stopRef.current = null;
    };
  }, [spec]);

  const handlePlay = () => {
    stopRef.current?.();
    setIsPlaying(true);
    setHasPlayed(true);
    stopRef.current = playAudioSpec(spec, () => {
      setIsPlaying(false);
    });
  };

  return (
    <div className="p-4 rounded-xl bg-surface-muted/70 border border-border-strong flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all ${
            isPlaying
              ? 'bg-accent text-text-inverse border-accent scale-105 shadow-sm'
              : 'bg-accent-soft-bg text-accent border-accent-border'
          }`}
        >
          <Volume2 className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
        </div>

        <div className="text-start">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">
              {isPlaying ? t('game.audio.playing') : t('game.audio.ready')}
            </span>
            {isPlaying && (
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

      <Button
        type="button"
        variant={hasPlayed ? 'secondary' : 'primary'}
        size="md"
        onClick={handlePlay}
        className="w-full sm:w-auto shrink-0"
      >
        {hasPlayed ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        <span>{hasPlayed ? t('game.audio.replay') : t('game.audio.play')}</span>
      </Button>
    </div>
  );
};
