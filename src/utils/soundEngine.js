/**
 * ResumeFlow Web Audio Sound Engine
 * Synthesizes multi-tone audio alerts and celebration chimes without external audio asset dependencies.
 */

export const SOUND_PROFILES = ['chime', 'pulse', 'marimba', 'radar', 'zen', 'none'];

export const PROFILE_FREQUENCIES = {
  chime: [523.25, 659.25, 783.99, 1046.50],
  pulse: [440, 880],
  marimba: [392, 523.25, 659.25],
  radar: [1200, 1500, 1800],
  zen: [220, 277.18, 329.63],
  none: []
};

/**
 * Returns available sound profile identifiers.
 *
 * @returns {string[]} List of profile names
 */
export function getSoundProfiles() {
  return [...SOUND_PROFILES];
}

/**
 * Returns the synthesis frequency array in Hz for a given profile.
 *
 * @param {string} profile - Profile identifier
 * @returns {number[]} Array of frequencies in Hz
 */
export function getProfileFrequencies(profile) {
  if (typeof profile !== 'string' || !Object.hasOwn(PROFILE_FREQUENCIES, profile)) {
    return [];
  }
  return [...PROFILE_FREQUENCIES[profile]];
}

let cachedBrowserAudioCtx = null;
let cachedAudioCtxCtor = null;

function resolveAudioContext(audioCtx) {
  if (audioCtx) return audioCtx;
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!cachedBrowserAudioCtx || cachedBrowserAudioCtx.state === 'closed' || cachedAudioCtxCtor !== AudioCtx) {
      cachedBrowserAudioCtx = new AudioCtx();
      cachedAudioCtxCtor = AudioCtx;
    }
    return cachedBrowserAudioCtx;
  } catch {
    return null;
  }
}

function resumeIfSuspended(ctx) {
  if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
    try {
      Promise.resolve(ctx.resume()).catch(() => {});
    } catch {
      // Ignore autoplay resume errors
    }
  }
}

function normalizeVolume(volume) {
  const num = typeof volume === 'number' && Number.isFinite(volume) ? volume : 0.8;
  if (num <= 0) return 0;
  return Math.max(0.0001, Math.min(1.0, num));
}

/**
 * Synthesizes an alert sound chime using Web Audio API nodes.
 * Falls back to virtual playback descriptor when AudioContext is unavailable (e.g. Node.js environment).
 *
 * @param {string} [profile='chime'] - Audio profile
 * @param {number} [volume=0.8] - Playback volume (0.0 to 1.0)
 * @param {AudioContext | null} [audioCtx=null] - Optional Web Audio context
 * @returns {{ profile: string, volume: number, nodesPlayed: number, virtual?: boolean }} Playback summary
 */
export function playAlertSound(profile = 'chime', volume = 0.8, audioCtx = null) {
  const safeVolume = normalizeVolume(volume);
  if (profile === 'none' || safeVolume <= 0) {
    return { profile: profile === 'none' ? 'none' : profile, volume: 0, nodesPlayed: 0 };
  }

  const freqs = getProfileFrequencies(profile);
  const ctx = resolveAudioContext(audioCtx);

  if (!ctx) {
    return {
      profile,
      volume: safeVolume,
      nodesPlayed: freqs.length,
      virtual: true
    };
  }

  try {
    resumeIfSuspended(ctx);
    const now = ctx.currentTime || 0;
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = profile === 'marimba' ? 'triangle' : 'sine';
      if (osc.frequency && typeof osc.frequency.setValueAtTime === 'function') {
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      }

      if (gain.gain) {
        if (typeof gain.gain.setValueAtTime === 'function') {
          gain.gain.setValueAtTime(safeVolume, now + idx * 0.1);
        }
        if (typeof gain.gain.exponentialRampToValueAtTime === 'function') {
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.3);
        }
      }

      if (typeof osc.connect === 'function') osc.connect(gain);
      if (typeof gain.connect === 'function' && ctx.destination) {
        gain.connect(ctx.destination);
      }

      osc.onended = () => {
        try {
          if (typeof osc.disconnect === 'function') osc.disconnect();
          if (typeof gain.disconnect === 'function') gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };

      if (typeof osc.start === 'function') osc.start(now + idx * 0.1);
      if (typeof osc.stop === 'function') osc.stop(now + idx * 0.1 + 0.35);
    });

    return {
      profile,
      volume: safeVolume,
      nodesPlayed: freqs.length,
      virtual: false
    };
  } catch {
    return {
      profile,
      volume: safeVolume,
      nodesPlayed: freqs.length,
      virtual: true
    };
  }
}

/**
 * Synthesizes a celebratory arpeggio chime upon task/journey completion.
 *
 * @param {number} [volume=0.8] - Volume (0.0 to 1.0)
 * @param {AudioContext | null} [audioCtx=null] - Optional Web Audio context
 * @returns {{ profile: string, volume: number, nodesPlayed: number, virtual?: boolean }} Playback summary
 */
export function playCelebrationSound(volume = 0.8, audioCtx = null) {
  const safeVolume = normalizeVolume(volume);
  if (safeVolume <= 0) {
    return { profile: 'celebration', volume: 0, nodesPlayed: 0 };
  }

  const celebrationFreqs = [523.25, 659.25, 783.99, 1046.50, 1318.51];
  const ctx = resolveAudioContext(audioCtx);

  if (!ctx) {
    return {
      profile: 'celebration',
      volume: safeVolume,
      nodesPlayed: celebrationFreqs.length,
      virtual: true
    };
  }

  try {
    resumeIfSuspended(ctx);
    const now = ctx.currentTime || 0;
    celebrationFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      if (osc.frequency?.setValueAtTime) {
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      }

      if (gain.gain) {
        if (gain.gain.setValueAtTime) gain.gain.setValueAtTime(safeVolume, now + idx * 0.08);
        if (gain.gain.exponentialRampToValueAtTime) {
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
        }
      }

      if (osc.connect) osc.connect(gain);
      if (gain.connect && ctx.destination) gain.connect(ctx.destination);

      osc.onended = () => {
        try {
          if (typeof osc.disconnect === 'function') osc.disconnect();
          if (typeof gain.disconnect === 'function') gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };

      if (osc.start) osc.start(now + idx * 0.08);
      if (osc.stop) osc.stop(now + idx * 0.08 + 0.45);
    });

    return {
      profile: 'celebration',
      volume: safeVolume,
      nodesPlayed: celebrationFreqs.length,
      virtual: false
    };
  } catch {
    return {
      profile: 'celebration',
      volume: safeVolume,
      nodesPlayed: celebrationFreqs.length,
      virtual: true
    };
  }
}
