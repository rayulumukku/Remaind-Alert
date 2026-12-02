import { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { IntentContext } from './context/IntentContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import ToastContainer from './components/ToastContainer';
import CommandPalette from './components/CommandPalette';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Journeys from './pages/Journeys';
import Timeline from './pages/Timeline';
import Analytics from './pages/Analytics';
import Auth from './pages/Auth';
import Settings from './pages/Settings';
import { getLocalData, saveLocalData, MOCK_CATEGORIES, INITIAL_JOURNEYS, INITIAL_SESSIONS, INITIAL_NOTIFICATIONS, INITIAL_ACTIVE_SESSIONS } from './MockData';
import {
  normalizeJourney,
  normalizeJourneys,
  snoozeJourneyLocal,
  mergeTelemetryWithLocalState,
  handleSupabaseResponse,
  getFallbackCategoryIcon
} from './utils/normalizer';
import { SOUND_PROFILES, playAlertSound, playCelebrationSound } from './utils/soundEngine';
import { calculateNextRecurrence } from './utils/scheduler';
import { exportBackup, importBackup } from './utils/backupService';

// Helper to generate unique ID outside of render cycle
function generateUniqueId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function calculateSnoozeTime(minutes = 60) {
  const fallbackIso = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const safeAddMs = (ms) => {
    if (!Number.isFinite(ms)) return fallbackIso();
    const d = new Date(Date.now() + ms);
    return Number.isFinite(d.getTime()) ? d.toISOString() : fallbackIso();
  };

  if (minutes instanceof Date) {
    return Number.isFinite(minutes.getTime()) ? minutes.toISOString() : fallbackIso();
  }
  if (typeof minutes === 'number') {
    return Number.isFinite(minutes) ? safeAddMs(Math.max(0, minutes) * 60 * 1000) : fallbackIso();
  }
  if (typeof minutes === 'string') {
    const trimmed = minutes.trim();
    const lower = trimmed.toLowerCase();
    if (lower === 'tomorrow') {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      return Number.isFinite(d.getTime()) ? d.toISOString() : fallbackIso();
    }
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const parsedDate = new Date(trimmed);
      return Number.isFinite(parsedDate.getTime()) ? parsedDate.toISOString() : fallbackIso();
    }
    if (lower.endsWith('h')) {
      const hrs = parseFloat(lower);
      const val = Number.isFinite(hrs) ? Math.max(0, hrs) : 1;
      return safeAddMs(val * 60 * 60 * 1000);
    }
    if (lower.endsWith('m')) {
      const mins = parseFloat(lower);
      const val = Number.isFinite(mins) ? Math.max(0, mins) : 5;
      return safeAddMs(val * 60 * 1000);
    }
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const parsed = parseFloat(trimmed);
      const val = Number.isFinite(parsed) ? Math.max(0, parsed) : 60;
      return safeAddMs(val * 60 * 1000);
    }
    return fallbackIso();
  }
  return fallbackIso();
}

function computeDurationSeconds(scheduledTime) {
  const computedDelta = Math.round((new Date(scheduledTime).getTime() - Date.now()) / 1000);
  return Number.isFinite(computedDelta) && computedDelta > 0 ? computedDelta : 3600;
}

function formatSnoozeLabel(presetOrIso, scheduledTime) {
  if (presetOrIso === 'tomorrow') {
    return 'until tomorrow at 9:00 AM';
  }
  if (typeof presetOrIso === 'string') {
    const trimmed = presetOrIso.trim().toLowerCase();
    if (/^\d+m$/.test(trimmed)) {
      const mins = parseInt(trimmed, 10);
      return `for ${mins} minute${mins === 1 ? '' : 's'}`;
    }
    if (/^\d+h$/.test(trimmed)) {
      const hrs = parseInt(trimmed, 10);
      return `for ${hrs} hour${hrs === 1 ? '' : 's'}`;
    }
    const parsedDate = new Date(scheduledTime);
    if (!isNaN(parsedDate.getTime())) {
      return `until ${parsedDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
    }
  }
  if (typeof presetOrIso === 'number' && Number.isFinite(presetOrIso)) {
    return presetOrIso >= 60
      ? `for ${Math.round(presetOrIso / 60)} hour(s)`
      : `for ${presetOrIso} minutes`;
  }
  return 'for 1 hour(s)';
}

function AppContent() {
  const { theme, setTheme } = useTheme();
  const [journeys, setJourneys] = useState(() => normalizeJourneys(getLocalData('journeys', INITIAL_JOURNEYS)));
  const [sessions, setSessions] = useState(() => getLocalData('sessions', INITIAL_SESSIONS));
  const [activeSessions, setActiveSessions] = useState(() => getLocalData('activeSessions', INITIAL_ACTIVE_SESSIONS));
  const [notifications, setNotifications] = useState(() => getLocalData('notifications', INITIAL_NOTIFICATIONS));
  const [user, setUser] = useState({ email: 'architect@stillpoint.app' }); // Simulated logged-in user
  const [supabaseConnected, setSupabaseConnected] = useState(() => {
    const url = localStorage.getItem('supabase_url') || import.meta.env.VITE_SUPABASE_URL || '';
    const key = localStorage.getItem('supabase_key') || import.meta.env.VITE_SUPABASE_KEY || '';
    return Boolean(url && key);
  });
  const [soundProfile, setSoundProfileState] = useState(() => {
    if (typeof localStorage === 'undefined') return 'chime';
    const stored = localStorage.getItem('resumeflow_sound_profile') || 'chime';
    return SOUND_PROFILES.includes(stored) ? stored : 'chime';
  });
  const [soundVolume, setSoundVolumeState] = useState(() => {
    if (typeof localStorage === 'undefined') return 0.8;
    const raw = parseFloat(localStorage.getItem('resumeflow_sound_volume') ?? '0.8');
    if (!Number.isFinite(raw)) return 0.8;
    return Math.max(0, Math.min(1, raw > 1 ? raw / 100 : raw));
  });
  const completingIdsRef = useRef(new Set());
  const journeysRef = useRef(journeys);
  useEffect(() => {
    journeysRef.current = journeys;
  }, [journeys]);

  const setSoundProfile = useCallback((profile) => {
    const next = typeof profile === 'string' && SOUND_PROFILES.includes(profile) ? profile : 'chime';
    setSoundProfileState(next);
    try {
      localStorage.setItem('resumeflow_sound_profile', next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setSoundVolume = useCallback((vol) => {
    const num = typeof vol === 'number' && Number.isFinite(vol) ? vol : 0.8;
    const clamped = Math.max(0, Math.min(1, num > 1 ? num / 100 : num));
    setSoundVolumeState(clamped);
    try {
      localStorage.setItem('resumeflow_sound_volume', String(clamped));
    } catch {
      // ignore storage errors
    }
  }, []);

  const getSupabaseCredentials = useCallback(() => {
    const url = localStorage.getItem('supabase_url') || import.meta.env.VITE_SUPABASE_URL || '';
    const key = localStorage.getItem('supabase_key') || import.meta.env.VITE_SUPABASE_KEY || '';
    return { url, key };
  }, []);

  const getExtensionId = useCallback(() => {
    return localStorage.getItem('extension_id') || import.meta.env.VITE_EXTENSION_ID || 'lghdfjdhckejdksjldkfjsldfkjsldfk';
  }, []);

  // Fetch real-time data from Supabase
  const fetchSupabaseData = useCallback(async (url, key) => {
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      };

      // 1. Fetch journeys with joined category names
      const journeysRes = await fetch(`${url}/rest/v1/journeys?select=*,categories(name)&order=last_active_at.desc`, { headers });
      if (journeysRes.ok) {
        const json = await journeysRes.json();
        const data = handleSupabaseResponse(json);
        const mapped = data.map(item => normalizeJourney({
          ...item,
          category: item.categories ? item.categories.name : (item.category || 'Research'),
          progressPct: item.progress_pct ?? item.progressPct ?? 0,
          progress_pct: item.progress_pct ?? item.progressPct ?? 0
        }));
        setJourneys(mapped);
      }

      // 2. Fetch sessions
      const sessionsRes = await fetch(`${url}/rest/v1/sessions?select=*,journeys(title,category_id,categories(name))&order=created_at.desc`, { headers });
      if (sessionsRes.ok) {
        const json = await sessionsRes.json();
        const data = handleSupabaseResponse(json);
        const mapped = data.map(item => ({
          ...item,
          category: item.journeys?.categories?.name || item.category || 'Research'
        }));
        setSessions(mapped);
      }

      // 3. Fetch notifications
      const notificationsRes = await fetch(`${url}/rest/v1/notifications?select=*&order=sent_at.desc`, { headers });
      if (notificationsRes.ok) {
        const json = await notificationsRes.json();
        const data = handleSupabaseResponse(json);
        setNotifications(data);
      }
    } catch (err) {
      console.error("Failed to fetch Supabase telemetry:", err);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    let isMounted = true;

    async function loadTelemetry() {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      if (sbUrl && sbKey && isMounted) {
        await fetchSupabaseData(sbUrl, sbKey);
        
        // Auto-save env variables to localStorage for settings forms & extension synchronization
        if (!localStorage.getItem('supabase_url') && import.meta.env.VITE_SUPABASE_URL) {
          localStorage.setItem('supabase_url', import.meta.env.VITE_SUPABASE_URL);
        }
        if (!localStorage.getItem('supabase_key') && import.meta.env.VITE_SUPABASE_KEY) {
          localStorage.setItem('supabase_key', import.meta.env.VITE_SUPABASE_KEY);
        }
        if (!localStorage.getItem('extension_id') && import.meta.env.VITE_EXTENSION_ID) {
          localStorage.setItem('extension_id', import.meta.env.VITE_EXTENSION_ID);
        }
      }
    }

    loadTelemetry();


    // Try to sync active extension state
    const extId = getExtensionId();
    if (typeof window !== 'undefined' && window.chrome && window.chrome.runtime && window.chrome.runtime.sendMessage) {
      try {
        window.chrome.runtime.sendMessage(extId, { action: 'getAllData' }, (response) => {
          if (!window.chrome.runtime.lastError && response) {
            if (response.savedJourneys && Array.isArray(response.savedJourneys) && response.savedJourneys.length > 0) {
              setJourneys(prev => {
                const merged = mergeTelemetryWithLocalState(prev, response.savedJourneys);
                saveLocalData('journeys', merged);
                try {
                  localStorage.setItem('resumeflow_journeys', JSON.stringify(merged));
                } catch (err) {
                  void err;
                }
                return merged;
              });
            }
            if (response.activeSessions && Array.isArray(response.activeSessions)) {
              setActiveSessions(response.activeSessions);
            }
          }
        });
      } catch {
        // Fallback silently if extension not installed
      }
    }

    // Listen to background broadcast events (forwarded by content script)
    const handleBroadcastUpdate = (event) => {
      if (event.detail) {
        const { savedJourneys: extJourneys, activeSessions: extActiveSessions } = event.detail;
        if (extJourneys && Array.isArray(extJourneys) && extJourneys.length > 0) {
          setJourneys(prev => {
            const merged = mergeTelemetryWithLocalState(prev, extJourneys);
            saveLocalData('journeys', merged);
            try {
              localStorage.setItem('resumeflow_journeys', JSON.stringify(merged));
            } catch (err) {
              void err;
            }
            return merged;
          });
        }
        if (extActiveSessions && Array.isArray(extActiveSessions)) {
          setActiveSessions(extActiveSessions);
        }
      }
    };

    window.addEventListener('RESUMEFLOW_DASHBOARD_UPDATE', handleBroadcastUpdate);
    return () => {
      window.removeEventListener('RESUMEFLOW_DASHBOARD_UPDATE', handleBroadcastUpdate);
    };
  }, [fetchSupabaseData, getExtensionId, getSupabaseCredentials]);

  // Sync state changes with Chrome extension storage
  const syncWithExtension = (updatedJourneys) => {
    const extId = getExtensionId();
    if (extId && typeof window !== 'undefined' && window.chrome && window.chrome.runtime && window.chrome.runtime.sendMessage) {
      try {
        window.chrome.runtime.sendMessage(extId, {
          action: 'updateJourneys',
          journeys: updatedJourneys.map(j => ({
            id: j.id,
            title: j.title,
            url: j.start_url || j.url,
            category: j.category,
            status: j.status,
            priority: j.priority || 'medium',
            recurrence: j.recurrence || 'none',
            scheduledFor: j.scheduled_for || j.scheduledFor || null,
            progressPct: j.progress_pct ?? j.progressPct ?? 0,
            createdAt: j.created_at,
            lastActiveAt: j.last_active_at,
            tags: j.tags || []
          }))
        }, () => {
          if (window.chrome.runtime.lastError) {
            // Suppress last error
          }
        });
      } catch {
        // Suppress extension communication failure
      }
    }
  };

  // User Actions
  const resumeJourney = async (journeyId, shouldOpenUrl = true) => {
    const target = journeys.find(j => j.id === journeyId);
    if (target && shouldOpenUrl) {
      const launchUrl = target.start_url || target.url;
      if (launchUrl) {
        window.open(launchUrl, '_blank', 'noopener,noreferrer');
      }
    }

    if (supabaseConnected) {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      try {
        await fetch(`${sbUrl}/rest/v1/journeys?id=eq.${journeyId}`, {
          method: 'PATCH',
          headers: {
            'apikey': sbKey,
            'Authorization': `Bearer ${sbKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'resumed',
            last_active_at: new Date().toISOString()
          })
        });
        fetchSupabaseData(sbUrl, sbKey);
      } catch (err) {
        console.error("Failed to update journey on Supabase:", err);
      }
    } else {
      setJourneys(prev => {
        const updated = prev.map(j => 
          j.id === journeyId ? { ...j, status: 'resumed', last_active_at: new Date().toISOString() } : j
        );
        saveLocalData('journeys', updated);
        syncWithExtension(updated);
        return updated;
      });
    }
    addNotification(`Resumed journey: "${target?.title || 'Selected Journey'}"`);
  };

  const snoozeJourney = async (journeyId, snoozeMinutes = 60) => {
    const target = journeys.find(j => j && j.id === journeyId);
    const scheduledTime = calculateSnoozeTime(snoozeMinutes);

    if (supabaseConnected) {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      const durationSeconds = computeDurationSeconds(scheduledTime);
      try {
        await fetch(`${sbUrl}/rest/v1/reminders`, {
          method: 'POST',
          headers: {
            'apikey': sbKey,
            'Authorization': `Bearer ${sbKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            journey_id: journeyId,
            trigger_type: 'inactivity',
            duration_threshold_seconds: durationSeconds,
            scheduled_for: scheduledTime
          })
        });
        fetchSupabaseData(sbUrl, sbKey);
      } catch (err) {
        console.error("Failed to add snooze reminder on Supabase:", err);
      }
    } else {
      setJourneys(prev => {
        const updated = snoozeJourneyLocal(prev, journeyId, scheduledTime).map(j =>
          j && j.id === journeyId ? { ...j, snoozed: true } : j
        );
        saveLocalData('journeys', updated);
        try {
          localStorage.setItem('resumeflow_journeys', JSON.stringify(updated));
        } catch (err) {
          void err;
        }
        syncWithExtension(updated);
        return updated;
      });
    }
    const label = formatSnoozeLabel(snoozeMinutes, scheduledTime);
    addNotification(`Snoozed reminder ${label}: "${target?.title || 'Selected Journey'}"`);
  };

  const deleteJourney = async (journeyId) => {
    const target = journeys.find(j => j.id === journeyId);
    if (supabaseConnected) {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      try {
        await fetch(`${sbUrl}/rest/v1/journeys?id=eq.${journeyId}`, {
          method: 'DELETE',
          headers: {
            'apikey': sbKey,
            'Authorization': `Bearer ${sbKey}`
          }
        });
        fetchSupabaseData(sbUrl, sbKey);
      } catch (err) {
        console.error("Failed to delete journey on Supabase:", err);
      }
    } else {
      setJourneys(prev => {
        const updated = prev.filter(j => j.id !== journeyId);
        saveLocalData('journeys', updated);
        syncWithExtension(updated);
        return updated;
      });
    }
    addNotification(`Deleted journey: "${target?.title || 'Selected Journey'}"`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('resumeflow:toast', {
        detail: {
          msg: `Journey "${target?.title || 'item'}" deleted`,
          type: 'info',
          actionLabel: 'Undo',
          onAction: () => {
            if (target) {
              setJourneys(prev => {
                const restored = prev.some(j => j.id === target.id) ? prev : [target, ...prev];
                if (!supabaseConnected) {
                  saveLocalData('journeys', restored);
                  syncWithExtension(restored);
                }
                return restored;
              });
            }
          }
        }
      }));
    }
  };

  const updateJourney = async (journeyId, patch = {}) => {
    if (!journeyId || !patch || typeof patch !== 'object') return;
    const now = new Date().toISOString();

    if (supabaseConnected) {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      const dbPatch = {};
      if (patch.title !== undefined) dbPatch.title = patch.title;
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.progress_pct !== undefined) dbPatch.progress_pct = patch.progress_pct;
      if (Object.keys(dbPatch).length > 0) {
        dbPatch.last_active_at = now;
        try {
          await fetch(`${sbUrl}/rest/v1/journeys?id=eq.${journeyId}`, {
            method: 'PATCH',
            headers: {
              'apikey': sbKey,
              'Authorization': `Bearer ${sbKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(dbPatch)
          });
        } catch (err) {
          console.error("Failed to update journey on Supabase:", err);
        }
      }
    }

    setJourneys(prev => {
      const updated = prev.map(j =>
        j && j.id === journeyId
          ? normalizeJourney({ ...j, ...patch, last_active_at: now, lastActiveAt: now })
          : j
      );
      saveLocalData('journeys', updated);
      syncWithExtension(updated);
      return updated;
    });
  };

  const completeJourney = async (journeyId) => {
    if (!journeyId || completingIdsRef.current.has(journeyId)) return;
    const currentJourneys = journeysRef.current || journeys;
    const target = currentJourneys.find(j => j && j.id === journeyId) || journeys.find(j => j && j.id === journeyId);
    if (!target || target.status === 'completed') return;

    completingIdsRef.current.add(journeyId);
    try {
      const now = new Date().toISOString();
      const nextOccurrence = target.recurrence && target.recurrence !== 'none'
        ? calculateNextRecurrence(target.recurrence, target.scheduled_for || target.scheduledFor || new Date())
        : null;
      let nextScheduledInCloud = false;

      if (supabaseConnected) {
        const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
        const headers = {
          'apikey': sbKey,
          'Authorization': `Bearer ${sbKey}`,
          'Content-Type': 'application/json'
        };
        try {
          await fetch(`${sbUrl}/rest/v1/journeys?id=eq.${journeyId}`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({
              status: 'completed',
              progress_pct: 100,
              last_active_at: now
            })
          });

          if (nextOccurrence) {
            const insertRes = await fetch(`${sbUrl}/rest/v1/journeys`, {
              method: 'POST',
              headers: {
                ...headers,
                'Prefer': 'return=representation'
              },
              body: JSON.stringify({
                title: target.title,
                start_url: target.start_url || target.url,
                status: 'interrupted',
                progress_pct: 0,
                thumbnail_url: target.thumbnail_url || getFallbackCategoryIcon(target.category),
                category_id: target.category_id || null,
                tags: target.tags || []
              })
            });
            if (insertRes.ok) {
              const insertedJson = await insertRes.json();
              const inserted = handleSupabaseResponse(insertedJson);
              if (inserted.length > 0) {
                const remRes = await fetch(`${sbUrl}/rest/v1/reminders`, {
                  method: 'POST',
                  headers,
                  body: JSON.stringify({
                    journey_id: inserted[0].id,
                    trigger_type: 'inactivity',
                    duration_threshold_seconds: computeDurationSeconds(nextOccurrence),
                    scheduled_for: nextOccurrence
                  })
                });
                if (remRes.ok) {
                  nextScheduledInCloud = true;
                }
              }
            }
          }

          await fetchSupabaseData(sbUrl, sbKey);
        } catch (err) {
          console.error("Failed to mark journey completed on Supabase:", err);
        }
      } else {
        // Synchronously reflect completion in journeysRef so rapid same-tick double-clicks are rejected
        journeysRef.current = currentJourneys.map(j =>
          j && j.id === journeyId ? { ...j, status: 'completed', progress_pct: 100, progressPct: 100, last_active_at: now, lastActiveAt: now } : j
        );
        setJourneys(prev => {
          const currentTarget = prev.find(j => j && j.id === journeyId);
          if (!currentTarget || currentTarget.status === 'completed') {
            return prev;
          }
          let updated = prev.map(j =>
            j && j.id === journeyId ? { ...j, status: 'completed', progress_pct: 100, progressPct: 100, last_active_at: now, lastActiveAt: now } : j
          );
          if (nextOccurrence) {
            const nextJourney = normalizeJourney({
              ...currentTarget,
              id: generateUniqueId('j'),
              status: 'interrupted',
              progress_pct: 0,
              progressPct: 0,
              scheduled_for: nextOccurrence,
              scheduledFor: nextOccurrence,
              snoozed: false,
              created_at: now,
              last_active_at: now
            });
            updated = [nextJourney, ...updated];
          }
          journeysRef.current = updated;
          saveLocalData('journeys', updated);
          syncWithExtension(updated);
          return updated;
        });
      }

      if (soundProfile !== 'none' && soundVolume > 0) {
        playCelebrationSound(soundVolume);
      }

      const nextScheduled = Boolean(nextOccurrence && (!supabaseConnected || nextScheduledInCloud));
      if (nextScheduled) {
        const nextStr = new Date(nextOccurrence).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        addNotification(`Completed "${target.title || 'Selected Journey'}"! Next ${target.recurrence} occurrence scheduled for ${nextStr}.`, { silent: true });
      } else {
        addNotification(`Completed journey: "${target.title || 'Selected Journey'}"!`, { silent: true });
      }
    } finally {
      setTimeout(() => {
        completingIdsRef.current.delete(journeyId);
      }, 300);
    }
  };

  const addNewJourney = async (title, url, category, tags = [], options = {}) => {
    const priority = options?.priority || 'medium';
    const recurrence = options?.recurrence || 'none';
    const scheduledFor = options?.scheduled_for || options?.scheduledFor || null;

    if (supabaseConnected) {
      const { url: sbUrl, key: sbKey } = getSupabaseCredentials();
      const headers = {
        'apikey': sbKey,
        'Authorization': `Bearer ${sbKey}`,
        'Content-Type': 'application/json'
      };
      
      try {
        const catRes = await fetch(`${sbUrl}/rest/v1/categories?select=id,name`, { headers });
        const catJson = await catRes.json();
        const categories = handleSupabaseResponse(catJson);
        const matched = categories.find(c => c && c.name && c.name.toLowerCase() === category.toLowerCase());
        const categoryId = matched ? matched.id : null;

        const res = await fetch(`${sbUrl}/rest/v1/journeys`, {
          method: 'POST',
          headers: {
            ...headers,
            'Prefer': 'return=representation'
          },
          body: JSON.stringify({
            title,
            start_url: url,
            status: 'active',
            progress_pct: 0,
            thumbnail_url: getFallbackCategoryIcon(category),
            category_id: categoryId,
            tags
          })
        });

        if (res.ok) {
          const insertedJson = await res.json();
          const inserted = handleSupabaseResponse(insertedJson);
          if (inserted.length > 0) {
            const newJ = inserted[0];

            await fetch(`${sbUrl}/rest/v1/sessions`, {
              method: 'POST',
              headers,
              body: JSON.stringify({
                journey_id: newJ.id,
                tab_url: url,
                tab_title: title,
                duration_seconds: 0,
                metadata: { scroll_position: 0, interaction_count: 0 }
              })
            });

            fetchSupabaseData(sbUrl, sbKey);
            addNotification(`Started journey: "${title}"`);
            return newJ;
          }
        }
      } catch (err) {
        console.error("Failed to add new journey to Supabase:", err);
      }
    } else {
      const newJ = normalizeJourney({
        id: generateUniqueId('j'),
        title,
        start_url: url,
        url: url,
        category,
        status: 'active',
        priority,
        recurrence,
        scheduled_for: scheduledFor,
        progress_pct: 0,
        progressPct: 0,
        thumbnail_url: getFallbackCategoryIcon(category),
        created_at: new Date().toISOString(),
        last_active_at: new Date().toISOString(),
        tags
      });
      setJourneys(prev => {
        const updated = [newJ, ...prev];
        saveLocalData('journeys', updated);
        try {
          localStorage.setItem('resumeflow_journeys', JSON.stringify(updated));
        } catch (err) {
          void err;
        }
        syncWithExtension(updated);
        return updated;
      });
      
      const newS = {
        id: generateUniqueId('s'),
        journey_id: newJ.id,
        tab_url: url,
        tab_title: title,
        duration_seconds: 0,
        metadata: { scroll_position: 0, interaction_count: 0 },
        created_at: new Date().toISOString()
      };
      setSessions(prev => {
        const updated = [newS, ...prev];
        saveLocalData('sessions', updated);
        return updated;
      });
      addNotification(`Started journey: "${title}"`);
      return newJ;
    }
  };

  const triggerDesktopNotification = (title, body, options = {}) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const isBrowserNotifEnabled = localStorage.getItem('resumeflow_notif_browser') !== 'false';
    if (!isBrowserNotifEnabled) return;

    if (Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body,
          icon: '/assets/logo.png',
          badge: '/assets/logo.png',
          ...options
        });
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch (err) {
        console.warn('Native notification display failed:', err);
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        return perm;
      } catch {
        return Notification.permission;
      }
    }
    return 'denied';
  };

  const addNotification = (message, opts = {}) => {
    const newN = {
      id: generateUniqueId('n'),
      message,
      type: 'browser',
      sent_at: new Date().toISOString(),
      read_at: null
    };
    setNotifications(prev => {
      const updated = [newN, ...prev];
      if (!supabaseConnected) {
        saveLocalData('notifications', updated);
      }
      return updated;
    });
    if (!opts?.silent && soundProfile !== 'none' && soundVolume > 0) {
      playAlertSound(soundProfile, soundVolume);
    }
    triggerDesktopNotification('StillPoint Alert', message, opts);
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read_at: new Date().toISOString() }));
      if (!supabaseConnected) {
        saveLocalData('notifications', updated);
      }
      return updated;
    });
  };

  const exportAppBackup = useCallback(() => {
    return exportBackup({
      journeys,
      categories: MOCK_CATEGORIES,
      preferences: {
        theme,
        soundProfile,
        soundVolume,
        inactivityLimit: localStorage.getItem('resumeflow_inactivity_limit') || '7200',
        excludedDomains: localStorage.getItem('resumeflow_excluded_domains') || 'chrome://, edge://, localhost:3000',
        notifBrowser: localStorage.getItem('resumeflow_notif_browser') !== 'false',
        notifMobile: localStorage.getItem('resumeflow_notif_mobile') !== 'false',
        notifEmail: localStorage.getItem('resumeflow_notif_email') === 'true'
      },
      activeSessions
    });
  }, [journeys, theme, soundProfile, soundVolume, activeSessions]);

  const importAppBackup = useCallback((payload, strategy = 'merge') => {
    const currentState = {
      journeys,
      categories: MOCK_CATEGORIES,
      preferences: {
        theme,
        soundProfile,
        soundVolume
      },
      activeSessions
    };
    const reconciled = importBackup(payload, currentState, strategy);
    const normalizedRestored = normalizeJourneys(reconciled.journeys);

    setJourneys(normalizedRestored);
    saveLocalData('journeys', normalizedRestored);
    syncWithExtension(normalizedRestored);

    if (Array.isArray(reconciled.activeSessions)) {
      setActiveSessions(reconciled.activeSessions);
      saveLocalData('activeSessions', reconciled.activeSessions);
    }

    const prefs = reconciled.preferences || {};
    if (prefs.theme === 'dark' || prefs.theme === 'light' || prefs.theme === 'system') {
      setTheme(prefs.theme);
    }
    if (typeof prefs.soundProfile === 'string' && SOUND_PROFILES.includes(prefs.soundProfile)) {
      setSoundProfile(prefs.soundProfile);
    }
    if (typeof prefs.soundVolume === 'number' && Number.isFinite(prefs.soundVolume)) {
      setSoundVolume(prefs.soundVolume);
    }
    try {
      if (prefs.inactivityLimit !== undefined) {
        localStorage.setItem('resumeflow_inactivity_limit', String(prefs.inactivityLimit));
      }
      if (prefs.excludedDomains !== undefined) {
        localStorage.setItem('resumeflow_excluded_domains', String(prefs.excludedDomains));
      }
      if (prefs.notifBrowser !== undefined) {
        localStorage.setItem('resumeflow_notif_browser', String(prefs.notifBrowser));
      }
      if (prefs.notifMobile !== undefined) {
        localStorage.setItem('resumeflow_notif_mobile', String(prefs.notifMobile));
      }
      if (prefs.notifEmail !== undefined) {
        localStorage.setItem('resumeflow_notif_email', String(prefs.notifEmail));
      }
    } catch {
      // ignore storage errors
    }

    return reconciled;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journeys, theme, soundProfile, soundVolume, activeSessions, setTheme, setSoundProfile, setSoundVolume]);

  const configureSupabase = (url, key) => {
    if (url && key) {
      localStorage.setItem('supabase_url', url);
      localStorage.setItem('supabase_key', key);
      setSupabaseConnected(true);
      fetchSupabaseData(url, key);
      addNotification("Connected to live Supabase server!");
    } else {
      localStorage.removeItem('supabase_url');
      localStorage.removeItem('supabase_key');
      setSupabaseConnected(false);
      // Reload fallback data from local storage or defaults
      const localJourneys = normalizeJourneys(getLocalData('journeys', INITIAL_JOURNEYS));
      const localSessions = getLocalData('sessions', INITIAL_SESSIONS);
      const localNotifications = getLocalData('notifications', INITIAL_NOTIFICATIONS);
      const localActiveSessions = getLocalData('activeSessions', INITIAL_ACTIVE_SESSIONS);
      setJourneys(localJourneys);
      setSessions(localSessions);
      setNotifications(localNotifications);
      setActiveSessions(localActiveSessions);
      addNotification("Disconnected Supabase. Running in offline Mock Mode.");
    }
  };

  return (
    <IntentContext.Provider value={{
      journeys,
      sessions,
      activeSessions,
      setActiveSessions,
      notifications,
      categories: MOCK_CATEGORIES,
      user,
      setUser,
      supabaseConnected,
      soundProfile,
      setSoundProfile,
      soundVolume,
      setSoundVolume,
      resumeJourney,
      snoozeJourney,
      deleteJourney,
      completeJourney,
      addNewJourney,
      updateJourney,
      addNotification,
      markAllNotificationsRead,
      configureSupabase,
      fetchSupabaseData,
      requestNotificationPermission,
      triggerDesktopNotification,
      exportAppBackup,
      importAppBackup
    }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/settings" element={<Navbar><Settings /></Navbar>} />
          
          {/* Dashboard and related layout nested inside Navbar */}
          <Route path="/dashboard" element={<Navbar><Dashboard /></Navbar>} />
          <Route path="/journeys" element={<Navbar><Journeys /></Navbar>} />
          <Route path="/timeline" element={<Navbar><Timeline /></Navbar>} />
          <Route path="/analytics" element={<Navbar><Analytics /></Navbar>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <CommandPalette />
      </BrowserRouter>
      <ToastContainer />
    </IntentContext.Provider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
