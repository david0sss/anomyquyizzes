import type { AudioSpec } from '../types/quiz';

const MUTE_STORAGE_KEY = 'anomy_audio_muted';
const VOLUME_STORAGE_KEY = 'anomy_audio_volume';

export const SUPPORTED_AUDIO_KINDS = [
  'tone',
  'interval',
  'chord',
  'scale',
  'morse',
  'rhythm',
  'siren',
] as const;

let sharedAudioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
const activeStopFns = new Set<() => void>();

let currentMuted = (() => {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
})();

let currentVolume = (() => {
  try {
    const raw = Number(localStorage.getItem(VOLUME_STORAGE_KEY));
    return Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : 0.85;
  } catch {
    return 0.85;
  }
})();

async function ensureUnlockedAudioGraph(): Promise<{
  ctx: AudioContext;
  master: GainNode;
} | null> {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    await sharedAudioCtx.resume();
  }
  if (!masterGainNode) {
    masterGainNode = sharedAudioCtx.createGain();
    masterGainNode.gain.setValueAtTime(
      currentMuted ? 0 : currentVolume,
      sharedAudioCtx.currentTime
    );
    masterGainNode.connect(sharedAudioCtx.destination);
  }
  return { ctx: sharedAudioCtx, master: masterGainNode };
}

function syncMasterGain(): void {
  if (!sharedAudioCtx || !masterGainNode) return;
  const target = currentMuted ? 0 : currentVolume;
  masterGainNode.gain.setTargetAtTime(target, sharedAudioCtx.currentTime, 0.015);
}

export function isAudioMuted(): boolean {
  return currentMuted;
}

export function setAudioMuted(muted: boolean): void {
  currentMuted = muted;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  syncMasterGain();
}

export function getAudioVolume(): number {
  return currentVolume;
}

export function setAudioVolume(volume: number): void {
  currentVolume = Math.max(0, Math.min(1, volume));
  try {
    localStorage.setItem(VOLUME_STORAGE_KEY, String(currentVolume));
  } catch {
    // Ignore storage errors
  }
  syncMasterGain();
}

export function stopAllAudio(): void {
  for (const stop of Array.from(activeStopFns)) {
    stop();
  }
  activeStopFns.clear();
}

interface SchedulerCtx {
  ctx: AudioContext;
  master: GainNode;
  baseTime: number;
  oscs: OscillatorNode[];
  nodes: AudioNode[];
}

function scheduleTone(
  s: SchedulerCtx,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  waveform: OscillatorType = 'sine',
  peakGain = 0.28
): void {
  const t0 = s.baseTime + startOffsetSec;
  const dur = Math.max(0.05, durationSec);
  const osc = s.ctx.createOscillator();
  const gain = s.ctx.createGain();

  osc.type = waveform;
  osc.frequency.setValueAtTime(freq, t0);

  // Smooth attack/release envelope to avoid clicks
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peakGain, t0 + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  osc.connect(gain);
  gain.connect(s.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.025);

  s.oscs.push(osc);
  s.nodes.push(gain);
}

export function playTone(s: SchedulerCtx, spec: AudioSpec): number {
  const freq = spec.notes?.[0] ?? 440;
  scheduleTone(s, freq, 0, 1.15, spec.waveform ?? 'sine', 0.28);
  return 1200;
}

export function playInterval(s: SchedulerCtx, spec: AudioSpec): number {
  const [n1 = 261.63, n2 = 392.0] = spec.notes ?? [];
  const wf = spec.waveform ?? 'sine';
  scheduleTone(s, n1, 0, 0.48, wf, 0.25);
  scheduleTone(s, n2, 0.52, 0.55, wf, 0.25);
  scheduleTone(s, n1, 1.15, 0.72, wf, 0.18);
  scheduleTone(s, n2, 1.15, 0.72, wf, 0.18);
  return 1920;
}

export function playChord(s: SchedulerCtx, spec: AudioSpec): number {
  const notes = spec.notes?.length ? spec.notes : [261.63, 329.63, 392.0];
  const wf = spec.waveform ?? 'sine';
  notes.forEach((f, idx) => {
    scheduleTone(s, f, idx * 0.14, 0.95 - idx * 0.1, wf, 0.16);
  });
  notes.forEach((f) => {
    scheduleTone(s, f, 0.65, 1.0, wf, 0.15);
  });
  return 1720;
}

export function playScale(s: SchedulerCtx, spec: AudioSpec): number {
  const notes = spec.notes?.length
    ? spec.notes
    : [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  const step = (spec.tempoMs ?? 210) / 1000;
  const wf = spec.waveform ?? 'sine';
  notes.forEach((f, idx) => {
    scheduleTone(s, f, idx * step, step * 0.92, wf, 0.24);
  });
  return Math.round(notes.length * step * 1000 + 120);
}

export function playMorse(s: SchedulerCtx, spec: AudioSpec): number {
  const code = spec.morseCode ?? '... --- ...';
  const unit = 0.09;
  let cursor = 0;
  for (const ch of code) {
    if (ch === '.') {
      scheduleTone(s, 700, cursor, unit, 'sine', 0.26);
      cursor += unit * 2;
    } else if (ch === '-') {
      scheduleTone(s, 700, cursor, unit * 3, 'sine', 0.26);
      cursor += unit * 4;
    } else if (ch === ' ') {
      cursor += unit * 2.5;
    }
  }
  return Math.round(cursor * 1000 + 140);
}

export function playRhythm(s: SchedulerCtx, spec: AudioSpec): number {
  const step = (spec.tempoMs ?? 240) / 1000;
  const pattern = spec.notes?.length ? spec.notes : [1, 1, 1, 1];
  let cursor = 0;
  pattern.forEach((beat) => {
    if (beat > 0) {
      scheduleTone(s, beat > 1 ? 660 : 440, cursor, 0.095, 'triangle', 0.32);
    }
    cursor += step;
  });
  return Math.round(cursor * 1000 + 120);
}

export function playSiren(s: SchedulerCtx, spec: AudioSpec): number {
  const [f1 = 520, f2 = 780] = spec.notes ?? [];
  for (let i = 0; i < 4; i++) {
    scheduleTone(s, i % 2 === 0 ? f1 : f2, i * 0.32, 0.3, 'triangle', 0.24);
  }
  return 1360;
}

const AUDIO_HANDLERS: Record<AudioSpec['kind'], (s: SchedulerCtx, spec: AudioSpec) => number> = {
  tone: playTone,
  interval: playInterval,
  chord: playChord,
  scale: playScale,
  morse: playMorse,
  rhythm: playRhythm,
  siren: playSiren,
};

/**
 * Unlocks AudioContext on user gesture, awaits resume(), and synthesizes the requested AudioSpec.
 * Returns a synchronous cancel/cleanup handle.
 */
export function playAudioSpec(spec: AudioSpec, onEnd?: () => void): () => void {
  stopAllAudio();

  let cancelled = false;
  let timerId: number | null = null;
  const oscs: OscillatorNode[] = [];
  const nodes: AudioNode[] = [];

  const cleanup = () => {
    if (cancelled) return;
    cancelled = true;
    activeStopFns.delete(cleanup);
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    for (const osc of oscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped
      }
    }
    for (const node of nodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    }
  };

  activeStopFns.add(cleanup);

  void ensureUnlockedAudioGraph().then((graph) => {
    if (cancelled || !graph) {
      if (!graph) onEnd?.();
      return;
    }
    const handler = AUDIO_HANDLERS[spec.kind];
    if (!handler) {
      onEnd?.();
      return;
    }

    const s: SchedulerCtx = {
      ctx: graph.ctx,
      master: graph.master,
      // 30ms lookahead guarantees the first note is never clipped after resume()
      baseTime: graph.ctx.currentTime + 0.03,
      oscs,
      nodes,
    };

    const durationMs = handler(s, spec);
    timerId = window.setTimeout(() => {
      if (!cancelled) {
        activeStopFns.delete(cleanup);
        cancelled = true;
        onEnd?.();
      }
    }, durationMs + 40);
  });

  return cleanup;
}
