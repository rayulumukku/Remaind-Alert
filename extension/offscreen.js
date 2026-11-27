// ResumeFlow Extension Offscreen Web Audio Synthesizer
// Pure algorithmic sound synthesis without external audio files

export const SOUND_PROFILES = ['chime', 'pulse', 'marimba', 'radar', 'zen', 'none', 'celebration'];

export const PROFILE_FREQUENCIES = {
  chime: [523.25, 659.25, 783.99, 1046.50], // C5, E5, G5, C6 (melodic ascending chime)
  pulse: [440, 880],                         // A4, A5 (pulsing alert)
  marimba: [392, 523.25, 659.25],             // G4, C5, E5 (warm acoustic wooden resonance)
  radar: [1200, 1500, 1800],                 // High-frequency sonar sweep
  zen: [220, 277.18, 329.63],                // A3, C#4, E4 (peaceful A-major triad)
  celebration: [523.25, 659.25, 783.99, 1046.50, 1318.51], // Fanfare arpeggio
  none: []
};

let audioCtx = null;

export function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
      (typeof global !== 'undefined' && (global.AudioContext || global.webkitAudioContext));
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export async function playAlertSound(profile = 'chime', volume = 0.8, customCtx = null) {
  if (profile === 'none') {
    return { profile: 'none', volume: 0, nodesPlayed: 0 };
  }

  const freqs = PROFILE_FREQUENCIES[profile] || PROFILE_FREQUENCIES['chime'];
  const ctx = customCtx || getAudioContext();

  if (!ctx) {
    return { profile, volume, nodesPlayed: 0 };
  }

  if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
    await ctx.resume();
  }

  const now = ctx.currentTime || 0;
  const isMarimba = profile === 'marimba';
  const oscType = isMarimba ? 'triangle' : 'sine';
  const noteDuration = isMarimba ? 0.25 : 0.35;
  const decayTime = isMarimba ? 0.2 : 0.3;
  const numericVolume = typeof volume === 'number' && !isNaN(volume) ? volume : 0.8;
  const safeVolume = Math.max(0.0001, Math.min(1.0, numericVolume));

  freqs.forEach((freq, idx) => {
    const startTime = now + idx * 0.1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = oscType;
    if (osc.frequency && typeof osc.frequency.setValueAtTime === 'function') {
      osc.frequency.setValueAtTime(freq, startTime);
    }

    if (gain.gain && typeof gain.gain.setValueAtTime === 'function') {
      gain.gain.setValueAtTime(safeVolume, startTime);
      if (typeof gain.gain.exponentialRampToValueAtTime === 'function') {
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decayTime);
      }
    } else if (gain.gain) {
      gain.gain.value = safeVolume;
    }

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (typeof osc.start === 'function') {
      osc.start(startTime);
    }
    if (typeof osc.stop === 'function') {
      osc.stop(startTime + noteDuration);
    }

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch (e) {
        // Ignored
      }
    };
  });

  return { profile, volume: safeVolume, nodesPlayed: freqs.length };
}

// Runtime message listener for background worker audio requests
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message && message.action === 'playSound') {
      const profile = message.profile || 'chime';
      const volume = typeof message.volume === 'number' ? message.volume : 0.8;

      playAlertSound(profile, volume)
        .then((res) => {
          sendResponse({ success: true, ...res });
        })
        .catch((err) => {
          console.error("Offscreen audio playback failed:", err);
          sendResponse({ success: false, error: err.message });
        });

      return true; // Keep message channel open for async response
    }
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOUND_PROFILES,
    PROFILE_FREQUENCIES,
    playAlertSound,
    getAudioContext
  };
}
