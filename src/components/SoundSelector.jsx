import { useState, useRef, useEffect } from 'react';
import { getSoundProfiles, playAlertSound } from '../utils/soundEngine';

const PROFILE_LABELS = {
  chime: 'Chime (Melodic)',
  pulse: 'Pulse (Alert)',
  marimba: 'Marimba (Warm)',
  radar: 'Radar (Crisp)',
  zen: 'Zen (Ambient)',
  none: 'None (Muted)'
};

export default function SoundSelector({
  value = 'chime',
  volume = 80,
  onChange,
  onVolumeChange
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);
  const profiles = getSoundProfiles();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const numericVolume = Number.isFinite(Number(volume)) ? Math.max(0, Math.min(100, Number(volume))) : 80;
  const isMuted = value === 'none' || numericVolume === 0;

  const handleTestSound = () => {
    playAlertSound(value, numericVolume / 100);
    setIsPlaying(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsPlaying(false);
    }, 700);
  };

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="sound-profile-select"
          className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1.5 tracking-wider"
        >
          Alert Sound Profile
        </label>
        <select
          id="sound-profile-select"
          aria-label="Alert sound profile"
          value={value}
          onChange={(e) => {
            if (typeof onChange === 'function') {
              onChange(e.target.value);
            }
          }}
          className="w-full bg-[var(--bg-surface,#141414)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#2BEE34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {profiles.map((profile) => (
            <option key={profile} value={profile}>
              {PROFILE_LABELS[profile] || profile}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="sound-volume-slider"
            className="text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase tracking-wider"
          >
            Alert Volume
          </label>
          <span className="font-label-mono text-xs text-[var(--primary,#2BEE34)] font-semibold">
            {numericVolume}%
          </span>
        </div>
        <input
          id="sound-volume-slider"
          type="range"
          min={0}
          max={100}
          step={5}
          aria-label="Alert volume"
          value={numericVolume}
          disabled={value === 'none'}
          onChange={(e) => {
            if (typeof onVolumeChange === 'function') {
              onVolumeChange(Number(e.target.value));
            }
          }}
          className={`w-full accent-[var(--primary,#2BEE34)] cursor-pointer ${value === 'none' ? 'opacity-40 cursor-not-allowed' : ''}`}
        />
      </div>

      <button
        type="button"
        onClick={handleTestSound}
        disabled={isMuted}
        aria-live="polite"
        data-playing={isPlaying}
        className={`w-full py-2 px-4 rounded-xl text-xs font-label-mono uppercase tracking-wider border transition-all flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
          isMuted
            ? 'bg-[var(--bg-surface,#141414)] border-[var(--border-color,rgba(255,255,255,0.08))] text-[var(--text-muted,rgba(255,255,255,0.60))] opacity-50 cursor-not-allowed'
            : isPlaying
              ? 'bg-[rgb(var(--accent-rgb)/0.2)] border-[var(--accent,#2BEE34)] text-[var(--accent,#2BEE34)] shadow-[0_0_15px_rgba(37,209,98,0.25)] cursor-pointer'
              : 'bg-[var(--bg-surface,#141414)] border-[var(--border-color,rgba(255,255,255,0.12))] text-[var(--text-primary,#FFFFFF)] hover:border-[var(--primary,#2BEE34)] hover:text-[var(--primary,#2BEE34)] cursor-pointer'
        }`}
      >
        <span className={`material-symbols-outlined text-base ${isPlaying ? 'animate-pulse' : ''}`}>
          {isMuted ? 'volume_off' : isPlaying ? 'graphic_eq' : 'volume_up'}
        </span>
        <span>{isPlaying ? 'Playing Preview...' : 'Test Sound'}</span>
      </button>
    </div>
  );
}

export { SoundSelector };
