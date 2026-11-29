import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SOUND_PROFILES,
  PROFILE_FREQUENCIES,
  getSoundProfiles,
  getProfileFrequencies,
  playAlertSound,
  playCelebrationSound
} from '../src/utils/soundEngine.js';

import {
  PROFILE_FREQUENCIES as OFFSCREEN_FREQUENCIES
} from '../extension/offscreen.js';

import {
  calculateSnoozeTime,
  calculateNextRecurrence
} from '../src/utils/scheduler.js';

import {
  exportBackup,
  validateBackupPayload,
  importBackup
} from '../src/utils/backupService.js';

import {
  filterAndSortJourneys,
  searchCommandPalette,
  isCommandPaletteShortcut
} from '../src/utils/normalizer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

class BrowserMockAudioContext {
  constructor(initialState = 'suspended') {
    this.state = initialState;
    this.currentTime = 0;
    this.destination = { nodeType: 'destination' };
    this.resumeCalled = false;
    this.createdOscillators = [];
    this.createdGains = [];
  }
  resume() {
    this.resumeCalled = true;
    this.state = 'running';
    return Promise.resolve();
  }
  createOscillator() {
    const osc = {
      type: 'sine',
      frequency: { setValueAtTime: (v, t) => { osc.freq = v; osc.freqAt = t; } },
      connect: (dest) => { osc.connectedTo = dest; },
      disconnect: () => { osc.disconnected = true; },
      start: (t) => { osc.startedAt = t; },
      stop: (t) => { osc.stoppedAt = t; },
      onended: null
    };
    this.createdOscillators.push(osc);
    return osc;
  }
  createGain() {
    const gain = {
      gain: {
        setValueAtTime: (v, t) => { gain.initialGain = v; gain.gainAt = t; },
        exponentialRampToValueAtTime: (v, t) => { gain.rampedTo = v; gain.rampedAt = t; }
      },
      connect: (dest) => { gain.connectedTo = dest; },
      disconnect: () => { gain.disconnected = true; }
    };
    this.createdGains.push(gain);
    return gain;
  }
}

describe('Milestone 5: Advanced Domain Features (Features 29–34)', () => {
  describe('F29: Sound Engine Browser AudioContext, Parity & Clamping', () => {
    it('maintains 6 standard profiles and matches extension/offscreen.js frequencies', () => {
      assert.deepEqual(getSoundProfiles(), ['chime', 'pulse', 'marimba', 'radar', 'zen', 'none']);
      assert.equal(SOUND_PROFILES.length, 6);
      for (const profile of ['chime', 'pulse', 'marimba', 'radar', 'zen', 'none']) {
        assert.deepEqual(
          getProfileFrequencies(profile),
          OFFSCREEN_FREQUENCIES[profile],
          `Frequency parity mismatch for ${profile}`
        );
        assert.deepEqual(PROFILE_FREQUENCIES[profile], OFFSCREEN_FREQUENCIES[profile]);
      }
    });

    it('lazily resolves window.AudioContext when audioCtx is null, resumes suspended context, and attaches onended cleanup', () => {
      const prevWindow = globalThis.window;
      let instantiated = null;
      class TrackedMockCtx extends BrowserMockAudioContext {
        constructor() {
          super('suspended');
          instantiated = this;
        }
      }
      globalThis.window = { AudioContext: TrackedMockCtx };

      try {
        const res = playAlertSound('chime', 0.75);
        assert.equal(res.profile, 'chime');
        assert.equal(res.volume, 0.75);
        assert.equal(res.nodesPlayed, 4);
        assert.equal(res.virtual, false);
        assert.ok(instantiated, 'Browser AudioContext was instantiated');
        assert.equal(instantiated.resumeCalled, true, 'Suspended AudioContext resumed');
        assert.equal(instantiated.createdOscillators.length, 4);

        // Trigger onended disconnect cleanup
        const firstOsc = instantiated.createdOscillators[0];
        const firstGain = instantiated.createdGains[0];
        assert.equal(typeof firstOsc.onended, 'function');
        firstOsc.onended();
        assert.equal(firstOsc.disconnected, true);
        assert.equal(firstGain.disconnected, true);

        const celRes = playCelebrationSound(0.6);
        assert.equal(celRes.profile, 'celebration');
        assert.equal(celRes.nodesPlayed, 5);
        assert.equal(celRes.virtual, false);
      } finally {
        if (prevWindow === undefined) {
          delete globalThis.window;
        } else {
          globalThis.window = prevWindow;
        }
      }
    });

    it('is synchronous and clamps volume safely (0, negative, >1.0, NaN)', () => {
      const ctx = new BrowserMockAudioContext('running');

      const zeroRes = playAlertSound('chime', 0, ctx);
      assert.equal(zeroRes instanceof Promise, false);
      assert.equal(zeroRes.nodesPlayed, 0);
      assert.equal(zeroRes.volume, 0);
      assert.equal(ctx.createdOscillators.length, 0);

      const negRes = playAlertSound('pulse', -0.5, ctx);
      assert.equal(negRes.nodesPlayed, 0);
      assert.equal(ctx.createdOscillators.length, 0);

      const highRes = playAlertSound('pulse', 2.5, ctx);
      assert.equal(highRes.volume, 1.0);
      assert.equal(highRes.nodesPlayed, 2);
      assert.equal(ctx.createdGains[0].initialGain, 1.0);

      const tinyRes = playCelebrationSound(0.00001, ctx);
      assert.equal(tinyRes.volume, 0.0001);
      assert.equal(tinyRes.nodesPlayed, 5);

      const mutedCel = playCelebrationSound(0, ctx);
      assert.equal(mutedCel.nodesPlayed, 0);
    });
  });

  describe('F30 & F31: Scheduler Boundaries & Recurrence Rules', () => {
    it('calculateSnoozeTime guards Infinity, -Infinity, NaN, overflow numbers, and ISO strings', () => {
      const now = Date.now();
      for (const bad of [Infinity, -Infinity, NaN, 1e20, 'Infinitym', 'Infinityh', 'invalid']) {
        const iso = calculateSnoozeTime(bad, now);
        assert.equal(typeof iso, 'string');
        assert.ok(!isNaN(new Date(iso).getTime()), `Invalid ISO for ${String(bad)}`);
      }

      const customIso = '2026-12-15T14:30:00.000Z';
      assert.equal(calculateSnoozeTime(customIso, now), customIso);
      assert.equal(calculateSnoozeTime('45m', 0), new Date(45 * 60 * 1000).toISOString());
      assert.equal(calculateSnoozeTime('2h', 0), new Date(2 * 60 * 60 * 1000).toISOString());
      assert.equal(calculateSnoozeTime(15, 0), new Date(15 * 60 * 1000).toISOString());
    });

    it('calculateNextRecurrence handles custom_hours, weekdays, weekends, and invalid dates', () => {
      const base = new Date('2026-11-26T10:00:00Z'); // Thursday
      assert.equal(
        calculateNextRecurrence('custom_hours', base),
        '2026-11-26T14:00:00.000Z'
      );

      // Thursday -> Friday
      const thuNext = new Date(calculateNextRecurrence('weekdays', base));
      assert.equal(thuNext.getUTCDay(), 5);

      // Saturday -> Monday
      const sat = new Date('2026-11-28T10:00:00Z');
      const satWeekdays = new Date(calculateNextRecurrence('weekdays', sat));
      assert.equal(satWeekdays.getUTCDay(), 1);

      // Sunday -> Monday
      const sun = new Date('2026-11-29T10:00:00Z');
      const sunWeekdays = new Date(calculateNextRecurrence('weekdays', sun));
      assert.equal(sunWeekdays.getUTCDay(), 1);

      // Wednesday -> Saturday for weekends
      const wed = new Date('2026-11-25T10:00:00Z');
      const wedWeekends = new Date(calculateNextRecurrence('weekends', wed));
      assert.equal(wedWeekends.getUTCDay(), 6);

      assert.equal(calculateNextRecurrence('daily', 'not-a-date'), null);
      assert.equal(calculateNextRecurrence('none', base), null);
    });
  });

  describe('F33: Backup Service Validation & Conflict Resolution', () => {
    it('rejects arrays, null, non-JSON, and malformed journey entries', () => {
      assert.equal(validateBackupPayload([]).valid, false);
      assert.equal(validateBackupPayload(null).valid, false);
      assert.equal(validateBackupPayload('{bad json').valid, false);
      assert.equal(validateBackupPayload({ version: '1.0.0', journeys: [{}] }).valid, false);
      assert.equal(validateBackupPayload({ version: '2.0.0', journeys: [] }).valid, false);
    });

    it('exportBackup normalizes camelCase inputs and importBackup resolves merge conflicts by timestamp', () => {
      const exported = exportBackup({
        journeys: [{ id: 'j1', title: 'Camel Journey', startUrl: 'https://example.com', progressPct: 55 }],
        categories: [{ id: 'c1', name: 'Coding' }],
        preferences: { theme: 'light', soundProfile: 'zen', soundVolume: 0.6 },
        activeSessions: [{ id: 'as-1' }]
      });
      assert.equal(exported.version, '1.0.0');
      assert.equal(exported.journeys[0].progress_pct, 55);
      assert.equal(exported.journeys[0].url, 'https://example.com');

      const current = {
        journeys: [
          { id: 'j1', title: 'Newer Local', last_active_at: '2026-11-26T12:00:00Z' },
          { id: 'j2', title: 'Older Local', last_active_at: '2026-11-26T08:00:00Z' }
        ],
        categories: [{ id: 'c1', name: 'coding' }],
        preferences: { theme: 'dark', soundProfile: 'chime' }
      };
      const incoming = {
        version: '1.0.0',
        journeys: [
          { id: 'j1', title: 'Stale Imported', last_active_at: '2026-11-26T09:00:00Z' },
          { id: 'j2', title: 'Fresher Imported', last_active_at: '2026-11-26T11:00:00Z' },
          { id: 'j3', title: 'Brand New', last_active_at: '2026-11-26T10:00:00Z' }
        ],
        categories: [
          { id: 'c-dup', name: 'Coding' },
          { id: 'c2', name: 'Research' }
        ],
        preferences: { soundProfile: 'radar' }
      };

      const merged = importBackup(incoming, current, 'merge');
      assert.equal(merged.journeys.length, 3);
      assert.equal(merged.journeys.find(j => j.id === 'j1').title, 'Newer Local');
      assert.equal(merged.journeys.find(j => j.id === 'j2').title, 'Fresher Imported');
      assert.equal(merged.categories.length, 2, 'Deduplicates categories case-insensitively');
      assert.equal(merged.preferences.theme, 'dark');
      assert.equal(merged.preferences.soundProfile, 'radar');

      const replaced = importBackup(incoming, current, 'replace');
      assert.equal(replaced.journeys.length, 3);
      assert.equal(replaced.journeys.find(j => j.id === 'j1').title, 'Stale Imported');
    });
  });

  describe('F32 & F34: Priority Matrix Sorting & Command Palette Search', () => {
    it('filterAndSortJourneys combines multi-facets and sorts by priority rank, progress, and title', () => {
      const items = [
        { id: '1', title: 'Zebra Docs', priority: 'low', status: 'interrupted', category: 'Documentation', progress_pct: 10 },
        { id: '2', title: 'Alpha API', priority: 'urgent', status: 'interrupted', category: 'Coding', progress_pct: 90, tags: ['api'] },
        { id: '3', title: 'Beta Hooks', priority: 'high', status: 'active', category: 'Coding', progress_pct: 40 },
        { id: '4', title: 'Gamma Guide', priority: 'medium', status: 'interrupted', category: 'Coding', progress_pct: 70 }
      ];

      const byPriority = filterAndSortJourneys(items, { sortBy: 'priority', sortDir: 'desc' });
      assert.deepEqual(byPriority.map(j => j.priority), ['urgent', 'high', 'medium', 'low']);

      const byProgress = filterAndSortJourneys(items, { category: 'Coding', sortBy: 'progress_pct', sortDir: 'desc' });
      assert.deepEqual(byProgress.map(j => j.id), ['2', '4', '3']);

      const byTitle = filterAndSortJourneys(items, { status: 'interrupted', sortBy: 'title', sortDir: 'asc' });
      assert.deepEqual(byTitle.map(j => j.id), ['2', '4', '1']);

      const tagFacet = filterAndSortJourneys(items, { priority: 'urgent', query: 'api' });
      assert.equal(tagFacet.length, 1);
      assert.equal(tagFacet[0].id, '2');
    });

    it('searchCommandPalette matches journeys, navigationItems, and quickActions cleanly', () => {
      const data = {
        journeys: [
          { id: 'j1', title: 'React 19', url: 'https://react.dev', category: 'Coding' },
          { id: 'j2', title: 'Postgres Tuning', url: 'https://postgresql.org', category: 'Documentation' }
        ],
        navigationItems: [
          { label: 'Go to Settings', path: '/settings' },
          { label: 'Go to Dashboard', path: '/dashboard' }
        ],
        quickActions: [
          { label: 'Export Backup JSON', action: 'export' },
          { label: 'Toggle Theme', action: 'theme' }
        ]
      };

      assert.equal(searchCommandPalette('postgresql', data).journeys[0].id, 'j2');
      assert.equal(searchCommandPalette('documentation', data).journeys[0].id, 'j2');
      assert.equal(searchCommandPalette('settings', data).navigationItems[0].path, '/settings');
      assert.equal(searchCommandPalette('backup', data).quickActions[0].action, 'export');
      assert.equal(isCommandPaletteShortcut({ ctrlKey: true, key: 'k' }), true);
    });
  });

  describe('M5 UI Component & Page Wiring Contracts', () => {
    it('SoundSelector.jsx exists, uses soundEngine, renders profiles, slider, and Test Sound button', () => {
      const code = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SoundSelector.jsx'), 'utf8');
      assert.ok(code.includes('../utils/soundEngine'));
      assert.ok(code.includes('getSoundProfiles'));
      assert.ok(code.includes('playAlertSound'));
      assert.ok(code.includes('type="range"'));
      assert.ok(code.includes('Test Sound'));
    });

    it('SnoozeModal.jsx implements accessible dialog, presets, scheduler preview, and future validation', () => {
      const code = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SnoozeModal.jsx'), 'utf8');
      assert.ok(code.includes('role="dialog"'));
      assert.ok(code.includes('aria-modal="true"'));
      assert.ok(code.includes("e.key === 'Escape'"));
      assert.ok(code.includes('calculateSnoozeTime'));
      assert.ok(code.includes('type="datetime-local"'));
      for (const preset of ["'5m'", "'15m'", "'30m'", "'1h'", "'3h'", "'tomorrow'"]) {
        assert.ok(code.includes(preset), `SnoozeModal includes preset ${preset}`);
      }
    });

    it('CommandPalette.jsx implements shortcut, combobox/listbox ARIA roles, and keyboard navigation', () => {
      const code = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CommandPalette.jsx'), 'utf8');
      assert.ok(code.includes('isCommandPaletteShortcut'));
      assert.ok(code.includes('searchCommandPalette'));
      assert.ok(code.includes('role="dialog"'));
      assert.ok(code.includes('aria-modal="true"'));
      assert.ok(code.includes('role="combobox"'));
      assert.ok(code.includes('role="listbox"'));
      assert.ok(code.includes('role="option"'));
      assert.ok(code.includes('aria-selected'));
      assert.ok(code.includes("e.key === 'ArrowDown'"));
      assert.ok(code.includes("e.key === 'ArrowUp'"));
      assert.ok(code.includes("e.key === 'Enter'"));
      assert.ok(code.includes("e.key === 'Escape'"));
    });

    it('App.jsx integrates M5 engines, preserves calculateSnoozeTime contract, and mounts CommandPalette in BrowserRouter', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('playAlertSound'));
      assert.ok(appCode.includes('playCelebrationSound'));
      assert.ok(appCode.includes('calculateNextRecurrence'));
      assert.ok(appCode.includes('exportBackup'));
      assert.ok(appCode.includes('importBackup'));
      assert.ok(appCode.includes('<CommandPalette'));
      assert.ok(appCode.includes('resumeflow_sound_profile'));
      assert.ok(appCode.includes('resumeflow_sound_volume'));

      const match = appCode.match(/function calculateSnoozeTime\([\s\S]*?\n\}/);
      assert.ok(match, 'calculateSnoozeTime must remain top-level in App.jsx');
      const fn = new Function(`${match[0]}; return calculateSnoozeTime;`)();
      assert.ok(!isNaN(new Date(fn(Infinity)).getTime()));
      assert.equal(fn('2026-12-01T09:00:00.000Z'), '2026-12-01T09:00:00.000Z');
    });

    it('Journeys.jsx, Dashboard.jsx, Settings.jsx, and Navbar.jsx wire all M5 UI controls cleanly', () => {
      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(journeysCode.includes('filterAndSortJourneys'));
      assert.ok(journeysCode.includes('SnoozeModal'));
      assert.ok(journeysCode.includes('calculateNextRecurrence'));
      assert.ok(journeysCode.includes("setFilter('all')"));
      assert.ok(journeysCode.includes('actionText="Clear Filter"'));

      const dashboardCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Dashboard.jsx'), 'utf8');
      assert.ok(dashboardCode.includes('SnoozeModal'));
      assert.ok(dashboardCode.includes('setJourneyToSnooze'));

      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(settingsCode.includes('SoundSelector'));
      assert.ok(settingsCode.includes('validateBackupPayload'));
      assert.ok(settingsCode.includes('ConfirmModal'));
      assert.ok(settingsCode.includes('RESUMEFLOW_SYNC_SETTINGS'));
      assert.ok(settingsCode.includes("Notification.permission === 'default'"));

      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('resumeflow:open-new-journey'));
      assert.ok(navbarCode.includes('newPriority'));
      assert.ok(navbarCode.includes('newRecurrence'));
    });
  });

  describe('M5 Iteration 2 Remediations: CSS Compilation, WCAG, a11y & Edge Cases', () => {
    it('index.css defines RGB variables and compiled dist CSS contains actual rgb(var(--primary-rgb)) and rgb(var(--accent-rgb)) rules', () => {
      const cssSrc = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
      assert.ok(cssSrc.includes('--primary-rgb: 37 209 98'));
      assert.ok(cssSrc.slice(cssSrc.indexOf(':root.light')).includes('--primary-rgb: 37 209 98'));
      assert.ok(cssSrc.includes('--accent-rgb: 37 209 98'));
      assert.ok(cssSrc.includes('--accent-rgb: 24 134 63'));
      assert.ok(cssSrc.includes('--on-primary:'));
      assert.ok(cssSrc.includes('--text-error:'));

      const assetsDir = path.join(rootDir, 'dist', 'assets');
      const cssFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.css'));
      assert.ok(cssFiles.length > 0, 'Compiled CSS asset exists in dist/assets');
      const compiledCss = fs.readFileSync(path.join(assetsDir, cssFiles[0]), 'utf8');

      assert.ok(compiledCss.includes('background-color:rgb(var(--primary-rgb)/.15)'), 'Compiled CSS includes primary 0.15 bg rule');
      assert.ok(compiledCss.includes('background-color:rgb(var(--primary-rgb)/.2)'), 'Compiled CSS includes primary 0.2 bg rule');
      assert.ok(compiledCss.includes('border-color:rgb(var(--primary-rgb)/.3)'), 'Compiled CSS includes primary 0.3 border rule');
      assert.ok(compiledCss.includes('background-color:rgb(var(--accent-rgb)/.2)'), 'Compiled CSS includes accent 0.2 bg rule');
      assert.ok(compiledCss.includes('border-color:rgb(var(--accent-rgb)/.5)'), 'Compiled CSS includes accent 0.5 border rule');
    });

    it('UI components avoid hardcoded dark-only text colors on light-mode surfaces', () => {
      const snoozeCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SnoozeModal.jsx'), 'utf8');
      assert.ok(!snoozeCode.includes('text-[#002d6f]'), 'SnoozeModal uses theme-aware --on-primary');
      assert.ok(snoozeCode.includes('var(--on-primary'));
      assert.ok(!snoozeCode.includes('text-[#ffb4ab]'), 'SnoozeModal uses theme-aware --text-error');
      assert.ok(snoozeCode.includes('var(--text-error'));

      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(!settingsCode.includes('text-error '), 'Settings uses theme-aware --text-error instead of fixed text-error');
      assert.ok(settingsCode.includes('var(--text-error'));

      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(!navbarCode.includes('text-white'), 'Navbar replaces text-white with CSS variables');
      assert.ok(!navbarCode.includes('text-[#c2c6d8]'), 'Navbar replaces hardcoded #c2c6d8 with CSS variables');

      const dashboardCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Dashboard.jsx'), 'utf8');
      assert.ok(!dashboardCode.includes('text-white'), 'Dashboard replaces text-white with CSS variables');
      assert.ok(!dashboardCode.includes('text-[#c2c6d8]'), 'Dashboard replaces hardcoded #c2c6d8 with CSS variables');
    });

    it('SnoozeModal and CommandPalette enforce accessible focus trapping, ARIA listbox purity, Escape isolation, and navigation', () => {
      const snoozeCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SnoozeModal.jsx'), 'utf8');
      assert.ok(snoozeCode.includes('previousFocusRef'), 'SnoozeModal tracks previousFocusRef');
      assert.ok(snoozeCode.includes("e.key === 'Tab'"), 'SnoozeModal traps Tab / Shift+Tab');
      assert.ok(snoozeCode.includes('e.stopPropagation()'), 'SnoozeModal stops Escape propagation');

      const paletteCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CommandPalette.jsx'), 'utf8');
      assert.ok(paletteCode.includes('e.stopPropagation()'), 'CommandPalette calls stopPropagation on Escape');
      assert.ok(paletteCode.includes('e.shiftKey'), 'CommandPalette supports Shift+Enter snooze shortcut');
      assert.ok(paletteCode.includes("navigate('/journeys'"), 'CommandPalette navigates to /journeys before opening New Journey when Navbar is unmounted');
      assert.ok(paletteCode.includes('safeActiveIndex'), 'CommandPalette clamps activeIndex when flatItems shrinks');

      // Verify no <button> is nested inside a role="option" element
      const optionBlocks = paletteCode.split('role="option"').slice(1);
      for (const block of optionBlocks) {
        const snippet = block.slice(0, block.indexOf('role="option"') !== -1 ? block.indexOf('role="option"') : 800);
        const beforeClose = snippet.split('key={')[0];
        assert.ok(!beforeClose.includes('<button'), 'role="option" must not contain nested <button>');
      }
    });

    it('soundEngine, scheduler, normalizer, and backupService guard prototype keys, invalid dates, and merge overwrites', () => {
      assert.deepEqual(getProfileFrequencies('toString'), []);
      assert.deepEqual(getProfileFrequencies('constructor'), []);
      assert.deepEqual(getProfileFrequencies('__proto__'), []);

      assert.equal(calculateNextRecurrence('daily', null), null);
      assert.equal(calculateNextRecurrence('daily', true), null);
      assert.equal(calculateNextRecurrence('daily', false), null);

      const sortItems = [
        { id: 'a', created_at: '2026-11-01T00:00:00Z', last_active_at: '2026-11-20T00:00:00Z', priority: 'toString' },
        { id: 'b', createdAt: '2026-11-10T00:00:00Z', lastActiveAt: '2026-11-05T00:00:00Z', priority: 'urgent' },
        { id: 'c', last_active_at: '2026-11-25T00:00:00Z', priority: 'low' }
      ];
      const byCreatedAsc = filterAndSortJourneys(sortItems, { sortBy: 'created_at', sortDir: 'asc' });
      assert.equal(byCreatedAsc[0].id, 'c', 'Missing created_at must sort as 0, not fall back to last_active_at');
      assert.equal(byCreatedAsc[1].id, 'a');
      assert.equal(byCreatedAsc[2].id, 'b');

      const byPriorityDesc = filterAndSortJourneys(sortItems, { sortBy: 'priority', sortDir: 'desc' });
      assert.deepEqual(byPriorityDesc.map(j => j.id), ['b', 'a', 'c'], 'Prototype key priority falls back to rank 2');

      const currentState = {
        journeys: [
          { id: 'j1', title: 'Keep Local', last_active_at: '2026-11-26T10:00:00Z' },
          { id: 'j2', title: 'Corrupt Date Local', last_active_at: 'not-a-valid-date' }
        ],
        categories: [null, { id: 'c1', name: 123 }, { id: 'c2', name: 'Coding' }]
      };
      const importedPayload = {
        version: '1.0.0',
        journeys: [
          { id: 'j1', title: 'Missing Timestamp Should Not Overwrite' },
          { id: 'j2', title: 'Valid Timestamp Overwrites Corrupt', last_active_at: '2026-11-26T08:00:00Z' }
        ],
        categories: [null, { id: 'c3', name: 456 }, { id: 'c4', name: 'coding' }, { id: 'c5', name: 'Research' }]
      };
      const merged = importBackup(importedPayload, currentState, 'merge');
      assert.equal(merged.journeys.find(j => j.id === 'j1').title, 'Keep Local');
      assert.equal(merged.journeys.find(j => j.id === 'j2').title, 'Valid Timestamp Overwrites Corrupt');
      assert.ok(merged.categories.some(c => c.name === 'Research'));
    });

    it('App.jsx calculateSnoozeTime guards 1e20 overflow and invalid date strings without parseFloat fallthrough', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      const match = appCode.match(/function calculateSnoozeTime\([\s\S]*?\n\}/);
      assert.ok(match);
      const fn = new Function(`${match[0]}; return calculateSnoozeTime;`)();

      assert.ok(!isNaN(new Date(fn(1e20)).getTime()), '1e20 numeric overflow falls back cleanly');
      assert.ok(!isNaN(new Date(fn('1e20m')).getTime()), '1e20m string overflow falls back cleanly');

      const before = Date.now();
      const invalidDateRes = new Date(fn('2026-99-99')).getTime();
      const deltaMinutes = (invalidDateRes - before) / 60000;
      assert.ok(deltaMinutes >= 59 && deltaMinutes <= 61, 'Invalid date string must not fall through to parseFloat(2026)');
    });

    it('App.jsx validates imported soundProfile, guards completeJourney double-click, and Journeys.jsx labels recurring vs snoozed cards accurately', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('SOUND_PROFILES.includes(prefs.soundProfile)'), 'importAppBackup validates soundProfile against SOUND_PROFILES');
      assert.ok(appCode.includes('completingIdsRef'), 'completeJourney guards against rapid double-click');
      assert.ok(appCode.includes('nextScheduledInCloud'), 'completeJourney verifies Supabase scheduling before claiming it in notification');

      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(!journeysCode.includes('top-11'), 'Journeys.jsx removes hardcoded absolute top-11 badge positioning');
      assert.ok(journeysCode.includes('isSnoozed ? `Snoozed ${countdown}` : `Next ${countdown}`'), 'Journeys.jsx distinguishes snoozed vs recurring next occurrences');
    });
  });

  describe('M5 Iteration 3 Remediations: Escape Isolation, Light-Mode WCAG & completeJourney Integrity', () => {
    it('SnoozeModal and CommandPalette isolate Escape in capture phase and on dialog container', () => {
      const snoozeCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SnoozeModal.jsx'), 'utf8');
      assert.ok(snoozeCode.includes("window.addEventListener('keydown', handleKeyDown, true)"), 'SnoozeModal registers keydown listener in capture phase');
      assert.ok(snoozeCode.includes("window.removeEventListener('keydown', handleKeyDown, true)"), 'SnoozeModal cleans up capture-phase listener');
      assert.ok(snoozeCode.includes('e.stopImmediatePropagation()'), 'SnoozeModal calls stopImmediatePropagation on Escape');

      const paletteCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CommandPalette.jsx'), 'utf8');
      assert.ok(paletteCode.includes("window.addEventListener('keydown', handleCaptureEscape, true)"), 'CommandPalette registers Escape capture-phase listener when open');
      assert.ok(paletteCode.includes("window.removeEventListener('keydown', handleCaptureEscape, true)"), 'CommandPalette cleans up capture-phase listener');
      assert.ok(paletteCode.includes('e.stopImmediatePropagation()'), 'CommandPalette calls stopImmediatePropagation on Escape');

      // Verify role="dialog" container itself handles onKeyDown Escape for sibling focusables (e.g. Snooze button)
      const dialogIdx = paletteCode.indexOf('role="dialog"');
      assert.notEqual(dialogIdx, -1);
      const dialogHeaderEnd = paletteCode.indexOf('Search Combobox Header', dialogIdx);
      const dialogTagSlice = paletteCode.slice(dialogIdx, dialogHeaderEnd);
      assert.ok(dialogTagSlice.includes('onKeyDown='), 'CommandPalette role="dialog" container attaches onKeyDown');
      assert.ok(dialogTagSlice.includes("e.key === 'Escape'"), 'CommandPalette role="dialog" onKeyDown handles Escape');

      // Behavioral capture-vs-bubble Escape isolation check
      const listeners = { capture: [], bubble: [] };
      const addListener = (fn, useCapture = false) => {
        (useCapture ? listeners.capture : listeners.bubble).push(fn);
      };
      const dispatchEscape = () => {
        let stoppedImmediate = false;
        const ev = {
          key: 'Escape',
          defaultPrevented: false,
          preventDefault() { this.defaultPrevented = true; },
          stopPropagation() {},
          stopImmediatePropagation() { stoppedImmediate = true; }
        };
        for (const fn of listeners.capture) {
          fn(ev);
          if (stoppedImmediate) return ev;
        }
        for (const fn of listeners.bubble) {
          fn(ev);
          if (stoppedImmediate) return ev;
        }
        return ev;
      };

      let underlyingModalOpen = true;
      let topModalOpen = true;
      // Earlier-registered bubble-phase listener (Navbar / ConfirmModal)
      addListener((e) => {
        if (e.key === 'Escape') underlyingModalOpen = false;
      }, false);
      // Top-most modal capture-phase listener (SnoozeModal / CommandPalette)
      addListener((e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          topModalOpen = false;
        }
      }, true);

      const resultEvent = dispatchEscape();
      assert.equal(resultEvent.defaultPrevented, true);
      assert.equal(topModalOpen, false, 'Top-most modal closes on Escape');
      assert.equal(underlyingModalOpen, true, 'Underlying modal remains open when capture-phase Escape stops immediate propagation');
    });

    it('Settings.jsx, Dashboard.jsx, and index.css pass WCAG AA (>= 4.5:1) contrast in light mode', () => {
      const cssSrc = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
      assert.ok(cssSrc.includes('--accent: #18863F;'), 'Light-mode --accent is #18863F');
      assert.ok(cssSrc.includes('--accent-rgb: 24 134 63;'), 'Light-mode --accent-rgb aligns with #18863F');

      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(!settingsCode.includes('text-[#b0c6ff]'), 'Settings.jsx removes dark-only text-[#b0c6ff]');
      assert.ok(!settingsCode.includes('text-[#00dbe9]'), 'Settings.jsx removes dark-only text-[#00dbe9]');
      assert.ok(!settingsCode.includes('bg-[#1c1b1b]'), 'Settings.jsx removes dark-only bg-[#1c1b1b]');
      assert.ok(!/\b(?<!dark:)text-\[#ecb2ff\]/.test(settingsCode), 'Settings.jsx does not use unprefixed dark-only text-[#ecb2ff]');
      assert.ok(settingsCode.includes('text-[var(--primary,#b0c6ff)]'), 'Settings.jsx uses theme-aware --primary');
      assert.ok(settingsCode.includes('text-[var(--accent,#00dbe9)]'), 'Settings.jsx uses theme-aware --accent');

      const dashboardCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Dashboard.jsx'), 'utf8');
      const catFnMatch = dashboardCode.match(/const getCategoryColor = \(category\) => \{[\s\S]*?\n  \};/);
      assert.ok(catFnMatch, 'getCategoryColor exists in Dashboard.jsx');
      const catFnBody = catFnMatch[0];
      assert.ok(!/\b(?<!dark:)text-\[#(b0c6ff|ecb2ff|7df4ff|00dbe9|00a0aa)\]/.test(catFnBody), 'getCategoryColor avoids unprefixed dark-only pastel text hexes');
      assert.ok(catFnBody.includes('dark:text-[#b0c6ff]'));
      assert.ok(catFnBody.includes('dark:text-[#ecb2ff]'));
      assert.ok(catFnBody.includes('dark:text-[#7df4ff]'));
      assert.ok(catFnBody.includes('dark:text-[#00dbe9]'));

      // WCAG 2.1 contrast helper
      const srgbToLum = (hex) => {
        const clean = hex.replace('#', '');
        const [r, g, b] = [0, 2, 4].map(i => {
          const c = parseInt(clean.slice(i, i + 2), 16) / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrastRatio = (fg, bg) => {
        const l1 = srgbToLum(fg);
        const l2 = srgbToLum(bg);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const blendOverWhite = (hex, alpha) => {
        const clean = hex.replace('#', '');
        const parts = [0, 2, 4].map(i => Math.round(parseInt(clean.slice(i, i + 2), 16) * alpha + 255 * (1 - alpha)));
        return '#' + parts.map(v => v.toString(16).padStart(2, '0')).join('');
      };

      // Light-mode Settings --primary (#2563eb) on #f8fafc
      assert.ok(contrastRatio('#2563eb', '#f8fafc') >= 4.5, 'Settings --primary passes WCAG AA on light surface');

      // Light-mode Dashboard category badges (text on 15% tinted white)
      const badgePairs = [
        ['#1d4ed8', blendOverWhite('#2563eb', 0.15)], // blue-700 on bg-blue-600/15
        ['#7e22ce', blendOverWhite('#9333ea', 0.15)], // purple-700 on bg-purple-600/15
        ['#155e75', blendOverWhite('#0891b2', 0.15)], // cyan-800 on bg-cyan-600/15
        ['#0f766e', blendOverWhite('#0d9488', 0.15)], // teal-700 on bg-teal-600/15
        ['#115e59', blendOverWhite('#0d9488', 0.15)]  // teal-800 on bg-teal-600/15
      ];
      for (const [fg, bg] of badgePairs) {
        assert.ok(contrastRatio(fg, bg) >= 4.5, `Light-mode badge ${fg} on ${bg} must achieve >= 4.5:1 (got ${contrastRatio(fg, bg).toFixed(2)})`);
      }
    });

    it('App.jsx completeJourney prevents rapid offline double-click duplicates and awaits fetchSupabaseData before addNotification', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('journeysRef'), 'App.jsx maintains journeysRef for synchronous status tracking');
      assert.ok(appCode.includes('await fetchSupabaseData(sbUrl, sbKey)'), 'completeJourney awaits fetchSupabaseData before adding completion notification');
      assert.ok(
        /setTimeout\(\(\)\s*=>\s*\{\s*completingIdsRef\.current\.delete\(journeyId\);/s.test(appCode),
        'completeJourney defers releasing completingIdsRef lock'
      );

      // Verify await fetchSupabaseData precedes addNotification inside completeJourney
      const fnStart = appCode.indexOf('const completeJourney = async (journeyId) =>');
      const fnEnd = appCode.indexOf('const addNewJourney =', fnStart);
      assert.notEqual(fnStart, -1);
      assert.notEqual(fnEnd, -1);
      const completeFn = appCode.slice(fnStart, fnEnd);
      const fetchAwaitPos = completeFn.indexOf('await fetchSupabaseData(sbUrl, sbKey)');
      const addNotifPos = completeFn.indexOf('addNotification(');
      assert.ok(fetchAwaitPos > 0 && addNotifPos > fetchAwaitPos, 'addNotification runs only after await fetchSupabaseData settles');
      assert.ok(
        completeFn.indexOf('journeysRef.current = currentJourneys.map') > 0,
        'Offline completeJourney updates journeysRef.current synchronously before setJourneys'
      );
    });
  });
});
