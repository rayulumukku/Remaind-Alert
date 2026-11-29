import { useState, useEffect, useRef } from 'react';
import { calculateSnoozeTime } from '../utils/scheduler';

const SNOOZE_PRESETS = [
  { id: '5m', label: '5 Minutes', icon: 'timer' },
  { id: '15m', label: '15 Minutes', icon: 'schedule' },
  { id: '30m', label: '30 Minutes', icon: 'hourglass_top' },
  { id: '1h', label: '1 Hour', icon: 'alarm' },
  { id: '3h', label: '3 Hours', icon: 'bedtime' },
  { id: 'tomorrow', label: 'Tomorrow 9:00 AM', icon: 'wb_sunny' }
];

function toLocalDateTimeInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function SnoozeModalContent({ journey, onSnooze, onConfirm, onClose }) {
  const [customDateTime, setCustomDateTime] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 60 * 60 * 1000))
  );
  const [minLocalIso] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 60 * 1000))
  );
  const [validationError, setValidationError] = useState('');
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    previousFocusRef.current = typeof document !== 'undefined' ? document.activeElement : null;
    const focusFirst = () => {
      const container = dialogRef.current;
      if (!container) return;
      const focusables = container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length > 0 && typeof focusables[0].focus === 'function') {
        focusables[0].focus();
      }
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(focusFirst);
    } else {
      focusFirst();
    }

    return () => {
      const prevEl = previousFocusRef.current;
      if (prevEl && typeof prevEl.focus === 'function') {
        const restore = () => {
          try {
            prevEl.focus();
          } catch {
            // Ignore focus restoration failure if trigger unmounted
          }
        };
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(restore);
        } else {
          restore();
        }
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && typeof onClose === 'function') {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const container = dialogRef.current;
        const focusables = Array.from(
          container.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const confirmAction = onSnooze || onConfirm;

  const formatPreviewTime = (presetId) => {
    const iso = calculateSnoozeTime(presetId);
    const d = new Date(iso);
    if (presetId === 'tomorrow') {
      return d.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handlePresetSelect = (presetId) => {
    if (typeof confirmAction === 'function') {
      confirmAction(journey.id, presetId);
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customDateTime) {
      setValidationError('Please select a future date and time.');
      return;
    }
    const targetDate = new Date(customDateTime);
    if (isNaN(targetDate.getTime()) || targetDate.getTime() <= Date.now()) {
      setValidationError('Snooze time must be in the future.');
      return;
    }
    setValidationError('');
    if (typeof confirmAction === 'function') {
      confirmAction(journey.id, targetDate.toISOString());
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && typeof onClose === 'function') {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="snooze-modal-title"
        className="relative w-full max-w-md rounded-2xl bg-[var(--bg-surface,#141414)] p-6 shadow-2xl border border-[var(--border-color,rgba(255,255,255,0.1))] text-[var(--text-primary,#FFFFFF)]"
      >
        <button
          type="button"
          aria-label="Close snooze modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:bg-slate-200 dark:hover:bg-white/10 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        <div className="mb-5">
          <div className="flex items-center gap-2 text-[var(--accent,#2BEE34)] font-label-mono text-[10px] uppercase tracking-widest mb-1">
            <span className="material-symbols-outlined text-sm">snooze</span>
            <span>Smart Snooze Scheduler</span>
          </div>
          <h2 id="snooze-modal-title" className="text-lg font-bold tracking-tight truncate pr-6">
            {journey.title}
          </h2>
          {journey.scheduled_for && (
            <p className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] mt-1">
              Currently scheduled: {new Date(journey.scheduled_for).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
          {SNOOZE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetSelect(preset.id)}
              className="p-3 rounded-xl bg-[rgb(var(--bg-primary-rgb)/0.6)] hover:bg-[rgb(var(--primary-rgb)/0.15)] border border-[var(--border-color,rgba(255,255,255,0.08))] hover:border-[rgb(var(--primary-rgb)/0.4)] text-left transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="material-symbols-outlined text-base text-[var(--primary,#2BEE34)] group-hover:scale-110 transition-transform">
                  {preset.icon}
                </span>
                <span className="font-label-mono text-[9px] text-[var(--text-muted,rgba(255,255,255,0.60))] uppercase">
                  {preset.id}
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary,#FFFFFF)]">
                {preset.label}
              </p>
              <p className="text-[10px] font-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] mt-0.5">
                {formatPreviewTime(preset.id)}
              </p>
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSubmit} className="pt-4 border-t border-[var(--border-color,rgba(255,255,255,0.08))] space-y-3">
          <label
            htmlFor="custom-snooze-datetime"
            className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase tracking-wider"
          >
            Custom Date &amp; Time
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="custom-snooze-datetime"
              type="datetime-local"
              min={minLocalIso}
              value={customDateTime}
              onChange={(e) => {
                setCustomDateTime(e.target.value);
                if (validationError) setValidationError('');
              }}
              className="flex-1 bg-[var(--bg-primary,#141414)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-xs text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#2BEE34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--primary,#2BEE34)] text-[var(--on-primary,#141414)] font-bold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none shrink-0"
            >
              Schedule
            </button>
          </div>
          {validationError && (
            <p role="alert" className="text-xs text-[var(--text-error,#FFB4AB)] font-medium">
              {validationError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default function SnoozeModal({
  isOpen = false,
  journey = null,
  onSnooze,
  onConfirm,
  onClose
}) {
  if (!isOpen || !journey) return null;

  return (
    <SnoozeModalContent
      key={journey.id || 'snooze-modal'}
      journey={journey}
      onSnooze={onSnooze}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

export { SnoozeModal };
