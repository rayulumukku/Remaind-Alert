/**
 * ResumeFlow Scheduler & Recurrence Service
 * Calculates intelligent snooze timestamps and recurring habit schedules.
 */

/**
 * Calculates a future ISO timestamp based on preset snooze duration or custom minutes/hours.
 *
 * @param {string | number} preset - Snooze preset ('5m', '15m', '30m', '1h', '3h', 'tomorrow') or minutes
 * @param {number | Date | string} [baseTime=Date.now()] - Reference base timestamp
 * @returns {string} Future ISO timestamp string
 */
export function calculateSnoozeTime(preset, baseTime = Date.now()) {
  let baseMs;
  if (typeof baseTime === 'number') {
    baseMs = Number.isFinite(baseTime) ? baseTime : Date.now();
  } else if (baseTime instanceof Date) {
    const t = baseTime.getTime();
    baseMs = Number.isFinite(t) ? t : Date.now();
  } else if (typeof baseTime === 'string') {
    const parsed = new Date(baseTime).getTime();
    baseMs = Number.isFinite(parsed) ? parsed : Date.now();
  } else {
    baseMs = Date.now();
  }

  let addMs;
  if (preset === '5m') {
    addMs = 5 * 60 * 1000;
  } else if (preset === '15m') {
    addMs = 15 * 60 * 1000;
  } else if (preset === '30m') {
    addMs = 30 * 60 * 1000;
  } else if (preset === '1h') {
    addMs = 60 * 60 * 1000;
  } else if (preset === '3h') {
    addMs = 3 * 60 * 60 * 1000;
  } else if (preset === 'tomorrow') {
    const d = new Date(baseMs);
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.toISOString();
  } else if (typeof preset === 'number') {
    const mins = Number.isFinite(preset) ? Math.max(0, preset) : 60;
    addMs = mins * 60 * 1000;
  } else if (typeof preset === 'string') {
    const trimmed = preset.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const parsedDate = new Date(trimmed);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate.toISOString();
      }
    }
    if (trimmed.endsWith('m')) {
      const mins = parseFloat(trimmed);
      addMs = !Number.isFinite(mins) ? 5 * 60 * 1000 : Math.max(0, mins) * 60 * 1000;
    } else if (trimmed.endsWith('h')) {
      const hrs = parseFloat(trimmed);
      addMs = !Number.isFinite(hrs) ? 60 * 60 * 1000 : Math.max(0, hrs) * 60 * 60 * 1000;
    } else {
      addMs = 5 * 60 * 1000;
    }
  } else {
    addMs = 5 * 60 * 1000;
  }

  const targetDate = new Date(baseMs + addMs);
  return Number.isFinite(targetDate.getTime())
    ? targetDate.toISOString()
    : new Date(baseMs + 60 * 60 * 1000).toISOString();
}

/**
 * Calculates the next occurrence timestamp for a recurring journey or habit reminder.
 *
 * @param {string} rule - Recurrence rule ('daily', 'weekdays', 'weekends', 'weekly', 'custom_hours', 'none')
 * @param {Date | string | number} [baseDate=new Date()] - Base date to calculate recurrence from
 * @returns {string | null} Next occurrence ISO timestamp or null if rule is none/invalid
 */
export function calculateNextRecurrence(rule, baseDate = new Date()) {
  if (!rule || typeof rule !== 'string' || rule === 'none') {
    return null;
  }

  if (
    baseDate === null ||
    typeof baseDate === 'boolean' ||
    (typeof baseDate !== 'number' && typeof baseDate !== 'string' && !(baseDate instanceof Date))
  ) {
    return null;
  }
  if (typeof baseDate === 'number' && !Number.isFinite(baseDate)) {
    return null;
  }

  const d = new Date(
    baseDate instanceof Date
      ? baseDate.getTime()
      : typeof baseDate === 'string'
      ? new Date(baseDate).getTime()
      : baseDate
  );

  if (!Number.isFinite(d.getTime())) {
    return null;
  }

  const dayOfWeek = d.getDay(); // 0 is Sun, 6 is Sat

  if (rule === 'daily') {
    d.setDate(d.getDate() + 1);
    return d.toISOString();
  }

  if (rule === 'weekdays') {
    if (dayOfWeek >= 1 && dayOfWeek <= 4) {
      d.setDate(d.getDate() + 1);
    } else if (dayOfWeek === 5) {
      d.setDate(d.getDate() + 3); // Fri -> Mon
    } else if (dayOfWeek === 6) {
      d.setDate(d.getDate() + 2); // Sat -> Mon
    } else {
      d.setDate(d.getDate() + 1); // Sun -> Mon
    }
    return d.toISOString();
  }

  if (rule === 'weekends') {
    if (dayOfWeek === 6) {
      d.setDate(d.getDate() + 1); // Sat -> Sun
    } else if (dayOfWeek === 0) {
      d.setDate(d.getDate() + 6); // Sun -> next Sat
    } else {
      d.setDate(d.getDate() + (6 - dayOfWeek)); // Mon..Fri -> Sat
    }
    return d.toISOString();
  }

  if (rule === 'weekly') {
    d.setDate(d.getDate() + 7);
    return d.toISOString();
  }

  if (rule === 'custom_hours') {
    d.setTime(d.getTime() + 4 * 60 * 60 * 1000);
    return d.toISOString();
  }

  return null;
}
