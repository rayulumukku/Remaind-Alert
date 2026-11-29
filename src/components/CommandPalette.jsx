import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useIntent } from '../context/IntentContext';
import { useTheme } from '../context/ThemeContext';
import { isCommandPaletteShortcut, searchCommandPalette } from '../utils/normalizer';
import SnoozeModal from './SnoozeModal';

const NAVIGATION_ITEMS = [
  { id: 'nav-dashboard', label: 'Go to Dashboard', path: '/dashboard', icon: 'dashboard' },
  { id: 'nav-journeys', label: 'Go to Saved Journeys', path: '/journeys', icon: 'rocket_launch' },
  { id: 'nav-timeline', label: 'Go to Timeline', path: '/timeline', icon: 'hub' },
  { id: 'nav-analytics', label: 'Go to Analytics', path: '/analytics', icon: 'insights' },
  { id: 'nav-settings', label: 'Go to Settings', path: '/settings', icon: 'settings' }
];

export default function CommandPalette({
  isOpen: controlledOpen,
  onOpenChange
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    journeys,
    resumeJourney,
    snoozeJourney,
    soundProfile,
    setSoundProfile,
    exportAppBackup
  } = useIntent();
  const { toggleTheme, isDark } = useTheme();

  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [journeyToSnooze, setJourneyToSnooze] = useState(null);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = useCallback((nextOrUpdater) => {
    const resolved = typeof nextOrUpdater === 'function' ? nextOrUpdater(isOpen) : nextOrUpdater;
    if (controlledOpen === undefined) {
      setInternalOpen(resolved);
    }
    if (typeof onOpenChange === 'function') {
      onOpenChange(resolved);
    }
  }, [controlledOpen, isOpen, onOpenChange]);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    const prevEl = previousFocusRef.current;
    if (prevEl && typeof prevEl.focus === 'function') {
      requestAnimationFrame(() => {
        try {
          prevEl.focus();
        } catch {
          // Ignore focus restoration errors if element unmounted
        }
      });
    }
  }, [setOpen]);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (isCommandPaletteShortcut(e)) {
        e.preventDefault();
        if (!isOpen) {
          previousFocusRef.current = document.activeElement;
          setQuery('');
          setActiveIndex(0);
          setOpen(true);
        } else {
          closePalette();
        }
      }
    };

    const handleCustomOpen = () => {
      if (!isOpen) {
        previousFocusRef.current = document.activeElement;
        setQuery('');
        setActiveIndex(0);
        setOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener('resumeflow:open-command-palette', handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener('resumeflow:open-command-palette', handleCustomOpen);
    };
  }, [isOpen, setOpen, closePalette]);

  useEffect(() => {
    if (!isOpen) return;
    const handleCaptureEscape = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        closePalette();
      }
    };
    window.addEventListener('keydown', handleCaptureEscape, true);
    return () => window.removeEventListener('keydown', handleCaptureEscape, true);
  }, [isOpen, closePalette]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  const quickActions = useMemo(() => [
    { id: 'act-new', label: 'New Journey', action: 'create', icon: 'add_circle' },
    { id: 'act-theme', label: `Toggle Theme (Switch to ${isDark ? 'Light' : 'Dark'})`, action: 'theme', icon: isDark ? 'light_mode' : 'dark_mode' },
    { id: 'act-export', label: 'Export Backup JSON', action: 'export', icon: 'download' },
    {
      id: 'act-sound',
      label: soundProfile === 'none' ? 'Unmute Alert Sound' : 'Mute Alert Sound',
      action: 'toggle-sound',
      icon: soundProfile === 'none' ? 'volume_up' : 'volume_off'
    }
  ], [isDark, soundProfile]);

  const searchResults = useMemo(() => {
    return searchCommandPalette(query, {
      journeys,
      navigationItems: NAVIGATION_ITEMS,
      quickActions
    });
  }, [query, journeys, quickActions]);

  const flatItems = useMemo(() => {
    const items = [];
    for (const j of searchResults.journeys) {
      items.push({ kind: 'journey', id: `j-${j.id}`, data: j });
    }
    for (const nav of searchResults.navigationItems) {
      items.push({ kind: 'nav', id: nav.id || nav.path, data: nav });
    }
    for (const act of searchResults.quickActions) {
      items.push({ kind: 'action', id: act.id || act.action, data: act });
    }
    return items;
  }, [searchResults]);

  const safeActiveIndex = flatItems.length === 0 ? 0 : Math.min(activeIndex, flatItems.length - 1);

  useEffect(() => {
    if (!isOpen || !listRef.current || flatItems.length === 0) return;
    const activeEl = listRef.current.querySelector(`[data-palette-idx="${safeActiveIndex}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [safeActiveIndex, isOpen, flatItems.length]);

  const executeItem = (item) => {
    if (!item) return;
    if (item.kind === 'journey') {
      resumeJourney(item.data.id);
      closePalette();
      return;
    }
    if (item.kind === 'nav') {
      navigate(item.data.path);
      closePalette();
      return;
    }
    if (item.kind === 'action') {
      const act = item.data.action;
      if (act === 'create') {
        closePalette();
        const navbarMounted = ['/dashboard', '/journeys', '/timeline', '/analytics', '/settings'].includes(location.pathname);
        if (!navbarMounted) {
          navigate('/journeys', { state: { openNewJourney: true } });
          requestAnimationFrame(() => {
            window.dispatchEvent(new CustomEvent('resumeflow:open-new-journey'));
          });
        } else {
          window.dispatchEvent(new CustomEvent('resumeflow:open-new-journey'));
        }
        return;
      }
      if (act === 'theme') {
        toggleTheme();
        closePalette();
        return;
      }
      if (act === 'export') {
        if (typeof exportAppBackup === 'function') {
          const backup = exportAppBackup();
          const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `resumeflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          window.dispatchEvent(new CustomEvent('resumeflow:toast', {
            detail: { msg: 'JSON backup exported successfully', type: 'success' }
          }));
        }
        closePalette();
        return;
      }
      if (act === 'toggle-sound') {
        const nextProfile = soundProfile === 'none' ? 'chime' : 'none';
        if (typeof setSoundProfile === 'function') {
          setSoundProfile(nextProfile);
        }
        window.dispatchEvent(new CustomEvent('resumeflow:toast', {
          detail: {
            msg: nextProfile === 'none' ? 'Alert sounds muted' : 'Alert sounds unmuted (Chime)',
            type: 'info'
          }
        }));
        closePalette();
      }
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      closePalette();
      return;
    }
    if (flatItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (Math.min(prev, flatItems.length - 1) + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (Math.min(prev, flatItems.length - 1) - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      const target = flatItems[safeActiveIndex];
      if (target?.kind === 'journey' && target.data?.status !== 'completed') {
        closePalette();
        setJourneyToSnooze(target.data);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(flatItems[safeActiveIndex]);
    }
  };

  const activeItem = flatItems[safeActiveIndex];
  const activeOptionId = activeItem ? `palette-opt-${activeItem.id}` : undefined;
  const navOffset = searchResults.journeys.length;
  const actionOffset = navOffset + searchResults.navigationItems.length;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-start justify-center pt-[14vh] bg-black/65 backdrop-blur-sm p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closePalette();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
                closePalette();
              }
            }}
            className="w-full max-w-xl rounded-2xl bg-[var(--bg-surface,#141414)] border border-[var(--border-color,rgba(255,255,255,0.12))] shadow-2xl overflow-hidden text-[var(--text-primary,#FFFFFF)]"
          >
            {/* Search Combobox Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-color,rgba(255,255,255,0.08))]">
              <span className="material-symbols-outlined text-[var(--primary,#2BEE34)] text-xl">search</span>
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-list"
                aria-activedescendant={activeOptionId}
                aria-label="Search journeys, routes, or commands"
                placeholder="Type a command or search journeys... (⌘K)"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                className="flex-1 bg-transparent text-sm text-[var(--text-primary,#FFFFFF)] placeholder-[var(--text-muted,rgba(255,255,255,0.60))] focus:outline-none"
              />
              <kbd className="px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 font-label-mono text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))]">
                ESC
              </kbd>
            </div>

            {/* Results Listbox */}
            <div
              ref={listRef}
              id="command-palette-list"
              role="listbox"
              aria-label="Command results"
              className="max-h-80 overflow-y-auto p-2 space-y-3"
            >
              {flatItems.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] font-mono">
                  No matching journeys, pages, or commands found.
                </div>
              ) : (
                <>
                  {searchResults.journeys.length > 0 && (
                    <div>
                      <div className="px-3 py-1 font-label-mono text-[9px] uppercase tracking-widest text-[var(--text-muted,rgba(255,255,255,0.60))]">
                        Journeys
                      </div>
                      <div className="space-y-1">
                        {searchResults.journeys.map((j, i) => {
                          const idx = i;
                          const isSelected = idx === safeActiveIndex;
                          const itemObj = flatItems[idx];
                          return (
                            <div key={j.id} className="flex items-center gap-1.5">
                              <div
                                id={`palette-opt-${itemObj.id}`}
                                data-palette-idx={idx}
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => executeItem(itemObj)}
                                className={`flex-1 min-w-0 flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[rgb(var(--primary-rgb)/0.15)] text-[var(--text-primary,#FFFFFF)] border border-[rgb(var(--primary-rgb)/0.3)]'
                                    : 'hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <span className="material-symbols-outlined text-base text-[var(--accent,#2BEE34)] shrink-0">
                                    play_circle
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold truncate">{j.title}</p>
                                    <p className="text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] truncate font-mono">
                                      {j.category || 'Research'} • {j.url || j.start_url}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {j.status !== 'completed' && (
                                    <span className="hidden sm:inline font-label-mono text-[9px] text-[var(--text-muted,rgba(255,255,255,0.60))]">
                                      ⇧↵ Snooze
                                    </span>
                                  )}
                                  <span className="px-2 py-1 rounded-md bg-[rgb(var(--primary-rgb)/0.2)] text-[10px] font-label-mono text-[var(--primary,#2BEE34)]">
                                    Resume
                                  </span>
                                </div>
                              </div>
                              {j.status !== 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    closePalette();
                                    setJourneyToSnooze(j);
                                  }}
                                  className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/15 text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--accent,#2BEE34)] cursor-pointer shrink-0 border border-[var(--border-color,rgba(255,255,255,0.08))] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                                  title="Snooze journey (Shift+Enter)"
                                  aria-label={`Snooze ${j.title}`}
                                >
                                  Snooze
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {searchResults.navigationItems.length > 0 && (
                    <div>
                      <div className="px-3 py-1 font-label-mono text-[9px] uppercase tracking-widest text-[var(--text-muted,rgba(255,255,255,0.60))]">
                        Navigation
                      </div>
                      <div className="space-y-1">
                        {searchResults.navigationItems.map((nav, i) => {
                          const idx = navOffset + i;
                          const isSelected = idx === safeActiveIndex;
                          const itemObj = flatItems[idx];
                          return (
                            <div
                              key={nav.path}
                              id={`palette-opt-${itemObj.id}`}
                              data-palette-idx={idx}
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => executeItem(itemObj)}
                              className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[rgb(var(--primary-rgb)/0.15)] text-[var(--text-primary,#FFFFFF)] border border-[rgb(var(--primary-rgb)/0.3)]'
                                  : 'hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-base text-[var(--primary,#2BEE34)]">
                                  {nav.icon}
                                </span>
                                <span className="text-xs font-medium">{nav.label}</span>
                              </div>
                              <span className="font-mono text-[10px] text-[var(--text-muted,rgba(255,255,255,0.60))]">
                                {nav.path}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {searchResults.quickActions.length > 0 && (
                    <div>
                      <div className="px-3 py-1 font-label-mono text-[9px] uppercase tracking-widest text-[var(--text-muted,rgba(255,255,255,0.60))]">
                        Quick Actions
                      </div>
                      <div className="space-y-1">
                        {searchResults.quickActions.map((act, i) => {
                          const idx = actionOffset + i;
                          const isSelected = idx === safeActiveIndex;
                          const itemObj = flatItems[idx];
                          return (
                            <div
                              key={act.action}
                              id={`palette-opt-${itemObj.id}`}
                              data-palette-idx={idx}
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => executeItem(itemObj)}
                              className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[rgb(var(--primary-rgb)/0.15)] text-[var(--text-primary,#FFFFFF)] border border-[rgb(var(--primary-rgb)/0.3)]'
                                  : 'hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-base text-[var(--accent,#2BEE34)]">
                                  {act.icon}
                                </span>
                                <span className="text-xs font-medium">{act.label}</span>
                              </div>
                              <span className="font-label-mono text-[9px] uppercase text-[var(--text-muted,rgba(255,255,255,0.60))]">
                                Action
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-[var(--border-color,rgba(255,255,255,0.08))] flex items-center justify-between text-[10px] font-label-mono text-[var(--text-muted,rgba(255,255,255,0.60))]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>⇧↵ Snooze</span>
                <span>ESC Close</span>
              </div>
              <span>{flatItems.length} result{flatItems.length === 1 ? '' : 's'}</span>
            </div>
          </div>
        </div>
      )}

      <SnoozeModal
        isOpen={!!journeyToSnooze}
        journey={journeyToSnooze}
        onSnooze={(id, target) => {
          snoozeJourney(id, target);
          setJourneyToSnooze(null);
        }}
        onClose={() => setJourneyToSnooze(null)}
      />
    </>
  );
}

export { CommandPalette };
