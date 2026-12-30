import type { AudioSpec } from '../types/quiz';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a quiz audio prompt using the browser's built-in Web Audio API.
 * Must be called from a user interaction handler (click/keypress).
 * Returns a stop() function to cancel playback early.
 */
export function playAudioSpec(spec: AudioSpec, onEnd?: () => void): () => void {
  const ctx = getAudioContext();
  if (!ctx) {
    onEnd?.();
    return () => {};
  }

  let stopped = false;
  const activeNodes: AudioNode[] = [];
  const oscs: OscillatorNode[] = [];

  const scheduleTone = (
    freq: number,
    startOffsetSec: number,
    durationSec: number,
    waveform: OscillatorType = 'sine',
    peakGain = 0.22
  ) => {
    const t0 = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(freq, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peakGain, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.04, durationSec));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + durationSec + 0.02);

    oscs.push(osc);
    activeNodes.push(gain);
  };

  let totalDurationMs = 900;
  const waveform: OscillatorType = spec.waveform ?? 'sine';

  switch (spec.kind) {
    case 'tone': {
      const freq = spec.notes?.[0] ?? 440;
      scheduleTone(freq, 0, 1.1, waveform, 0.24);
      totalDurationMs = 1150;
      break;
    }
    case 'interval': {
      const [n1 = 261.63, n2 = 392.0] = spec.notes ?? [];
      scheduleTone(n1, 0, 0.48, waveform, 0.22);
      scheduleTone(n2, 0.52, 0.55, waveform, 0.22);
      scheduleTone(n1, 1.15, 0.7, waveform, 0.16);
      scheduleTone(n2, 1.15, 0.7, waveform, 0.16);
      totalDurationMs = 1900;
      break;
    }
    case 'chord': {
      const notes = spec.notes?.length ? spec.notes : [261.63, 329.63, 392.0];
      notes.forEach((f, idx) => {
        scheduleTone(f, idx * 0.14, 0.95 - idx * 0.1, waveform, 0.14);
      });
      notes.forEach((f) => {
        scheduleTone(f, 0.65, 1.0, waveform, 0.13);
      });
      totalDurationMs = 1700;
      break;
    }
    case 'scale': {
      const notes = spec.notes?.length
        ? spec.notes
        : [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
      const step = (spec.tempoMs ?? 210) / 1000;
      notes.forEach((f, idx) => {
        scheduleTone(f, idx * step, step * 0.92, waveform, 0.2);
      });
      totalDurationMs = Math.round(notes.length * step * 1000 + 100);
      break;
    }
    case 'morse': {
      const code = spec.morseCode ?? '... --- ...';
      const unit = 0.085;
      let cursor = 0;
      for (const ch of code) {
        if (ch === '.') {
          scheduleTone(700, cursor, unit, 'sine', 0.22);
          cursor += unit * 2;
        } else if (ch === '-') {
          scheduleTone(700, cursor, unit * 3, 'sine', 0.22);
          cursor += unit * 4;
        } else if (ch === ' ') {
          cursor += unit * 2.5;
        }
      }
      totalDurationMs = Math.round(cursor * 1000 + 120);
      break;
    }
    case 'rhythm': {
      const step = (spec.tempoMs ?? 240) / 1000;
      const pattern = spec.notes?.length ? spec.notes : [1, 1, 1, 1];
      let cursor = 0;
      pattern.forEach((beat) => {
        if (beat > 0) {
          scheduleTone(beat > 1 ? 660 : 440, cursor, 0.09, 'triangle', 0.28);
        }
        cursor += step;
      });
      totalDurationMs = Math.round(cursor * 1000 + 100);
      break;
    }
    case 'siren': {
      const [f1 = 520, f2 = 780] = spec.notes ?? [];
      for (let i = 0; i < 4; i++) {
        scheduleTone(i % 2 === 0 ? f1 : f2, i * 0.32, 0.3, 'triangle', 0.2);
      }
      totalDurationMs = 1350;
      break;
    }
  }

  const timer = window.setTimeout(() => {
    if (!stopped) onEnd?.();
  }, totalDurationMs);

  return () => {
    stopped = true;
    window.clearTimeout(timer);
    for (const osc of oscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped
      }
    }
    for (const node of activeNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    }
  };
}
