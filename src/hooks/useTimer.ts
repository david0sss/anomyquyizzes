import { useCallback, useEffect, useRef, useState } from 'react';
import { formatDuration } from '../utils/textMatch';

export function useTimer(enabled: boolean) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (!enabled) return;
    setIsRunning(true);
  }, [enabled]);

  const reset = useCallback(() => {
    stop();
    setElapsedSeconds(0);
  }, [stop]);

  useEffect(() => {
    if (!enabled || !isRunning) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, isRunning]);

  return {
    elapsedSeconds,
    formattedTime: formatDuration(elapsedSeconds),
    isRunning,
    start,
    stop,
    reset,
  };
}
