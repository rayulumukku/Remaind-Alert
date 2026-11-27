/**
 * ResumeFlow Backup & Restore Service
 * Handles export serialization, JSON schema validation, and state restoration with conflict resolution.
 */

import { normalizeJourneys } from './normalizer.js';

/**
 * Exports application state to a standardized JSON backup payload.
 *
 * @param {Object} [options={}] - Collections to export
 * @param {Array} [options.journeys=[]] - Journeys collection
 * @param {Array} [options.categories=[]] - Categories collection
 * @param {Object} [options.preferences={}] - User preferences
 * @param {Array} [options.activeSessions=[]] - Active tab sessions
 * @returns {Object} Schema-compliant backup payload
 */
export function exportBackup({
  journeys = [],
  categories = [],
  preferences = {},
  activeSessions = []
} = {}) {
  const normalizedJourneys = normalizeJourneys(journeys);

  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    journeys: normalizedJourneys,
    categories: Array.isArray(categories) ? [...categories] : [],
    preferences: preferences && typeof preferences === 'object' ? { ...preferences } : {},
    activeSessions: Array.isArray(activeSessions) ? [...activeSessions] : []
  };
}

/**
 * Validates a backup payload against the ResumeFlow v1.0 schema specification.
 *
 * @param {string | Object} payload - Backup JSON string or object
 * @returns {{ valid: boolean, errors: string[] }} Validation result
 */
export function validateBackupPayload(payload) {
  let data = payload;
  if (typeof payload === 'string') {
    try {
      data = JSON.parse(payload);
    } catch {
      return { valid: false, errors: ['Invalid JSON format'] };
    }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, errors: ['Payload must be an object'] };
  }

  const errors = [];

  if (!data.version) {
    errors.push('Missing schema version');
  } else if (typeof data.version !== 'string' || !data.version.startsWith('1.')) {
    errors.push(`Incompatible schema version: ${data.version}`);
  }

  if (!Array.isArray(data.journeys)) {
    errors.push('journeys must be an array');
  } else {
    for (let i = 0; i < data.journeys.length; i++) {
      const j = data.journeys[i];
      if (!j || typeof j !== 'object') {
        errors.push(`Journey at index ${i} is not an object`);
        break;
      }
      if (!j.id && !j.title) {
        errors.push(`Journey at index ${i} lacks required id or title`);
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Restores a backup payload into current application state using the specified conflict strategy.
 *
 * @param {string | Object} payload - Backup payload to import
 * @param {Object} [currentState={}] - Current application state
 * @param {'merge' | 'replace'} [strategy='merge'] - Conflict resolution strategy
 * @returns {Object} Reconciled state object
 * @throws {Error} If payload fails schema validation
 */
export function importBackup(payload, currentState = {}, strategy = 'merge') {
  const validation = validateBackupPayload(payload);
  if (!validation.valid) {
    throw new Error(`Backup import failed validation: ${validation.errors.join(', ')}`);
  }

  let data = typeof payload === 'string' ? JSON.parse(payload) : payload;
  const currentJourneys = Array.isArray(currentState.journeys) ? currentState.journeys : [];
  const currentCategories = Array.isArray(currentState.categories) ? currentState.categories : [];
  const currentPreferences = currentState.preferences && typeof currentState.preferences === 'object' ? currentState.preferences : {};

  const importedJourneys = normalizeJourneys(data.journeys);

  if (strategy === 'replace') {
    return {
      journeys: importedJourneys,
      categories: Array.isArray(data.categories) && data.categories.length > 0 ? [...data.categories] : [...currentCategories],
      preferences: data.preferences && typeof data.preferences === 'object' ? { ...data.preferences } : { ...currentPreferences },
      activeSessions: Array.isArray(data.activeSessions) ? [...data.activeSessions] : []
    };
  }

  // Merge strategy with timestamp-based conflict resolution and deduplication
  const journeyMap = new Map();
  for (const j of currentJourneys) {
    if (j && j.id) {
      journeyMap.set(j.id, { ...j });
    }
  }

  const rawImportedById = new Map();
  for (const rawJ of data.journeys) {
    if (rawJ && rawJ.id) {
      rawImportedById.set(String(rawJ.id), rawJ);
    }
  }

  for (const ij of importedJourneys) {
    if (!journeyMap.has(ij.id)) {
      journeyMap.set(ij.id, ij);
    } else {
      const rawImported = rawImportedById.get(ij.id);
      const rawImportedTs = rawImported ? (rawImported.last_active_at || rawImported.lastActiveAt) : undefined;
      if (!rawImportedTs) {
        continue;
      }
      const importedTime = new Date(rawImportedTs).getTime();
      if (!Number.isFinite(importedTime)) {
        continue;
      }
      const existing = journeyMap.get(ij.id);
      const parsedExisting = new Date(existing.last_active_at || existing.lastActiveAt || 0).getTime();
      const existingTime = Number.isFinite(parsedExisting) ? parsedExisting : 0;
      if (importedTime >= existingTime) {
        journeyMap.set(ij.id, { ...existing, ...ij });
      }
    }
  }

  const catNames = new Set(
    currentCategories
      .filter(c => c && typeof c === 'object' && typeof c.name === 'string' && c.name.trim())
      .map(c => c.name.toLowerCase())
  );
  const mergedCategories = currentCategories.filter(c => c && typeof c === 'object');
  if (Array.isArray(data.categories)) {
    for (const c of data.categories) {
      if (c && typeof c === 'object' && typeof c.name === 'string' && c.name.trim()) {
        const lowerName = c.name.toLowerCase();
        if (!catNames.has(lowerName)) {
          mergedCategories.push(c);
          catNames.add(lowerName);
        }
      }
    }
  }

  return {
    journeys: Array.from(journeyMap.values()),
    categories: mergedCategories,
    preferences: { ...currentPreferences, ...(data.preferences || {}) },
    activeSessions: Array.isArray(currentState.activeSessions)
      ? currentState.activeSessions
      : (Array.isArray(data.activeSessions) ? data.activeSessions : [])
  };
}
