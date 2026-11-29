/**
 * ResumeFlow Data Normalizer
 * Provides bidirectional state normalization between camelCase (UI/runtime)
 * and snake_case (Supabase REST API / database schema) payloads.
 */

/**
 * Safely parses a date input into an ISO string.
 * Falls back to current ISO string if input is invalid or missing.
 */
function parseSafeDate(d, fallbackNow = new Date().toISOString()) {
  if (!d) return fallbackNow;
  const parsed = new Date(d);
  return isNaN(parsed.getTime()) ? fallbackNow : parsed.toISOString();
}

/**
 * Normalizes a single journey record.
 * Handles property aliases, enforces safe defaults, and prevents date parsing errors.
 */
export function normalizeJourney(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const now = new Date().toISOString();
  const url = raw.url || raw.start_url || raw.startUrl || '';

  // Extract and clamp progress percentage (0..100)
  let progress = raw.progress_pct !== undefined ? raw.progress_pct : raw.progressPct;
  if (typeof progress === 'string') progress = parseFloat(progress);
  if (typeof progress !== 'number' || isNaN(progress)) progress = 0;
  progress = Math.max(0, Math.min(100, Math.round(progress)));

  // Validate scheduled_for date if provided
  const rawScheduled = raw.scheduled_for !== undefined ? raw.scheduled_for : raw.scheduledFor;
  let validScheduledFor = null;
  if (rawScheduled) {
    const parsed = new Date(rawScheduled);
    validScheduledFor = isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  const createdAt = parseSafeDate(raw.created_at || raw.createdAt, now);
  const lastActiveAt = parseSafeDate(raw.last_active_at || raw.lastActiveAt, now);

  const validStatuses = ['active', 'interrupted', 'resumed', 'completed'];
  const validPriorities = ['urgent', 'high', 'medium', 'low'];
  const validRecurrences = ['none', 'daily', 'weekdays', 'weekends', 'weekly', 'custom_hours'];

  return {
    ...raw,
    id: String(raw.id || 'j-' + Math.random().toString(36).slice(2, 10)),
    title: String(raw.title || 'Untitled Journey'),
    url: String(url),
    start_url: String(url),
    category: String(raw.category || raw.category_id || 'Research'),
    status: validStatuses.includes(raw.status) ? raw.status : 'interrupted',
    priority: validPriorities.includes(raw.priority) ? raw.priority : 'medium',
    recurrence: validRecurrences.includes(raw.recurrence) ? raw.recurrence : 'none',
    progress_pct: progress,
    progressPct: progress,
    created_at: createdAt,
    createdAt: createdAt,
    last_active_at: lastActiveAt,
    lastActiveAt: lastActiveAt,
    scheduled_for: validScheduledFor,
    scheduledFor: validScheduledFor,
    tags: Array.isArray(raw.tags) ? [...raw.tags] : [],
    thumbnail_url: raw.thumbnail_url || raw.thumbnailUrl || raw.favIconUrl || ''
  };
}

/**
 * Denormalizes a journey record into database-ready format.
 */
export function denormalizeJourney(j) {
  if (!j || typeof j !== 'object') return null;
  return {
    ...j,
    progressPct: j.progress_pct ?? j.progressPct ?? 0,
    createdAt: j.created_at || j.createdAt,
    lastActiveAt: j.last_active_at || j.lastActiveAt,
    scheduledFor: j.scheduled_for !== undefined ? j.scheduled_for : j.scheduledFor,
    start_url: j.url || j.start_url
  };
}

/**
 * Normalizes an array of journey objects.
 */
export function normalizeJourneys(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeJourney).filter(Boolean);
}

/**
 * Denormalizes an array of journey objects.
 */
export function denormalizeJourneys(list) {
  if (!Array.isArray(list)) return [];
  return list.map(denormalizeJourney).filter(Boolean);
}

/**
 * Normalizes a single browsing session record.
 */
export function normalizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const now = new Date().toISOString();
  let duration = raw.duration_seconds !== undefined ? raw.duration_seconds : raw.durationSeconds;
  if (typeof duration === 'string') duration = parseFloat(duration);
  if (typeof duration !== 'number' || isNaN(duration)) duration = 0;
  duration = Math.max(0, Math.round(duration));

  const createdAt = parseSafeDate(raw.created_at || raw.createdAt || raw.started_at || raw.startedAt, now);
  const scroll = raw.metadata?.scroll_position ?? raw.metadata?.scrollPosition ?? raw.scrollPosition ?? 0;
  const interactions = raw.metadata?.interaction_count ?? raw.metadata?.interactionCount ?? raw.interactions ?? 0;

  return {
    ...raw,
    id: String(raw.id || 's-' + Math.random().toString(36).slice(2, 10)),
    journey_id: String(raw.journey_id || raw.journeyId || ''),
    journeyId: String(raw.journey_id || raw.journeyId || ''),
    tab_url: String(raw.tab_url || raw.tabUrl || raw.url || ''),
    tabUrl: String(raw.tab_url || raw.tabUrl || raw.url || ''),
    tab_title: String(raw.tab_title || raw.tabTitle || raw.title || 'Active Tab'),
    tabTitle: String(raw.tab_title || raw.tabTitle || raw.title || 'Active Tab'),
    duration_seconds: duration,
    durationSeconds: duration,
    created_at: createdAt,
    createdAt: createdAt,
    metadata: {
      ...(raw.metadata || {}),
      scroll_position: scroll,
      scrollPosition: scroll,
      interaction_count: interactions,
      interactionCount: interactions
    }
  };
}

/**
 * Denormalizes a browsing session record.
 */
export function denormalizeSession(s) {
  if (!s || typeof s !== 'object') return null;
  return {
    ...s,
    journey_id: s.journeyId || s.journey_id,
    tab_url: s.tabUrl || s.tab_url,
    tab_title: s.tabTitle || s.tab_title,
    duration_seconds: s.durationSeconds ?? s.duration_seconds ?? 0,
    created_at: s.createdAt || s.created_at
  };
}

/**
 * Normalizes an array of session records.
 */
export function normalizeSessions(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeSession).filter(Boolean);
}

/**
 * Denormalizes an array of session records.
 */
export function denormalizeSessions(list) {
  if (!Array.isArray(list)) return [];
  return list.map(denormalizeSession).filter(Boolean);
}

/**
 * Snoozes a journey in local offline state.
 * Transitions status to 'interrupted' and updates scheduled_for and last_active_at.
 */
export function snoozeJourneyLocal(journeys, journeyId, scheduledFor) {
  if (!Array.isArray(journeys)) return [];
  const now = new Date().toISOString();
  return journeys.map(j => {
    if (j && j.id === journeyId) {
      return {
        ...j,
        status: 'interrupted',
        scheduled_for: scheduledFor,
        scheduledFor: scheduledFor,
        last_active_at: now,
        lastActiveAt: now
      };
    }
    return j;
  });
}

/**
 * Intelligently merges extension telemetry with local journeys using ID matching
 * and timestamp comparison (last_active_at), preventing clobbering of local updates
 * or newly created journeys.
 */
export function mergeTelemetryWithLocalState(localJourneys = [], incomingTelemetry = [], localDirtyIds = new Set()) {
  const safeLocal = Array.isArray(localJourneys) ? localJourneys : [];
  const safeIncoming = Array.isArray(incomingTelemetry) ? incomingTelemetry : [];
  const localMap = new Map();
  for (const j of safeLocal) {
    if (j && j.id) {
      localMap.set(j.id, { ...j });
    }
  }

  for (const incoming of safeIncoming) {
    if (!incoming || !incoming.id) continue;

    if (!localMap.has(incoming.id)) {
      // New journey discovered by extension
      localMap.set(incoming.id, incoming);
    } else {
      const local = localMap.get(incoming.id);
      const isDirty = localDirtyIds && typeof localDirtyIds.has === 'function' && localDirtyIds.has(incoming.id);

      const incomingParsed = new Date(incoming.last_active_at || incoming.lastActiveAt || 0).getTime();
      const localParsed = new Date(local.last_active_at || local.lastActiveAt || 0).getTime();
      const incomingTime = isNaN(incomingParsed) ? 0 : incomingParsed;
      const localTime = isNaN(localParsed) ? 0 : localParsed;

      if (isDirty) {
        // If local item is marked dirty, keep local changes (e.g. title, notes) but update telemetry timestamp if newer
        if (incomingTime > localTime) {
          local.last_active_at = incoming.last_active_at || incoming.lastActiveAt;
          local.lastActiveAt = local.last_active_at;
        }
      } else {
        // If local item is clean, merge incoming telemetry if it is at least as recent as local
        if (incomingTime >= localTime) {
          localMap.set(incoming.id, { ...local, ...incoming });
        }
      }
    }
  }

  return Array.from(localMap.values());
}

/**
 * Defensively extracts array payload from Supabase responses.
 * Gracefully handles error objects, null/undefined, and single objects without throwing.
 */
export function handleSupabaseResponse(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (typeof data === 'object') {
    if (data.error || data.code || data.message) {
      return [];
    }
    return [data];
  }
  return [];
}

/**
 * Calculates dynamic analytics metrics from real journeys and sessions.
 */
export function calculateAnalyticsMetrics(journeys = [], sessions = []) {
  const safeJourneys = Array.isArray(journeys) ? journeys : [];
  const safeSessions = Array.isArray(sessions) ? sessions : [];

  const totalJourneys = safeJourneys.length;
  const completedJourneys = safeJourneys.filter(j => j && j.status === 'completed').length;
  const activeJourneys = safeJourneys.filter(j => j && (j.status === 'active' || j.status === 'resumed')).length;
  const interruptedJourneys = safeJourneys.filter(j => j && j.status === 'interrupted').length;
  const completionRate = totalJourneys > 0 ? Math.round((completedJourneys / totalJourneys) * 100) : 0;

  const totalFocusSeconds = safeSessions.reduce((acc, s) => acc + (s?.duration_seconds || s?.durationSeconds || 0), 0);

  const categoryBreakdown = {};
  for (const j of safeJourneys) {
    if (!j) continue;
    const cat = j.category || 'Research';
    categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
  }

  const hours = Math.floor(totalFocusSeconds / 3600);
  const mins = Math.floor((totalFocusSeconds % 3600) / 60);

  return {
    totalJourneys,
    completedJourneys,
    activeJourneys,
    interruptedJourneys,
    completionRate,
    totalFocusSeconds,
    totalFocusFormatted: `${hours}h ${mins}m`,
    categoryBreakdown
  };
}

/**
 * Filters and sorts journeys with support for both casing formats and search queries.
 */
export function filterAndSortJourneys(journeys = [], options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const priority = String(opts.priority || 'all');
  const status = String(opts.status || 'all');
  const category = String(opts.category || 'all');
  const query = typeof opts.query === 'string' ? opts.query : (opts.query ? String(opts.query) : '');
  const sortBy = opts.sortBy || 'last_active_at';
  const sortDir = opts.sortDir || 'desc';

  let filtered = Array.isArray(journeys) ? journeys.filter(j => j && typeof j === 'object') : [];

  if (priority !== 'all') {
    filtered = filtered.filter(j => String(j.priority || 'medium').toLowerCase() === priority.toLowerCase());
  }
  if (status !== 'all') {
    filtered = filtered.filter(j => String(j.status || 'interrupted').toLowerCase() === status.toLowerCase());
  }
  if (category !== 'all') {
    filtered = filtered.filter(j => String(j.category || j.category_id || 'Research').toLowerCase() === category.toLowerCase());
  }

  const q = query.toLowerCase().trim();
  if (q) {
    filtered = filtered.filter(j => {
      const titleMatch = String(j.title || '').toLowerCase().includes(q);
      const urlMatch = String(j.url || j.start_url || '').toLowerCase().includes(q);
      const tagMatch = Array.isArray(j.tags) && j.tags.some(t => String(t).toLowerCase().includes(q));
      return titleMatch || urlMatch || tagMatch;
    });
  }

  const priorityRank = Object.assign(Object.create(null), {
    urgent: 4,
    high: 3,
    medium: 2,
    low: 1
  });

  filtered.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];

    if (sortBy === 'last_active_at') {
      const parsedA = new Date(a.last_active_at || a.lastActiveAt || 0).getTime();
      const parsedB = new Date(b.last_active_at || b.lastActiveAt || 0).getTime();
      valA = Number.isFinite(parsedA) ? parsedA : 0;
      valB = Number.isFinite(parsedB) ? parsedB : 0;
    } else if (sortBy === 'created_at') {
      const parsedA = new Date(a.created_at || a.createdAt || 0).getTime();
      const parsedB = new Date(b.created_at || b.createdAt || 0).getTime();
      valA = Number.isFinite(parsedA) ? parsedA : 0;
      valB = Number.isFinite(parsedB) ? parsedB : 0;
    } else if (sortBy === 'progress_pct') {
      valA = a.progress_pct ?? a.progressPct ?? 0;
      valB = b.progress_pct ?? b.progressPct ?? 0;
    } else if (sortBy === 'priority') {
      const keyA = String(a.priority || 'medium').toLowerCase();
      const keyB = String(b.priority || 'medium').toLowerCase();
      valA = Object.hasOwn(priorityRank, keyA) ? priorityRank[keyA] : 2;
      valB = Object.hasOwn(priorityRank, keyB) ? priorityRank[keyB] : 2;
    } else if (typeof valA === 'string' || typeof valB === 'string') {
      valA = String(valA || '').toLowerCase();
      valB = String(valB || '').toLowerCase();
    }

    if (valA < valB) return sortDir === 'asc' ? -1 : 1;
    if (valA > valB) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  return filtered;
}

/**
 * Returns a reliable inline SVG data URL fallback for category thumbnails.
 */
export function getFallbackCategoryIcon(category) {
  const cat = String(category || 'Research').toLowerCase();
  const categoryStyles = {
    learning: { ring: '%23FFFFFF', text: '%23FFFFFF' },
    coding: { ring: '%2325D162', text: '%2325D162' },
    documentation: { ring: '%23FFFFFF', text: '%23FFFFFF' },
    shopping: { ring: '%2325D162', text: '%23FFFFFF' },
    research: { ring: '%2325D162', text: '%23FFFFFF' }
  };
  const style = Object.hasOwn(categoryStyles, cat) ? categoryStyles[cat] : categoryStyles.research;
  const label = String(category || 'Research').replace(/[<>&"']/g, '').slice(0, 3).toUpperCase() || 'RES';
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%231D1D1D"/><rect x="20" y="20" width="260" height="160" rx="16" fill="%232B2B2B" stroke="%23FFFFFF" stroke-opacity="0.12"/><circle cx="256" cy="40" r="4" fill="%2325D162"/><circle cx="150" cy="100" r="40" fill="${style.ring}" opacity="0.16" stroke="${style.ring}" stroke-opacity="0.45"/><text x="150" y="108" font-family="monospace" font-size="20" font-weight="bold" fill="${style.text}" text-anchor="middle">${label}</text></svg>`;
}

/**
 * Searches across journeys, navigation routes, and quick actions for the global Command Palette.
 */
export function searchCommandPalette(query, options = {}) {
  const q = typeof query === 'string' ? query.toLowerCase().trim() : (query ? String(query).toLowerCase().trim() : '');
  const opts = options && typeof options === 'object' ? options : {};
  const safeJourneys = Array.isArray(opts.journeys) ? opts.journeys : [];
  const safeNav = Array.isArray(opts.navigationItems) ? opts.navigationItems : [];
  const safeActions = Array.isArray(opts.quickActions) ? opts.quickActions : [];

  if (!q) {
    return {
      journeys: safeJourneys.slice(0, 5),
      navigationItems: safeNav,
      quickActions: safeActions
    };
  }

  const matchedJourneys = safeJourneys.filter(j =>
    String(j?.title || '').toLowerCase().includes(q) ||
    String(j?.url || j?.start_url || '').toLowerCase().includes(q) ||
    String(j?.category || '').toLowerCase().includes(q)
  );

  const matchedNav = safeNav.filter(item =>
    String(item?.label || '').toLowerCase().includes(q) ||
    String(item?.path || '').toLowerCase().includes(q)
  );

  const matchedActions = safeActions.filter(action =>
    String(action?.label || '').toLowerCase().includes(q)
  );

  return {
    journeys: matchedJourneys,
    navigationItems: matchedNav,
    quickActions: matchedActions
  };
}

/**
 * Calculates page scroll percentage from geometry (scrollY, scrollHeight, clientHeight).
 * Clamps result between 0 and 100.
 */
export function calculateScrollPercentage(scrollY, scrollHeight, clientHeight) {
  const maxScroll = (scrollHeight || 0) - (clientHeight || 0);
  if (maxScroll <= 0) return 0;
  const currentScrollY = Math.max(0, scrollY || 0);
  return Math.min(100, Math.max(0, Math.round((currentScrollY / maxScroll) * 100)));
}

/**
 * Checks if a keyboard event matches the Command Palette shortcut (⌘K or Ctrl+K).
 */
export function isCommandPaletteShortcut(e) {
  if (!e || typeof e !== 'object') return false;
  const isK = String(e.key || '').toLowerCase() === 'k';
  return Boolean((e.metaKey || e.ctrlKey) && isK);
}

export const DEFAULT_TOAST_DURATION = 5000;
export const MAX_TOASTS = 4;

export const TOAST_TYPE_STYLES = {
  info: 'border-primary/35 text-on-surface bg-surface-container-high',
  success: 'border-primary/60 text-on-surface bg-surface-container-high',
  error: 'border-error/40 text-on-surface bg-surface-container-high',
  warning: 'border-white/30 text-on-surface bg-surface-container-high'
};

export function createToastPayload(detail, type = 'info') {
  const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  if (typeof detail === 'string') {
    return { id, msg: detail, type, timestamp: Date.now() };
  }
  return { id, type, timestamp: Date.now(), ...detail };
}



