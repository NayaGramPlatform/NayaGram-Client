import { VoiceModelId, VoiceModelPreset, VoiceTuning } from '../types';

export const VOICE_MODELS: VoiceModelPreset[] = [
  {
    id: 'real',
    name: 'Real Voice',
    description: '100% pure bypass with optional 95 Hz vocal high-pass cleanup',
    defaultTuning: { pitch: 1.0, speed: 1.0, effectIntensity: 0, noiseGate: 35 },
    filterMode: 'bypass',
  },
  {
    id: 'man',
    name: 'Man',
    description: 'Warm chest resonance with subtle lower-formant shift',
    defaultTuning: { pitch: 0.82, speed: 0.98, effectIntensity: 45, noiseGate: 50 },
    filterMode: 'lowpass',
  },
  {
    id: 'woman',
    name: 'Woman',
    description: 'Bright upper vocal presence with clean treble lift',
    defaultTuning: { pitch: 1.22, speed: 1.02, effectIntensity: 45, noiseGate: 50 },
    filterMode: 'highpass',
  },
  {
    id: 'deep_bass',
    name: 'Deep Bass',
    description: 'Sub-bass broadcast depth with minimum-phase vocal EQ',
    defaultTuning: { pitch: 0.68, speed: 0.94, effectIntensity: 70, noiseGate: 55 },
    filterMode: 'lowpass',
  },
  {
    id: 'helium',
    name: 'Helium',
    description: 'Light, airy upper formant lift without metallic ringing',
    defaultTuning: { pitch: 1.48, speed: 1.08, effectIntensity: 65, noiseGate: 45 },
    filterMode: 'highpass',
  },
  {
    id: 'chipmunk',
    name: 'Chipmunk',
    description: 'High-tempo playful pitch shift with crisp transients',
    defaultTuning: { pitch: 1.65, speed: 1.24, effectIntensity: 80, noiseGate: 50 },
    filterMode: 'highpass',
  },
  {
    id: 'robot',
    name: 'Robot',
    description: 'Carrier ring-modulation with quantized vocal harmonics',
    defaultTuning: { pitch: 0.96, speed: 1.0, effectIntensity: 75, noiseGate: 60 },
    filterMode: 'ringmod',
  },
  {
    id: 'cave',
    name: 'Cave',
    description: 'Deep stone chamber reflections with soft-knee gate',
    defaultTuning: { pitch: 0.92, speed: 0.96, effectIntensity: 72, noiseGate: 55 },
    filterMode: 'cave',
  },
  {
    id: 'telephone',
    name: 'Telephone',
    description: 'Classic narrowband 300–3400 Hz handset bandpass',
    defaultTuning: { pitch: 1.0, speed: 1.0, effectIntensity: 85, noiseGate: 65 },
    filterMode: 'bandpass',
  },
  {
    id: 'child',
    name: 'Child',
    description: 'Youthful bright vocal contour with gentle pitch lift',
    defaultTuning: { pitch: 1.36, speed: 1.05, effectIntensity: 55, noiseGate: 50 },
    filterMode: 'highpass',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    description: 'Ultra-tiny squeak timbre with rapid cadence',
    defaultTuning: { pitch: 1.82, speed: 1.32, effectIntensity: 85, noiseGate: 55 },
    filterMode: 'highpass',
  },
  {
    id: 'monster',
    name: 'Monster',
    description: 'Gravelly low-end saturation with heavy sub resonance',
    defaultTuning: { pitch: 0.62, speed: 0.88, effectIntensity: 88, noiseGate: 60 },
    filterMode: 'hoarse',
  },
  {
    id: 'alien',
    name: 'Alien',
    description: 'Dual-oscillator frequency shimmer and formant sweep',
    defaultTuning: { pitch: 1.15, speed: 0.98, effectIntensity: 82, noiseGate: 55 },
    filterMode: 'ringmod',
  },
  {
    id: 'hoarseness',
    name: 'Hoarseness',
    description: 'Breathy, textured grit with gentle soft-clip drive',
    defaultTuning: { pitch: 0.89, speed: 0.95, effectIntensity: 68, noiseGate: 50 },
    filterMode: 'hoarse',
  },
  {
    id: 'echo',
    name: 'Echo',
    description: 'Clean studio multi-tap vocal delay with decay control',
    defaultTuning: { pitch: 1.0, speed: 1.0, effectIntensity: 64, noiseGate: 50 },
    filterMode: 'echo',
  },
  {
    id: 'record_speed',
    name: 'Record Speed',
    description: 'Analog tape speed-up / slow-down pitch-coupled playback',
    defaultTuning: { pitch: 1.28, speed: 1.28, effectIntensity: 60, noiseGate: 40 },
    filterMode: 'bypass',
  },
  {
    id: 'modulation',
    name: 'Modulation',
    description: 'Smooth sinusoidal amplitude & timbre modulation',
    defaultTuning: { pitch: 1.04, speed: 1.0, effectIntensity: 70, noiseGate: 50 },
    filterMode: 'ringmod',
  },
];

export function getVoiceModel(id: VoiceModelId): VoiceModelPreset {
  return VOICE_MODELS.find((m) => m.id === id) ?? VOICE_MODELS[0];
}

export function generateWaveform(seedText: string, bars = 28): number[] {
  const result: number[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = 0; i < bars; i++) {
    hash ^= i * 31 + 7;
    hash = Math.imul(hash, 16777619);
    const normalized = ((hash >>> 0) % 75) + 20;
    result.push(normalized);
  }
  return result;
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  const k = Math.max(1, amount);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

let activeStopper: (() => void) | null = null;

export function stopActiveVoicePlayback(): void {
  if (activeStopper) {
    activeStopper();
    activeStopper = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface PlaybackHandle {
  stop: () => void;
}

/**
 * Plays either a recorded Blob/URL audio through Web Audio DSP nodes,
 * OR synthesizes a crisp English/Bangla vocal demo preview through the real Web Audio DSP pipeline.
 */
export function playVoiceWithDsp(params: {
  modelId: VoiceModelId;
  tuning: VoiceTuning;
  audioUrl?: string;
  transcript?: string;
  durationSec?: number;
  onProgress?: (progress01: number) => void;
  onEnded?: () => void;
}): PlaybackHandle {
  stopActiveVoicePlayback();

  const preset = getVoiceModel(params.modelId);
  const { tuning } = params;
  const intensity = Math.max(0, Math.min(1, tuning.effectIntensity / 100));

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  let stopped = false;
  let rafId = 0;
  let audioEl: HTMLAudioElement | null = null;
  const oscNodes: OscillatorNode[] = [];

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    oscNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
    if (audioEl) {
      audioEl.pause();
      audioEl.src = '';
    }
    if (ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    params.onEnded?.();
  };

  activeStopper = cleanup;

  // Build PayaGram Voice Studio Pro DSP Graph:
  // Input -> 95Hz HPF (Noise Gate stage) -> Compressor (soft-knee gate) -> Character Filter/DSP -> Master Gain -> Destination
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.85;
  masterGain.connect(ctx.destination);

  const hpf95 = ctx.createBiquadFilter();
  hpf95.type = 'highpass';
  hpf95.frequency.value = tuning.noiseGate > 5 ? 95 + tuning.noiseGate * 0.4 : 20;
  hpf95.Q.value = 0.707;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -24 - (tuning.noiseGate / 100) * 14;
  compressor.knee.value = 18; // soft-knee vocal noise gate
  compressor.ratio.value = 4;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.14;

  hpf95.connect(compressor);

  let dspTail: AudioNode = compressor;

  if (preset.filterMode === 'bandpass') {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    bp.Q.value = 1.1 + intensity * 1.4;
    dspTail.connect(bp);
    dspTail = bp;
  } else if (preset.filterMode === 'lowpass') {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400 - intensity * 1100;
    lp.Q.value = 0.9;
    const bassBoost = ctx.createBiquadFilter();
    bassBoost.type = 'lowshelf';
    bassBoost.frequency.value = 180;
    bassBoost.gain.value = 4 + intensity * 6;
    dspTail.connect(bassBoost);
    bassBoost.connect(lp);
    dspTail = lp;
  } else if (preset.filterMode === 'highpass') {
    const presence = ctx.createBiquadFilter();
    presence.type = 'highshelf';
    presence.frequency.value = 2200;
    presence.gain.value = 3 + intensity * 6;
    dspTail.connect(presence);
    dspTail = presence;
  } else if (preset.filterMode === 'hoarse') {
    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDistortionCurve(8 + intensity * 42);
    shaper.oversample = '2x';
    dspTail.connect(shaper);
    dspTail = shaper;
  }

  dspTail.connect(masterGain);

  if (preset.filterMode === 'echo' || preset.filterMode === 'cave') {
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = preset.filterMode === 'cave' ? 0.24 : 0.19;
    const feedback = ctx.createGain();
    feedback.gain.value = (preset.filterMode === 'cave' ? 0.48 : 0.35) * Math.max(0.2, intensity);
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = preset.filterMode === 'cave' ? 1600 : 2800;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.55 * Math.max(0.25, intensity);

    dspTail.connect(delay);
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    damp.connect(wetGain);
    wetGain.connect(masterGain);
  }

  if (preset.filterMode === 'ringmod') {
    const modOsc = ctx.createOscillator();
    modOsc.type = params.modelId === 'alien' ? 'sine' : 'square';
    modOsc.frequency.value = params.modelId === 'robot' ? 52 : params.modelId === 'alien' ? 140 : 18;
    const modDepth = ctx.createGain();
    modDepth.gain.value = 0.25 * Math.max(0.25, intensity);
    modOsc.connect(modDepth);
    modDepth.connect(masterGain.gain);
    modOsc.start();
    oscNodes.push(modOsc);
  }

  // Real audio URL playback path (from microphone recording)
  if (params.audioUrl) {
    audioEl = new Audio(params.audioUrl);
    audioEl.crossOrigin = 'anonymous';
    // Approximate pitch/speed rate for HTMLAudioElement
    const rate = Math.max(0.5, Math.min(2.0, (tuning.pitch * 0.65 + tuning.speed * 0.35)));
    audioEl.playbackRate = rate;
    const source = ctx.createMediaElementSource(audioEl);
    source.connect(hpf95);

    const tick = () => {
      if (stopped || !audioEl) return;
      if (audioEl.duration && isFinite(audioEl.duration)) {
        params.onProgress?.(Math.min(1, audioEl.currentTime / audioEl.duration));
      }
      if (!audioEl.paused && !audioEl.ended) {
        rafId = requestAnimationFrame(tick);
      }
    };

    audioEl.onended = cleanup;
    audioEl.onerror = cleanup;
    ctx.resume().then(() => {
      audioEl?.play().catch(cleanup);
      rafId = requestAnimationFrame(tick);
    });

    return { stop: cleanup };
  }

  // Synthesized vocal-formant demo + optional SpeechSynthesis for Text-to-Voice / Instant Demo
  const totalSec = Math.max(1.8, Math.min(8, params.durationSec ?? 3.2));
  const startTime = ctx.currentTime;

  // Speak via browser speechSynthesis if available and text is provided
  if (params.transcript && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const utter = new SpeechSynthesisUtterance(params.transcript);
      utter.pitch = Math.max(0.3, Math.min(2.0, tuning.pitch));
      utter.rate = Math.max(0.5, Math.min(1.8, tuning.speed));
      window.speechSynthesis.speak(utter);
    } catch {
      // Fallback solely to Web Audio formant tones below
    }
  }

  // Play crisp harmonic formant contour through the real DSP graph so the user always hears the DSP character!
  const baseHz = 135 * tuning.pitch;
  const syllables = [1.0, 1.18, 0.92, 1.26, 1.08, 0.96, 1.14];
  const stepDur = (totalSec / tuning.speed) / syllables.length;

  const carrier = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  carrier.type = params.modelId === 'robot' ? 'sawtooth' : 'triangle';
  harmonic.type = 'sine';

  const voiceEnv = ctx.createGain();
  voiceEnv.gain.setValueAtTime(0.001, startTime);

  const formant = ctx.createBiquadFilter();
  formant.type = 'bandpass';
  formant.frequency.value = 650 * tuning.pitch;
  formant.Q.value = 2.4;

  carrier.connect(formant);
  harmonic.connect(formant);
  formant.connect(voiceEnv);
  voiceEnv.connect(hpf95);

  syllables.forEach((mult, idx) => {
    const t0 = startTime + idx * stepDur;
    const tEnd = t0 + stepDur * 0.82;
    const f = Math.max(55, Math.min(1100, baseHz * mult));
    carrier.frequency.setValueAtTime(f, t0);
    harmonic.frequency.setValueAtTime(f * 2.02, t0);
    formant.frequency.setValueAtTime(Math.max(240, Math.min(2600, f * 4.2)), t0);
    voiceEnv.gain.linearRampToValueAtTime(0.22, t0 + 0.04);
    voiceEnv.gain.linearRampToValueAtTime(0.02, tEnd);
  });

  const endAt = startTime + totalSec / tuning.speed;
  carrier.start(startTime);
  harmonic.start(startTime);
  carrier.stop(endAt + 0.05);
  harmonic.stop(endAt + 0.05);
  oscNodes.push(carrier, harmonic);

  const totalMs = (totalSec / tuning.speed) * 1000;
  const startedAtMs = performance.now();

  const tick = () => {
    if (stopped) return;
    const elapsed = performance.now() - startedAtMs;
    const p = Math.min(1, elapsed / totalMs);
    params.onProgress?.(p);
    if (p >= 1) {
      cleanup();
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  ctx.resume().then(() => {
    rafId = requestAnimationFrame(tick);
  });

  return { stop: cleanup };
}
