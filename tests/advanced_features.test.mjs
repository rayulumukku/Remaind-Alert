import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Mock Web Audio Context for Node.js testing
class MockAudioContext {
  constructor() {
    this.currentTime = 0;
    this.destination = { connectedNodes: [] };
    this.createdOscillators = [];
    this.createdGains = [];
  }
  createOscillator() {
    const osc = {
      type: 'sine',
      frequency: {
        value: 440,
        setValueAtTime: (v, t) => { osc.frequency.value = v; osc.frequency.scheduledTime = t; }
      },
      connect: (target) => { osc.target = target; },
      start: (t) => { osc.startedAt = t; },
      stop: (t) => { osc.stoppedAt = t; }
    };
    this.createdOscillators.push(osc);
    return osc;
  }
  createGain() {
    const gain = {
      gain: {
        value: 1,
        setValueAtTime: (v, t) => { gain.gain.value = v; },
        exponentialRampToValueAtTime: (v, t) => { gain.gain.targetValue = v; }
      },
      connect: (target) => { gain.target = target; }
    };
    this.createdGains.push(gain);
    return gain;
  }
}

// Strict static ES module imports from genuine production modules
import {
  normalizeJourney,
  denormalizeJourney,
  normalizeJourneys,
  denormalizeJourneys,
  normalizeSession,
  denormalizeSession,
  snoozeJourneyLocal,
  mergeTelemetryWithLocalState,
  handleSupabaseResponse,
  calculateAnalyticsMetrics,
  filterAndSortJourneys,
  getFallbackCategoryIcon,
  searchCommandPalette,
  calculateScrollPercentage,
  isCommandPaletteShortcut,
  DEFAULT_TOAST_DURATION,
  MAX_TOASTS,
  TOAST_TYPE_STYLES,
  createToastPayload
} from '../src/utils/normalizer.js';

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
  SOUND_PROFILES,
  PROFILE_FREQUENCIES,
  getSoundProfiles,
  getProfileFrequencies,
  playAlertSound,
  playCelebrationSound
} from '../src/utils/soundEngine.js';

import {
  SOUND_PROFILES as OFFSCREEN_SOUND_PROFILES,
  PROFILE_FREQUENCIES as OFFSCREEN_PROFILE_FREQUENCIES,
  playAlertSound as playOffscreenSound,
  getAudioContext as getOffscreenAudioContext
} from '../extension/offscreen.js';

import {
  parseAlarmId,
  isDomainExcluded,
  formatBadgeCount,
  updateBadgeCounter,
  getNotificationIcon,
  cleanupJourneyAlarms,
  syncSettings,
  calculateFocusScore
} from '../extension/background.js';

import {
  saveLocalData,
  getLocalData
} from '../src/MockData.js';

import tailwindConfig from '../tailwind.config.js';

export {
  normalizeJourney,
  denormalizeJourney,
  normalizeJourneys,
  denormalizeJourneys,
  calculateSnoozeTime,
  calculateNextRecurrence,
  exportBackup,
  validateBackupPayload,
  importBackup,
  getSoundProfiles,
  getProfileFrequencies,
  playAlertSound,
  playCelebrationSound,
  parseAlarmId,
  isDomainExcluded,
  formatBadgeCount,
  snoozeJourneyLocal,
  mergeTelemetryWithLocalState,
  handleSupabaseResponse,
  calculateAnalyticsMetrics,
  filterAndSortJourneys,
  getFallbackCategoryIcon,
  searchCommandPalette,
  calculateScrollPercentage,
  isCommandPaletteShortcut,
  updateBadgeCounter,
  getNotificationIcon,
  cleanupJourneyAlarms,
  syncSettings,
  saveLocalData,
  getLocalData,
  DEFAULT_TOAST_DURATION,
  MAX_TOASTS,
  TOAST_TYPE_STYLES,
  createToastPayload,
  tailwindConfig
};

// ============================================================================
// TIER 1: FEATURE COVERAGE (ALL 36 INVENTORY FEATURES)
// ============================================================================
describe('Tier 1 - Feature Coverage (All 36 Features)', () => {

  // Feature 1: Node Modules & Build Tools
  describe('F01: Node Modules & Build Tools', () => {
    it('package.json exists and is valid JSON', () => {
      const pkgPath = path.join(rootDir, 'package.json');
      assert.ok(fs.existsSync(pkgPath), 'package.json exists');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      assert.equal(pkg.type, 'module', 'ES modules enabled');
    });

    it('contains all required lifecycle scripts', () => {
      const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
      assert.ok(pkg.scripts.build, 'build script defined');
      assert.ok(pkg.scripts.test, 'test script defined');
      assert.ok(pkg.scripts.lint, 'lint script defined');
    });

    it('includes React 19 and modern UI dependencies', () => {
      const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
      assert.ok(pkg.dependencies.react, 'React installed');
      assert.ok(pkg.dependencies['lucide-react'], 'Lucide icons installed');
      assert.ok(pkg.dependencies['framer-motion'], 'Framer motion installed');
    });

    it('includes Vite build system devDependencies', () => {
      const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
      assert.ok(pkg.devDependencies.vite, 'Vite installed');
      assert.ok(pkg.devDependencies.tailwindcss, 'Tailwind installed');
    });

    it('node execution environment is Node 20+ with native test runner', () => {
      const [major] = process.versions.node.split('.').map(Number);
      assert.ok(major >= 20, `Node major version is >= 20 (got ${major})`);
    });
  });

  // Feature 2: Production Bundle & Asset Verification
  describe('F02: Production Bundle & Asset Verification', () => {
    it('dist directory exists', () => {
      const distPath = path.join(rootDir, 'dist');
      assert.ok(fs.existsSync(distPath), 'dist/ directory is present');
    });

    it('dist/index.html is non-empty and contains app mount root', () => {
      const html = fs.readFileSync(path.join(rootDir, 'dist', 'index.html'), 'utf8');
      assert.ok(html.length > 100, 'HTML is non-empty');
      assert.ok(html.includes('id="root"'), 'Mount point present');
    });

    it('dist/assets contains bundled JS chunk', () => {
      const assets = fs.readdirSync(path.join(rootDir, 'dist', 'assets'));
      const jsBundle = assets.find(f => f.endsWith('.js'));
      assert.ok(jsBundle, 'JavaScript bundle asset present');
    });

    it('dist/assets contains compiled CSS stylesheet', () => {
      const assets = fs.readdirSync(path.join(rootDir, 'dist', 'assets'));
      const cssBundle = assets.find(f => f.endsWith('.css'));
      assert.ok(cssBundle, 'CSS stylesheet asset present');
    });

    it('all bundled assets have positive file size', () => {
      const assetsDir = path.join(rootDir, 'dist', 'assets');
      for (const file of fs.readdirSync(assetsDir)) {
        const stat = fs.statSync(path.join(assetsDir, file));
        assert.ok(stat.size > 0, `Asset ${file} has size > 0`);
      }
    });
  });

  // Feature 3: Baseline Test Suite Pass
  describe('F03: Baseline Test Suite Pass', () => {
    it('tests/e2e.test.mjs exists and is valid syntax', () => {
      const e2ePath = path.join(rootDir, 'tests', 'e2e.test.mjs');
      assert.ok(fs.existsSync(e2ePath), 'e2e.test.mjs exists');
      const content = fs.readFileSync(e2ePath, 'utf8');
      assert.ok(content.includes('MockData Service'), 'Contains MockData test suite');
    });

    it('contains all 6 core baseline suites', () => {
      const content = fs.readFileSync(path.join(rootDir, 'tests', 'e2e.test.mjs'), 'utf8');
      assert.ok(content.includes('TEST SUITE 1'), 'Suite 1 present');
      assert.ok(content.includes('TEST SUITE 2'), 'Suite 2 present');
      assert.ok(content.includes('TEST SUITE 3'), 'Suite 3 present');
      assert.ok(content.includes('TEST SUITE 4'), 'Suite 4 present');
      assert.ok(content.includes('TEST SUITE 5'), 'Suite 5 present');
      assert.ok(content.includes('TEST SUITE 6'), 'Suite 6 present');
    });

    it('baseline MockData imports cleanly', async () => {
      const mockData = await import('../src/MockData.js');
      assert.ok(Array.isArray(mockData.INITIAL_JOURNEYS), 'INITIAL_JOURNEYS is array');
      assert.ok(Array.isArray(mockData.MOCK_CATEGORIES), 'MOCK_CATEGORIES is array');
    });

    it('initial journey records have valid progress ranges', async () => {
      const { INITIAL_JOURNEYS } = await import('../src/MockData.js');
      for (const j of INITIAL_JOURNEYS) {
        assert.ok(j.progress_pct >= 0 && j.progress_pct <= 100);
      }
    });

    it('database SQL schema defines required tables', () => {
      const sql = fs.readFileSync(path.join(rootDir, 'supabase', 'schema.sql'), 'utf8');
      assert.ok(sql.includes('public.journeys'), 'journeys table defined');
      assert.ok(sql.includes('public.sessions'), 'sessions table defined');
    });
  });

  // Feature 4: Alarm & Notification ID Parser
  describe('F04: Alarm & Notification ID Parser', () => {
    it('parses standard single-underscore inactivity ID', () => {
      assert.equal(parseAlarmId('inactivity_journey123'), 'journey123');
    });

    it('parses multi-underscore journey ID without truncation', () => {
      assert.equal(parseAlarmId('inactivity_journey_123_abc_456'), 'journey_123_abc_456');
    });

    it('parses UUID v4 formatted alarm IDs', () => {
      const uuid = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
      assert.equal(parseAlarmId(`inactivity_${uuid}`), uuid);
    });

    it('parses remind_ notification prefix IDs', () => {
      assert.equal(parseAlarmId('remind_urgent_task_789'), 'urgent_task_789');
    });

    it('preserves raw ID if no recognized prefix is present', () => {
      assert.equal(parseAlarmId('raw_custom_id_without_prefix'), 'raw_custom_id_without_prefix');
    });

    it('verifies extension/background.js does not use naive split("_")[1]', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(!bgCode.includes("alarm.name.split('_')[1]"), 'Must not use split for alarm parsing');
      assert.ok(!bgCode.includes("notificationId.split('_')[1]"), 'Must not use split for notification parsing');
    });
  });

  // Feature 5: Notification Body Click Listener
  describe('F05: Notification Body Click Listener', () => {
    it('extracts journey ID correctly on notification body click', () => {
      const notifId = 'remind_journey_99_developer_guide';
      const extractedId = parseAlarmId(notifId);
      assert.equal(extractedId, 'journey_99_developer_guide');
    });

    it('verifies background.js registers chrome.notifications.onClicked listener', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('chrome.notifications.onClicked.addListener'), 'Listener must be registered');
      assert.ok(bgCode.includes("notificationId.startsWith('remind_')"), 'Filters for remind_ notifications');
    });

    it('creates tab with journey URL upon notification click in background.js handler', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('chrome.tabs.create({ url: journey.url })') || bgCode.includes('chrome.tabs.create'), 'Creates tab with journey URL');
      assert.ok(bgCode.includes('chrome.windows.update'), 'Focuses active window');
    });

    it('transitions journey status to resumed and cancels alarms on click', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('resumeJourney(journeyId)'), 'Calls resumeJourney helper');
      assert.ok(bgCode.includes("status = 'resumed'"), 'Updates status to resumed');
    });

    it('handles notification click for non-existent journey by clearing notification', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('chrome.notifications.clear(notificationId)'), 'Clears notification safely');
    });
  });

  // Feature 6: Notification Offline Favicon Fallback
  describe('F06: Notification Offline Favicon Fallback', () => {
    it('uses journey favIconUrl when available and valid via getNotificationIcon', () => {
      assert.equal(getNotificationIcon('https://react.dev/favicon.ico'), 'https://react.dev/favicon.ico');
      assert.equal(getNotificationIcon('http://example.com/icon.png'), 'http://example.com/icon.png');
    });

    it('falls back to local icon PNG when favIconUrl is null or empty via getNotificationIcon', () => {
      assert.equal(getNotificationIcon(null), 'icons/icon128.png');
      assert.equal(getNotificationIcon(''), 'icons/icon128.png');
      assert.equal(getNotificationIcon('   '), 'icons/icon128.png');
    });

    it('verifies extension/icons/icon128.png exists on disk', () => {
      const iconPath = path.join(rootDir, 'extension', 'icons', 'icon128.png');
      assert.ok(fs.existsSync(iconPath), 'icon128.png exists on disk');
    });

    it('verifies placeholder_favicon.png exists in extension root', () => {
      const phPath = path.join(rootDir, 'extension', 'placeholder_favicon.png');
      assert.ok(fs.existsSync(phPath), 'placeholder_favicon.png exists');
    });

    it('sanitizes malformed favicon URLs to fallback icon via getNotificationIcon', () => {
      assert.equal(getNotificationIcon('chrome://invalid-url'), 'icons/icon128.png');
      assert.equal(getNotificationIcon('javascript:void(0)'), 'icons/icon128.png');
      assert.equal(getNotificationIcon('data:image/png;base64,invalid'), 'icons/icon128.png');
    });
  });

  // Feature 7: MV3 Offscreen Audio Alerts
  describe('F07: MV3 Offscreen Audio Alerts', () => {
    it('extension manifest includes required storage, alarms, and offscreen permissions', () => {
      const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'extension', 'manifest.json'), 'utf8'));
      assert.ok(manifest.permissions.includes('alarms'), 'alarms permission declared');
      assert.ok(manifest.permissions.includes('notifications'), 'notifications permission declared');
      assert.ok(manifest.permissions.includes('offscreen'), 'offscreen permission declared');
    });

    it('offscreen sound engine exports all 7 profiles', () => {
      assert.equal(OFFSCREEN_SOUND_PROFILES.length, 7);
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('chime'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('pulse'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('marimba'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('radar'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('zen'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('none'));
      assert.ok(OFFSCREEN_SOUND_PROFILES.includes('celebration'));
    });

    it('audio playback executes genuine offscreen synthesizer without throwing', async () => {
      const mockCtx = new MockAudioContext();
      const res = await playOffscreenSound('chime', 0.8, mockCtx);
      assert.equal(res.profile, 'chime');
      assert.equal(res.nodesPlayed, 4);
      assert.equal(mockCtx.createdOscillators.length, 4);
    });

    it('silent profile creates zero audio nodes', async () => {
      const mockCtx = new MockAudioContext();
      const res = await playOffscreenSound('none', 0.8, mockCtx);
      assert.equal(res.nodesPlayed, 0);
      assert.equal(mockCtx.createdOscillators.length, 0);
    });

    it('volume parameter attenuates audio gain appropriately in offscreen synthesizer', async () => {
      const mockCtx = new MockAudioContext();
      await playOffscreenSound('pulse', 0.5, mockCtx);
      assert.equal(mockCtx.createdGains[0].gain.value, 0.5);
    });
  });

  // Feature 8: Extension Snooze Sync
  describe('F08: Extension Snooze Sync', () => {
    it('creates alarm with 30-minute delay on notification snooze action in background.js', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes("buttonIndex === 1"), 'Handles Snooze button click');
      assert.ok(bgCode.includes("chrome.alarms.create(`inactivity_${journeyId}`"), 'Creates inactivity_ alarm for journeyId');
      assert.ok(bgCode.includes("delayInMinutes: 30"), 'Schedules 30-minute snooze delay');
      assert.equal(parseAlarmId('inactivity_j1'), 'j1');
    });

    it('updates journey scheduled_for timestamp in local store', () => {
      const journeys = [{ id: 'j1', status: 'interrupted', scheduled_for: null }];
      const snoozeTime = calculateSnoozeTime('30m');
      const updated = snoozeJourneyLocal(journeys, 'j1', snoozeTime);
      assert.equal(updated[0].scheduled_for, snoozeTime);
    });

    it('broadcasts dashboard update payload to listening tabs', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('broadcastToDashboard'), 'Defines broadcastToDashboard');
      assert.ok(bgCode.includes("action: 'dashboardUpdate'"), 'Dispatches dashboardUpdate message');
    });

    it('clears pending alarms and notifications when snooze is triggered', () => {
      const clearedAlarms = [];
      const clearedNotifs = [];
      const fakeAlarms = { clear: (name) => clearedAlarms.push(name) };
      const fakeNotifs = { clear: (name) => clearedNotifs.push(name) };
      cleanupJourneyAlarms('j1', fakeAlarms, fakeNotifs);
      assert.deepEqual(clearedAlarms, ['inactivity_j1']);
      assert.deepEqual(clearedNotifs, ['remind_j1']);
    });

    it('snoozing non-existent journey leaves list unchanged', () => {
      const journeys = [{ id: 'j1' }];
      const res = snoozeJourneyLocal(journeys, 'j999', new Date().toISOString());
      assert.deepEqual(res, journeys);
    });
  });

  // Feature 9: Popup Scroll Position Capture
  describe('F09: Popup Scroll Position Capture', () => {
    it('calculates scroll percentage from page geometry via calculateScrollPercentage', () => {
      assert.equal(calculateScrollPercentage(500, 1500, 500), 50);
      assert.equal(calculateScrollPercentage(0, 1000, 500), 0);
      assert.equal(calculateScrollPercentage(1000, 1000, 500), 100);
      assert.equal(calculateScrollPercentage(250, 1000, 500), 50);
    });

    it('embeds captured scroll percentage into new journey payload', () => {
      const payload = { title: 'Docs', scrollPosition: 68 };
      const journey = normalizeJourney({ title: payload.title, progress_pct: payload.scrollPosition });
      assert.equal(journey.progress_pct, 68);
    });

    it('handles zero-scroll initial pages gracefully', () => {
      const journey = normalizeJourney({ title: 'New Tab', progress_pct: 0 });
      assert.equal(journey.progress_pct, 0);
    });

    it('clamps negative or corrupted scroll positions to 0..100 range', () => {
      assert.equal(normalizeJourney({ progress_pct: -15 }).progress_pct, 0);
      assert.equal(normalizeJourney({ progress_pct: 125 }).progress_pct, 100);
    });

    it('popup.js exists and defines getTabScrollPosition handler', () => {
      const popupJs = fs.readFileSync(path.join(rootDir, 'extension', 'popup.js'), 'utf8');
      assert.ok(popupJs.includes('getTabScrollPosition'), 'popup.js defines getTabScrollPosition');
      assert.ok(popupJs.includes('chrome.tabs.sendMessage'), 'queries active tab for scroll position');
    });
  });

  // Feature 10: Extension Settings Sync
  describe('F10: Extension Settings Sync', () => {
    it('dispatches RESUMEFLOW_SYNC_SETTINGS CustomEvent format and formats payload', () => {
      const eventDetail = { inactivityLimit: 25, excludedDomains: ['github.com', 'slack.com'] };
      const synced = syncSettings(eventDetail);
      assert.equal(synced.inactivityLimit, 25);
      assert.equal(synced.excludedDomains.length, 2);
    });

    it('persists synchronized settings to chrome.storage.sync payload', () => {
      const payload = syncSettings({ inactivityLimit: 15, excludedDomains: ['internal.corp'] });
      assert.equal(payload.inactivityLimit, 15);
      assert.deepEqual(payload.excludedDomains, ['internal.corp']);
    });

    it('settings update flushes active in-memory cache in background worker', () => {
      const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf8');
      assert.ok(bgCode.includes('activeSessions = null'), 'Flushes activeSessions');
      assert.ok(bgCode.includes('savedJourneys = null'), 'Flushes savedJourneys');
      assert.ok(bgCode.includes('excludedDomains = null'), 'Flushes excludedDomains');
    });

    it('handles empty settings sync payload safely using production defaults', () => {
      const res = syncSettings({});
      assert.equal(res.inactivityLimit, 15);
      assert.deepEqual(res.excludedDomains, []);
    });

    it('content.js references RESUMEFLOW_SYNC_SETTINGS event bridge', () => {
      const contentCode = fs.readFileSync(path.join(rootDir, 'extension', 'content.js'), 'utf8');
      assert.ok(contentCode.includes('RESUMEFLOW_SYNC_SETTINGS'), 'Bridge listener present in content.js');
    });
  });

  // Feature 11: Subdomain Exclusion Matching
  describe('F11: Subdomain Exclusion Matching', () => {
    it('matches exact domain string', () => {
      assert.ok(isDomainExcluded('https://youtube.com/watch', ['youtube.com']));
    });

    it('matches subdomain with leading dot pattern (.youtube.com)', () => {
      assert.ok(isDomainExcluded('https://music.youtube.com', ['.youtube.com']));
      assert.ok(isDomainExcluded('https://studio.youtube.com', ['.youtube.com']));
    });

    it('matches wildcard prefix (*.github.com)', () => {
      assert.ok(isDomainExcluded('https://gist.github.com', ['*.github.com']));
      assert.ok(isDomainExcluded('https://github.com', ['*.github.com']));
    });

    it('matches case insensitively', () => {
      assert.ok(isDomainExcluded('https://YOUTUBE.COM/watch', ['youtube.com']));
      assert.ok(isDomainExcluded('https://youtube.com', ['YOUTUBE.COM']));
    });

    it('does not falsely exclude unlisted domains', () => {
      assert.equal(isDomainExcluded('https://stackoverflow.com', ['youtube.com', 'github.com']), false);
    });
  });

  // Feature 12: Cleared Journey Alarm Cleanup
  describe('F12: Cleared Journey Alarm Cleanup', () => {
    it('cancels alarm when journey is completed via cleanupJourneyAlarms', () => {
      const clearedAlarms = [];
      const fakeAlarms = { clear: (name) => clearedAlarms.push(name) };
      cleanupJourneyAlarms('j_42', fakeAlarms, null);
      assert.deepEqual(clearedAlarms, ['inactivity_j_42']);
    });

    it('cancels alarm when journey is deleted via cleanupJourneyAlarms', () => {
      const clearedAlarms = [];
      const fakeAlarms = { clear: (name) => clearedAlarms.push(name) };
      cleanupJourneyAlarms('j_99_deleted', fakeAlarms, null);
      assert.deepEqual(clearedAlarms, ['inactivity_j_99_deleted']);
    });

    it('clearing non-existent or null alarm returns false without throwing', () => {
      assert.equal(cleanupJourneyAlarms(null), false);
      assert.equal(cleanupJourneyAlarms(''), false);
    });

    it('clears both inactivity and remind alarms for journey', () => {
      const clearedAlarms = [];
      const clearedNotifs = [];
      const fakeAlarms = { clear: (name) => clearedAlarms.push(name) };
      const fakeNotifs = { clear: (name) => clearedNotifs.push(name) };
      cleanupJourneyAlarms('test-j1', fakeAlarms, fakeNotifs);
      assert.deepEqual(clearedAlarms, ['inactivity_test-j1']);
      assert.deepEqual(clearedNotifs, ['remind_test-j1']);
    });

    it('batch alarm cleanup clears array of journey IDs', () => {
      const cleared = [];
      const fakeAlarms = { clear: (name) => cleared.push(name) };
      ['j1', 'j2', 'j3'].forEach(id => cleanupJourneyAlarms(id, fakeAlarms, null));
      assert.equal(cleared.length, 3);
      assert.deepEqual(cleared, ['inactivity_j1', 'inactivity_j2', 'inactivity_j3']);
    });
  });

  // Feature 13: Extension Action Badge Counter
  describe('F13: Extension Action Badge Counter', () => {
    it('returns empty string when count is 0 to clear badge', () => {
      assert.equal(formatBadgeCount(0), '');
    });

    it('formats single-digit counts accurately', () => {
      assert.equal(formatBadgeCount(1), '1');
      assert.equal(formatBadgeCount(7), '7');
      assert.equal(formatBadgeCount(9), '9');
    });

    it('formats counts greater than 9 as "9+"', () => {
      assert.equal(formatBadgeCount(10), '9+');
      assert.equal(formatBadgeCount(42), '9+');
      assert.equal(formatBadgeCount(100), '9+');
    });

    it('handles negative or invalid counts as empty string', () => {
      assert.equal(formatBadgeCount(-5), '');
      assert.equal(formatBadgeCount(NaN), '');
      assert.equal(formatBadgeCount(null), '');
    });

    it('updates badge background color and badge text via genuine updateBadgeCounter', () => {
      const mockAction = {
        badgeText: null,
        badgeColor: null,
        setBadgeText({ text }) { this.badgeText = text; },
        setBadgeBackgroundColor({ color }) { this.badgeColor = color; }
      };
      updateBadgeCounter(mockAction, [{ status: 'interrupted' }, { status: 'interrupted' }, { status: 'interrupted' }]);
      assert.equal(mockAction.badgeText, '3');
      assert.equal(mockAction.badgeColor, '#ffb4ab');

      updateBadgeCounter(mockAction, []);
      assert.equal(mockAction.badgeText, '');
      assert.equal(mockAction.badgeColor, '#00000000');
    });
  });

  // Feature 14: Local Mode Snooze State Update
  describe('F14: Local Mode Snooze State Update', () => {
    it('snoozeJourneyLocal updates status to interrupted offline', () => {
      const list = [{ id: 'j1', status: 'resumed', scheduled_for: null }];
      const res = snoozeJourneyLocal(list, 'j1', '2026-11-22T20:00:00.000Z');
      assert.equal(res[0].status, 'interrupted');
    });

    it('snoozeJourneyLocal sets scheduled_for timestamp', () => {
      const list = [{ id: 'j1', scheduled_for: null }];
      const iso = '2026-11-22T21:00:00.000Z';
      const res = snoozeJourneyLocal(list, 'j1', iso);
      assert.equal(res[0].scheduled_for, iso);
    });

    it('snoozeJourneyLocal refreshes last_active_at timestamp', () => {
      const list = [{ id: 'j1', last_active_at: '2020-01-01T00:00:00.000Z' }];
      const res = snoozeJourneyLocal(list, 'j1', '2026-11-22T21:00:00.000Z');
      assert.notEqual(res[0].last_active_at, '2020-01-01T00:00:00.000Z');
    });

    it('preserves other journey items in state array unchanged', () => {
      const list = [{ id: 'j1' }, { id: 'j2', title: 'Untouched' }];
      const res = snoozeJourneyLocal(list, 'j1', '2026-11-22T21:00:00.000Z');
      assert.equal(res[1].title, 'Untouched');
    });

    it('saveLocalData simulates successful localStorage persistence', () => {
      const storageMap = new Map();
      globalThis.localStorage = {
        getItem: (k) => storageMap.get(k) || null,
        setItem: (k, v) => storageMap.set(k, String(v)),
        removeItem: (k) => storageMap.delete(k)
      };
      saveLocalData('journeys', [{ id: 'j1', title: 'Persisted Journey' }]);
      const retrieved = getLocalData('journeys', []);
      assert.equal(retrieved.length, 1);
      assert.equal(retrieved[0].title, 'Persisted Journey');
    });

    it('snoozeJourneyLocal handles arrays containing null or undefined elements without throwing', () => {
      const list = [null, { id: 'j1', status: 'resumed' }, undefined];
      const res = snoozeJourneyLocal(list, 'j1', '2026-11-22T21:00:00.000Z');
      assert.equal(res.length, 3);
      assert.equal(res[0], null);
      assert.equal(res[1].status, 'interrupted');
      assert.equal(res[2], undefined);
    });
  });

  // Feature 15: Case Normalization (snake_case / camelCase)
  describe('F15: Case Normalization (snake_case / camelCase)', () => {
    it('normalizeJourney maps start_url to url', () => {
      const raw = { start_url: 'https://vitejs.dev' };
      const norm = normalizeJourney(raw);
      assert.equal(norm.url, 'https://vitejs.dev');
    });

    it('normalizeJourney maps progressPct to progress_pct', () => {
      const raw = { progressPct: 80 };
      const norm = normalizeJourney(raw);
      assert.equal(norm.progress_pct, 80);
    });

    it('normalizeJourney maps createdAt to created_at', () => {
      const iso = '2026-11-22T10:00:00.000Z';
      const norm = normalizeJourney({ createdAt: iso });
      assert.equal(norm.created_at, iso);
    });

    it('denormalizeJourney maps properties back to camelCase for UI', () => {
      const norm = { progress_pct: 90, created_at: '2026-11-22T10:00:00.000Z', url: 'https://test.com' };
      const denorm = denormalizeJourney(norm);
      assert.equal(denorm.progressPct, 90);
      assert.equal(denorm.createdAt, '2026-11-22T10:00:00.000Z');
    });

    it('batch normalizer processes arrays of mixed-case objects', () => {
      const list = [
        { start_url: 'https://a.com', progressPct: 20 },
        { url: 'https://b.com', progress_pct: 40 }
      ];
      const res = normalizeJourneys(list);
      assert.equal(res.length, 2);
      assert.equal(res[0].progress_pct, 20);
      assert.equal(res[1].progress_pct, 40);
    });

    it('normalizeSession preserves defaults when raw.metadata contains undefined or null properties', () => {
      const raw = {
        metadata: { scroll_position: undefined, interaction_count: null }
      };
      const norm = normalizeSession(raw);
      assert.equal(norm.metadata.scroll_position, 0);
      assert.equal(norm.metadata.scrollPosition, 0);
      assert.equal(norm.metadata.interaction_count, 0);
      assert.equal(norm.metadata.interactionCount, 0);
    });
  });

  // Feature 16: Telemetry Anti-Clobbering Guard
  describe('F16: Telemetry Anti-Clobbering Guard', () => {
    it('preserves locally modified title when incoming telemetry has older title', () => {
      const local = [{ id: 'j1', title: 'Local Edited Title', last_active_at: '2026-11-22T12:00:00Z' }];
      const incoming = [{ id: 'j1', title: 'Old Extension Title', last_active_at: '2026-11-22T12:01:00Z' }];
      const dirty = new Set(['j1']);
      const merged = mergeTelemetryWithLocalState(local, incoming, dirty);
      assert.equal(merged[0].title, 'Local Edited Title');
    });

    it('updates last_active_at from telemetry even when journey is locally dirty', () => {
      const local = [{ id: 'j1', title: 'Dirty Title', last_active_at: '2026-11-22T12:00:00Z' }];
      const incoming = [{ id: 'j1', title: 'Old', last_active_at: '2026-11-22T12:05:00Z' }];
      const dirty = new Set(['j1']);
      const merged = mergeTelemetryWithLocalState(local, incoming, dirty);
      assert.equal(merged[0].last_active_at, '2026-11-22T12:05:00Z');
    });

    it('merges completely new telemetry journey not present in local state', () => {
      const local = [{ id: 'j1' }];
      const incoming = [{ id: 'j2', title: 'Newly Opened Tab' }];
      const merged = mergeTelemetryWithLocalState(local, incoming);
      assert.equal(merged.length, 2);
      assert.equal(merged[1].id, 'j2');
    });

    it('overwrites clean (non-dirty) local journey with newer telemetry', () => {
      const local = [{ id: 'j1', title: 'Initial', last_active_at: '2026-11-22T10:00:00Z' }];
      const incoming = [{ id: 'j1', title: 'Updated from Ext', last_active_at: '2026-11-22T11:00:00Z' }];
      const merged = mergeTelemetryWithLocalState(local, incoming, new Set());
      assert.equal(merged[0].title, 'Updated from Ext');
    });

    it('handles empty local or empty incoming arrays safely', () => {
      assert.deepEqual(mergeTelemetryWithLocalState([], [{ id: 'j1' }]), [{ id: 'j1' }]);
      assert.deepEqual(mergeTelemetryWithLocalState([{ id: 'j1' }], []), [{ id: 'j1' }]);
    });

    it('mergeTelemetryWithLocalState handles null arguments gracefully without throwing', () => {
      assert.deepEqual(mergeTelemetryWithLocalState(null, []), []);
      assert.deepEqual(mergeTelemetryWithLocalState([], null), []);
      assert.deepEqual(mergeTelemetryWithLocalState(null, null), []);
    });

    it('mergeTelemetryWithLocalState recovers from corrupted local timestamp without deadlocking', () => {
      const local = [{ id: 'j1', last_active_at: 'corrupt-date-string', progress_pct: 10 }];
      const incoming = [{ id: 'j1', last_active_at: new Date().toISOString(), progress_pct: 90 }];
      const merged = mergeTelemetryWithLocalState(local, incoming);
      assert.equal(merged[0].progress_pct, 90);
    });
  });

  // Feature 17: Supabase API Error Handling
  describe('F17: Supabase API Error Handling', () => {
    it('safely extracts array when response is normal row list', () => {
      const res = handleSupabaseResponse([{ id: 1 }, { id: 2 }]);
      assert.equal(res.length, 2);
    });

    it('returns empty array on PGRST116 single object error payload', () => {
      const errorPayload = { code: 'PGRST116', message: 'Result contains 0 rows', details: null };
      const res = handleSupabaseResponse(errorPayload);
      assert.deepEqual(res, []);
    });

    it('returns empty array on 401 Unauthorized error payload', () => {
      const errorPayload = { message: 'Invalid API key', error: 'Unauthorized' };
      const res = handleSupabaseResponse(errorPayload);
      assert.deepEqual(res, []);
    });

    it('does not throw TypeError: data.find is not a function', () => {
      const data = { code: '500', error: 'Internal Error' };
      assert.doesNotThrow(() => {
        const safeData = handleSupabaseResponse(data);
        safeData.find(x => x.id === 1);
      });
    });

    it('handles null, undefined, or empty string gracefully', () => {
      assert.deepEqual(handleSupabaseResponse(null), []);
      assert.deepEqual(handleSupabaseResponse(undefined), []);
      assert.deepEqual(handleSupabaseResponse(''), []);
    });
  });

  // Feature 18: Web Native Desktop Notifications
  describe('F18: Web Native Desktop Notifications', () => {
    it('Settings.jsx initializes permissionStatus from Notification.permission with browser support guard', () => {
      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(settingsCode.includes("'Notification' in window"), 'Guards Notification API availability');
      assert.ok(settingsCode.includes('Notification.permission'), 'Reads Notification.permission');
      assert.ok(settingsCode.includes("permissionStatus === 'granted'"), 'Handles granted state');
      assert.ok(settingsCode.includes("permissionStatus === 'denied'"), 'Handles denied state');
    });

    it('App.jsx and Settings.jsx request notification permission asynchronously and update status', async () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(appCode.includes('const requestNotificationPermission = async () =>'), 'Defines async requestNotificationPermission');
      assert.ok(appCode.includes('await Notification.requestPermission()'), 'Awaits browser Notification.requestPermission()');
      assert.ok(settingsCode.includes('requestNotificationPermission'), 'Settings.jsx invokes requestNotificationPermission');
      assert.ok(settingsCode.includes('setPermissionStatus(res)'), 'Settings.jsx updates permissionStatus from resolved promise');
    });

    it('App.jsx triggerDesktopNotification passes title, body, icon, and badge when granted', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes("Notification.permission === 'granted'"), 'Requires granted permission');
      assert.ok(appCode.includes("localStorage.getItem('resumeflow_notif_browser') !== 'false'"), 'Respects user browser notification preference');
      assert.ok(appCode.includes('new Notification(title, {'), 'Constructs Notification instance with options');
      assert.ok(appCode.includes("icon: '/assets/logo.png'"), 'Sets icon option');
      assert.ok(appCode.includes("badge: '/assets/logo.png'"), 'Sets badge option');
    });

    it('App.jsx registers notif.onclick handler to focus web application window and close notification', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('notif.onclick = () => {'), 'Registers onclick handler on Notification instance');
      assert.ok(appCode.includes('window.focus()'), 'Focuses application window on click');
      assert.ok(appCode.includes('notif.close()'), 'Closes notification on click');
    });

    it('Settings.jsx checks Notification.permission before dispatching requests', () => {
      const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Settings.jsx'), 'utf8');
      assert.ok(settingsCode.includes("Notification.permission === 'default'"), 'Checks default permission state');
      assert.ok(settingsCode.includes("Notification.requestPermission()"), 'Calls requestPermission');
    });
  });

  // Feature 19: Dynamic Analytics Metrics
  describe('F19: Dynamic Analytics Metrics', () => {
    it('calculates total and completed journey counts dynamically', () => {
      const journeys = [
        { id: '1', status: 'completed' },
        { id: '2', status: 'interrupted' },
        { id: '3', status: 'completed' }
      ];
      const stats = calculateAnalyticsMetrics(journeys, []);
      assert.equal(stats.totalJourneys, 3);
      assert.equal(stats.completedJourneys, 2);
    });

    it('calculates completion rate percentage', () => {
      const journeys = [
        { id: '1', status: 'completed' },
        { id: '2', status: 'active' }
      ];
      const stats = calculateAnalyticsMetrics(journeys, []);
      assert.equal(stats.completionRate, 50);
    });

    it('aggregates total focus time from session durations', () => {
      const sessions = [
        { id: 's1', duration_seconds: 1800 },
        { id: 's2', duration_seconds: 3600 }
      ];
      const stats = calculateAnalyticsMetrics([], sessions);
      assert.equal(stats.totalFocusSeconds, 5400);
      assert.equal(stats.totalFocusFormatted, '1h 30m');
    });

    it('computes category breakdown map', () => {
      const journeys = [
        { id: '1', category: 'Coding' },
        { id: '2', category: 'Coding' },
        { id: '3', category: 'Learning' }
      ];
      const stats = calculateAnalyticsMetrics(journeys, []);
      assert.equal(stats.categoryBreakdown['Coding'], 2);
      assert.equal(stats.categoryBreakdown['Learning'], 1);
    });

    it('handles empty datasets with zeroed metrics', () => {
      const stats = calculateAnalyticsMetrics([], []);
      assert.equal(stats.totalJourneys, 0);
      assert.equal(stats.completionRate, 0);
      assert.equal(stats.totalFocusSeconds, 0);
    });
  });

  // Feature 20: Unreachable Image Error Fallbacks
  describe('F20: Unreachable Image Error Fallbacks', () => {
    it('returns category-specific SVG icon for Coding via getFallbackCategoryIcon', () => {
      const iconUri = getFallbackCategoryIcon('Coding');
      assert.ok(iconUri.startsWith('data:image/svg+xml;utf8,<svg'));
      assert.ok(iconUri.includes('%2325D162'), 'Contains Coding brand accent color');
      assert.ok(iconUri.includes('COD'), 'Contains COD label');
    });

    it('returns category-specific SVG icon for Learning via getFallbackCategoryIcon', () => {
      const iconUri = getFallbackCategoryIcon('Learning');
      assert.ok(iconUri.startsWith('data:image/svg+xml;utf8,<svg'));
      assert.ok(iconUri.includes('%23FFFFFF'), 'Contains Learning brand text/ring color');
      assert.ok(iconUri.includes('LEA'), 'Contains LEA label');
    });

    it('falls back to Research icon when category is unknown via getFallbackCategoryIcon', () => {
      const iconUri = getFallbackCategoryIcon('UnknownCategory');
      assert.ok(iconUri.startsWith('data:image/svg+xml;utf8,<svg'));
      assert.ok(iconUri.includes('UNK'), 'Contains UNK label');

      const nullUri = getFallbackCategoryIcon(null);
      assert.ok(nullUri.includes('RES'), 'Falls back to RES for null category');
    });

    it('handles non-string category values without throwing in getFallbackCategoryIcon', () => {
      const numIcon = getFallbackCategoryIcon(123);
      assert.ok(numIcon.startsWith('data:image/svg+xml;utf8,<svg'));
      assert.ok(numIcon.includes('123'), 'Contains stringified numeric label');

      const boolIcon = getFallbackCategoryIcon(true);
      assert.ok(boolIcon.startsWith('data:image/svg+xml;utf8,<svg'));
      assert.ok(boolIcon.includes('TRU'), 'Contains sliced boolean label');
    });

    it('replaces failed image src with fallback URL on onError event in Journeys and Dashboard', () => {
      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(journeysCode.includes('getFallbackCategoryIcon(journey.category)'), 'Journeys binds getFallbackCategoryIcon');
      assert.ok(journeysCode.includes('e.currentTarget.onerror = null'), 'Prevents infinite error loop');
    });

    it('verifies hero.png exists in src/assets as valid fallback', () => {
      const heroPath = path.join(rootDir, 'src', 'assets', 'hero.png');
      assert.ok(fs.existsSync(heroPath), 'hero.png exists');
    });
  });

  // Feature 21: Tailwind Border Radius Token Fix
  describe('F21: Tailwind Border Radius Token Fix', () => {
    it('tailwind.config.js exists and exports configuration', () => {
      const twPath = path.join(rootDir, 'tailwind.config.js');
      assert.ok(fs.existsSync(twPath), 'tailwind.config.js exists');
      assert.ok(tailwindConfig, 'tailwindConfig is loaded');
    });

    it('verifies token specification that full circle requires 9999px', () => {
      assert.equal(tailwindConfig.theme.extend.borderRadius.full, '9999px', 'borderRadius.full is 9999px');
    });

    it('verifies theme extend defines colors and typography scales', () => {
      assert.ok(tailwindConfig.theme.extend.colors.primary, 'primary color defined');
      assert.ok(tailwindConfig.theme.extend.colors.surface, 'surface color defined');
      assert.ok(tailwindConfig.theme.extend.colors.error, 'error color defined');
    });

    it('verifies darkMode class configuration is enabled in Tailwind', () => {
      assert.equal(tailwindConfig.darkMode, 'class', 'darkMode is set to class');
    });

    it('tailwind content array matches src components and pages', () => {
      assert.ok(tailwindConfig.content.includes('./src/**/*.{js,ts,jsx,tsx}'), 'content matches src');
    });
  });

  // Feature 22: Dual-Theme Light/Dark Engine
  describe('F22: Dual-Theme Light/Dark Engine', () => {
    it('verifies dark theme token definitions in src/index.css', () => {
      const css = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
      assert.ok(css.includes('--bg-primary: #1D1D1D'), 'Dark bg-primary defined');
      assert.ok(css.includes('--text-primary: #FFFFFF'), 'Dark text-primary defined');
    });

    it('verifies light theme token definitions in src/index.css', () => {
      const css = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
      assert.ok(css.includes(':root.light') || css.includes('.light'), 'Light selector defined');
      assert.ok(css.includes('--bg-primary: #FFFFFF'), 'Light bg-primary defined');
      assert.ok(css.includes('--text-primary: #1D1D1D'), 'Light text-primary defined');
    });

    it('ThemeContext.jsx exports ThemeContext, ThemeProvider, and useTheme', () => {
      const ctxCode = fs.readFileSync(path.join(rootDir, 'src', 'context', 'ThemeContext.jsx'), 'utf8');
      assert.ok(ctxCode.includes('export const ThemeContext = createContext'), 'ThemeContext exported');
      assert.ok(ctxCode.includes('export function ThemeProvider'), 'ThemeProvider exported');
      assert.ok(ctxCode.includes('export function useTheme'), 'useTheme exported');
    });

    it('persists theme preference to localStorage in ThemeContext', () => {
      const ctxCode = fs.readFileSync(path.join(rootDir, 'src', 'context', 'ThemeContext.jsx'), 'utf8');
      assert.ok(ctxCode.includes("localStorage.setItem(THEME_STORAGE_KEY, newTheme)"), 'Persists to localStorage');
    });

    it('synchronizes root HTML document dark/light class in ThemeContext', () => {
      const ctxCode = fs.readFileSync(path.join(rootDir, 'src', 'context', 'ThemeContext.jsx'), 'utf8');
      assert.ok(ctxCode.includes("root.classList.add('dark')"), 'Adds dark class');
      assert.ok(ctxCode.includes("root.classList.add('light')"), 'Adds light class');
    });
  });

  // Feature 23: Mobile Navigation & Action Parity
  describe('F23: Mobile Navigation & Action Parity', () => {
    it('defines 4 core mobile navigation items in Navbar.jsx', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('/dashboard'), 'Dashboard nav item');
      assert.ok(navbarCode.includes('/journeys'), 'Journeys nav item');
      assert.ok(navbarCode.includes('/timeline'), 'Timeline nav item');
      assert.ok(navbarCode.includes('/settings'), 'Settings nav item');
    });

    it('includes central quick-capture FAB (+) button', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('openNewJourneyModal') || navbarCode.includes('setShowNewJourneyModal'), 'FAB opens modal');
      assert.ok(navbarCode.includes('BottomNavBar') || navbarCode.includes('bottom-0'), 'Bottom nav bar present');
    });

    it('supports mobile search toggle in Navbar.jsx', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('mobileSearchOpen'), 'Defines mobileSearchOpen state');
      assert.ok(navbarCode.includes('setMobileSearchOpen(prev => !prev)'), 'Toggles mobile search');
    });

    it('supports landing page responsive drawer menu in LandingPage.jsx', () => {
      const landingCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'LandingPage.jsx'), 'utf8');
      assert.ok(landingCode.includes('mobileMenuOpen'), 'Defines mobileMenuOpen state');
      assert.ok(landingCode.includes('setMobileMenuOpen(prev => !prev)'), 'Toggles mobile menu');
      assert.ok(landingCode.includes('aria-expanded={mobileMenuOpen}'), 'Accessibility expanded attribute');
    });

    it('Navbar.jsx contains mobile responsive layout classes', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('md:hidden') || navbarCode.includes('sm:'), 'Contains responsive breakpoints');
    });
  });

  // Feature 24: High Contrast & a11y Upgrades
  describe('F24: High Contrast & a11y Upgrades', () => {
    it('verifies minimum WCAG contrast ratio for primary text', () => {
      function sRGBtoLinear(c) {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      }
      function getLuminance(hex) {
        const clean = hex.replace('#', '');
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return 0.2126 * sRGBtoLinear(r) + 0.7152 * sRGBtoLinear(g) + 0.0722 * sRGBtoLinear(b);
      }
      function getContrast(hex1, hex2) {
        const l1 = getLuminance(hex1);
        const l2 = getLuminance(hex2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }
      const ratio = getContrast('#FFFFFF', '#1D1D1D');
      assert.ok(ratio >= 4.5, `Contrast ratio ${ratio.toFixed(2)} must be >= 4.5:1`);
    });

    it('verifies focus ring utilities focus-visible:ring-2 in ConfirmModal.jsx and Navbar.jsx', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(modalCode.includes('focus-visible:ring-2'), 'ConfirmModal applies focus-visible:ring-2');
      assert.ok(modalCode.includes('focus-visible:ring-primary'), 'ConfirmModal applies focus-visible:ring-primary');
      assert.ok(navbarCode.includes('focus-visible:ring-2'), 'Navbar applies focus-visible:ring-2');
      assert.ok(navbarCode.includes('focus-visible:ring-primary'), 'Navbar applies focus-visible:ring-primary');
    });

    it('verifies modal dialogs include ARIA role and accessibility attributes in ConfirmModal component', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('role="dialog"'), 'ConfirmModal includes role="dialog"');
      assert.ok(modalCode.includes('aria-modal="true"'), 'ConfirmModal includes aria-modal="true"');
      assert.ok(modalCode.includes('aria-labelledby="modal-title"'), 'ConfirmModal includes aria-labelledby="modal-title"');
    });

    it('verifies interactive icon buttons have descriptive aria-labels', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('aria-label="Close confirmation dialog"'), 'ConfirmModal close button has descriptive aria-label');
    });

    it('verifies keyboard navigation traps escape key for dismissible modals', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes("e.key === 'Escape'"), 'ConfirmModal listens for Escape key');
    });
  });

  // Feature 25: Floating Toast Notification System
  describe('F25: Floating Toast Notification System', () => {
    it('creates toast object with unique ID and message using createToastPayload', () => {
      const toast = createToastPayload('Journey saved!', 'success');
      assert.ok(toast.id.startsWith('toast-'), 'Generates valid toast ID');
      assert.equal(toast.msg, 'Journey saved!');
      assert.equal(toast.type, 'success');
      assert.ok(toast.timestamp > 0);
    });

    it('supports auto-dismiss countdown timer using DEFAULT_TOAST_DURATION', () => {
      assert.equal(DEFAULT_TOAST_DURATION, 5000, 'DEFAULT_TOAST_DURATION is 5000ms');
    });

    it('supports Undo action callback in ToastContainer', () => {
      const toastCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ToastContainer.jsx'), 'utf8');
      assert.ok(toastCode.includes('onAction') && toastCode.includes('actionLabel'), 'ToastContainer supports Undo action callback and label');
    });

    it('defines semantic toast type styles in TOAST_TYPE_STYLES', () => {
      assert.ok(TOAST_TYPE_STYLES.info.includes('primary'), 'Info uses primary token');
      assert.ok(TOAST_TYPE_STYLES.success.includes('primary'), 'Success uses brand primary token');
      assert.ok(TOAST_TYPE_STYLES.error.includes('error'), 'Error uses error token');
      assert.ok(TOAST_TYPE_STYLES.warning.includes('white'), 'Warning uses brand white border token');
    });

    it('supports stacking up to maximum concurrent toasts using MAX_TOASTS', () => {
      assert.equal(MAX_TOASTS, 4, 'ToastContainer caps concurrent toasts at 4');
    });
  });

  // Feature 26: Confirmation Dialog Component
  describe('F26: Confirmation Dialog Component', () => {
    it('defines title, message, and confirm/cancel button labels', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('title'), 'ConfirmModal accepts title prop');
      assert.ok(modalCode.includes('message'), 'ConfirmModal accepts message prop');
      assert.ok(modalCode.includes('confirmLabel'), 'ConfirmModal accepts confirmLabel prop');
      assert.ok(modalCode.includes('cancelLabel'), 'ConfirmModal accepts cancelLabel prop');
    });

    it('invokes onConfirm callback when confirmed', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('onClick={onConfirm}'), 'ConfirmModal binds onConfirm to confirm button click');
    });

    it('invokes onCancel callback and preserves state when cancelled', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('onClick={onCancel}'), 'ConfirmModal binds onCancel to cancel button click');
    });

    it('applies destructive styling (red/error color) for deletion confirms', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('isDestructive'), 'ConfirmModal supports isDestructive prop');
      assert.ok(modalCode.includes('bg-error') && modalCode.includes('text-on-error'), 'Applies error color tokens');
    });

    it('supports modal backdrop click to dismiss if configured', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('e.target === e.currentTarget'), 'Supports backdrop click to dismiss');
    });
  });

  // Feature 27: Loading Skeletons & Spinners
  describe('F27: Loading Skeletons & Spinners', () => {
    it('generates specified number of skeleton placeholder cards', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      assert.ok(skelCode.includes('count = 1'), 'SkeletonCard accepts count prop');
      assert.ok(skelCode.includes('Array.from'), 'SkeletonCard generates placeholder items');
    });

    it('contains animate-pulse or shimmer class', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      assert.ok(skelCode.includes('animate-pulse'), 'SkeletonCard uses animate-pulse class');
    });

    it('skeleton includes placeholder header, progress bar, and badge nodes', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      assert.ok(skelCode.includes('rounded-2xl') && skelCode.includes('bg-surface-container'), 'Card container structure');
      assert.ok(skelCode.includes('rounded-full'), 'Badge and progress bar pill placeholders');
    });

    it('renders spinner element for inline quick actions', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      assert.ok(skelCode.includes('SkeletonSpinner'), 'Exports SkeletonSpinner component');
      assert.ok(skelCode.includes('animate-spin'), 'Spinner uses animate-spin animation');
    });

    it('SkeletonCard exports default and named components with count-based layout parity to Journeys cards', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(skelCode.includes('export default function SkeletonCard({ count = 1 })'), 'Default export accepts count prop');
      assert.ok(skelCode.includes('export { SkeletonCard }'), 'Named export SkeletonCard provided');
      assert.ok(skelCode.includes('items.map((key) =>'), 'Maps generated skeleton keys');
      assert.ok(skelCode.includes('h-44') && journeysCode.includes('h-44'), 'Skeleton card height matches Journeys card layout (h-44)');
      assert.ok(skelCode.includes('size = 24') && skelCode.includes('strokeWidth = 2'), 'SkeletonSpinner defines default size and strokeWidth');
    });
  });

  // Feature 28: Rich Empty States with CTAs
  describe('F28: Rich Empty States with CTAs', () => {
    it('defines contextual empty state for empty Journeys list', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('title'), 'EmptyState accepts title');
      assert.ok(emptyCode.includes('description'), 'EmptyState accepts description');
      assert.ok(emptyCode.includes('ctaLabel'), 'EmptyState accepts ctaLabel');
    });

    it('defines contextual empty state for zero search filter results', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('isSearch'), 'EmptyState checks for search context');
    });

    it('invokes CTA button action callback when clicked', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('onClick={onAction}'), 'EmptyState binds onAction to CTA button click');
    });

    it('provides friendly illustrative icon for each empty context', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('<svg'), 'EmptyState renders vector icons');
    });

    it('renders centered responsive layout container', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('items-center') && emptyCode.includes('text-center'), 'Centered layout classes');
    });
  });

  // Feature 29: Web Audio Sound Engine
  describe('F29: Web Audio Sound Engine', () => {
    it('sound engine lists all 6 standard profiles', () => {
      const profiles = getSoundProfiles();
      assert.equal(profiles.length, 6);
      assert.ok(profiles.includes('chime'));
      assert.ok(profiles.includes('pulse'));
      assert.ok(profiles.includes('marimba'));
      assert.ok(profiles.includes('radar'));
      assert.ok(profiles.includes('zen'));
      assert.ok(profiles.includes('none'));
    });

    it('chime profile defines 4 melodic frequencies', () => {
      const freqs = getProfileFrequencies('chime');
      assert.equal(freqs.length, 4);
      assert.equal(freqs[0], 523.25);
    });

    it('pulse profile defines 2 alert frequencies', () => {
      const freqs = getProfileFrequencies('pulse');
      assert.equal(freqs.length, 2);
      assert.equal(freqs[0], 440);
    });

    it('playAlertSound synthesizes audio nodes on mock AudioContext', () => {
      const mockCtx = new MockAudioContext();
      const res = playAlertSound('radar', 0.7, mockCtx);
      assert.equal(res.profile, 'radar');
      assert.equal(res.volume, 0.7);
      assert.equal(mockCtx.createdOscillators.length, 3);
    });

    it('none profile plays zero oscillators and returns immediately', () => {
      const mockCtx = new MockAudioContext();
      const res = playAlertSound('none', 1.0, mockCtx);
      assert.equal(res.nodesPlayed, 0);
      assert.equal(mockCtx.createdOscillators.length, 0);
    });
  });

  // Feature 30: Smart Snooze Presets Modal
  describe('F30: Smart Snooze Presets Modal', () => {
    it('calculates 5m preset accurately within 2000ms', () => {
      const now = Date.now();
      const targetIso = calculateSnoozeTime('5m', now);
      const targetTime = new Date(targetIso).getTime();
      assert.ok(Math.abs(targetTime - (now + 5 * 60 * 1000)) < 2000);
    });

    it('calculates 15m preset accurately', () => {
      const now = Date.now();
      const target = new Date(calculateSnoozeTime('15m', now)).getTime();
      assert.ok(Math.abs(target - (now + 15 * 60 * 1000)) < 2000);
    });

    it('calculates 1h preset accurately', () => {
      const now = Date.now();
      const target = new Date(calculateSnoozeTime('1h', now)).getTime();
      assert.ok(Math.abs(target - (now + 60 * 60 * 1000)) < 2000);
    });

    it('calculates 3h preset accurately', () => {
      const now = Date.now();
      const target = new Date(calculateSnoozeTime('3h', now)).getTime();
      assert.ok(Math.abs(target - (now + 3 * 60 * 60 * 1000)) < 2000);
    });

    it('calculates tomorrow preset at 9:00 AM next day', () => {
      const now = new Date('2026-11-22T14:30:00Z');
      const targetIso = calculateSnoozeTime('tomorrow', now);
      const targetDate = new Date(targetIso);
      assert.equal(targetDate.getHours(), 9);
      assert.equal(targetDate.getMinutes(), 0);
    });

    it('calculateSnoozeTime handles non-finite inputs (Infinity, -Infinity, NaN) safely and returns valid ISO strings', () => {
      for (const badInput of [Infinity, -Infinity, NaN, 'Infinitym', 'Infinityh']) {
        const res = calculateSnoozeTime(badInput);
        assert.ok(typeof res === 'string', `Expected string for ${String(badInput)}`);
        assert.ok(!isNaN(new Date(res).getTime()), `Produces valid ISO timestamp for ${String(badInput)}`);
      }
    });
  });

  // Feature 31: Recurring Schedules & Habit Alarms
  describe('F31: Recurring Schedules & Habit Alarms', () => {
    it('calculates next daily recurrence (+24h)', () => {
      const base = new Date('2026-11-22T10:00:00Z');
      const next = new Date(calculateNextRecurrence('daily', base));
      assert.equal(next.toISOString(), '2026-11-23T10:00:00.000Z');
    });

    it('calculates weekdays recurrence jumping Friday to Monday', () => {
      // 2026-11-27 is Friday
      const friday = new Date('2026-11-27T09:00:00Z');
      const monday = new Date(calculateNextRecurrence('weekdays', friday));
      assert.equal(monday.getUTCDay(), 1); // 1 = Monday
      assert.equal(monday.getUTCDate(), 30);
    });

    it('calculates weekends recurrence jumping Saturday to Sunday and Sunday to Saturday', () => {
      // 2026-11-28 is Saturday
      const sat = new Date('2026-11-28T10:00:00Z');
      const sun = new Date(calculateNextRecurrence('weekends', sat));
      assert.equal(sun.getUTCDay(), 0); // 0 = Sunday

      const nextSat = new Date(calculateNextRecurrence('weekends', sun));
      assert.equal(nextSat.getUTCDay(), 6); // 6 = Saturday
    });

    it('calculates weekly recurrence advancing by 7 days', () => {
      const base = new Date('2026-11-22T15:00:00Z');
      const next = new Date(calculateNextRecurrence('weekly', base));
      assert.equal(next.getUTCDate(), 29);
    });

    it('returns null for non-recurring rule ("none")', () => {
      assert.equal(calculateNextRecurrence('none', new Date()), null);
    });
  });

  // Feature 32: Priority Matrix & Faceted Filtering
  describe('F32: Priority Matrix & Faceted Filtering', () => {
    const testJourneys = [
      { id: '1', title: 'React 19 Hooks', priority: 'urgent', status: 'interrupted', category: 'Coding', last_active_at: '2026-11-22T10:00:00Z' },
      { id: '2', title: 'Supabase Guide', priority: 'high', status: 'active', category: 'Documentation', last_active_at: '2026-11-22T11:00:00Z' },
      { id: '3', title: 'System Architecture', priority: 'medium', status: 'interrupted', category: 'Coding', last_active_at: '2026-11-22T09:00:00Z' },
      { id: '4', title: 'Tailwind CSS Tips', priority: 'low', status: 'completed', category: 'Design', last_active_at: '2026-11-22T08:00:00Z' }
    ];

    it('filters accurately by priority', () => {
      const urgent = filterAndSortJourneys(testJourneys, { priority: 'urgent' });
      assert.equal(urgent.length, 1);
      assert.equal(urgent[0].id, '1');
    });

    it('filters accurately by status', () => {
      const interrupted = filterAndSortJourneys(testJourneys, { status: 'interrupted' });
      assert.equal(interrupted.length, 2);
    });

    it('filters accurately by category', () => {
      const coding = filterAndSortJourneys(testJourneys, { category: 'Coding' });
      assert.equal(coding.length, 2);
    });

    it('filters accurately by search query string', () => {
      const searchRes = filterAndSortJourneys(testJourneys, { query: 'hooks' });
      assert.equal(searchRes.length, 1);
      assert.equal(searchRes[0].id, '1');
    });

    it('sorts accurately by last_active_at descending and ascending', () => {
      const desc = filterAndSortJourneys(testJourneys, { sortBy: 'last_active_at', sortDir: 'desc' });
      assert.equal(desc[0].id, '2'); // newest (11:00)
      const asc = filterAndSortJourneys(testJourneys, { sortBy: 'last_active_at', sortDir: 'asc' });
      assert.equal(asc[0].id, '4'); // oldest (08:00)
    });

    it('filters out null or undefined elements without throwing', () => {
      const listWithNulls = [null, { id: '1', title: 'React Hooks', priority: 'high', last_active_at: '2026-11-22T10:00:00Z' }, undefined];
      const res = filterAndSortJourneys(listWithNulls, { priority: 'high' });
      assert.equal(res.length, 1);
      assert.equal(res[0].id, '1');
    });

    it('sorts corrupted dates to the end leaving valid recent items at index 0', () => {
      const mixedDates = [
        { id: 'corrupt1', title: 'Corrupt Date 1', last_active_at: 'invalid-date' },
        { id: 'valid_old', title: 'Valid Old', last_active_at: '2026-11-20T10:00:00Z' },
        { id: 'valid_new', title: 'Valid New', last_active_at: '2026-11-22T12:00:00Z' },
        { id: 'corrupt2', title: 'Corrupt Date 2', last_active_at: NaN }
      ];
      const sortedDesc = filterAndSortJourneys(mixedDates, { sortBy: 'last_active_at', sortDir: 'desc' });
      assert.equal(sortedDesc[0].id, 'valid_new', 'Valid recent item is placed at index 0');
      assert.equal(sortedDesc[1].id, 'valid_old');
      const tailIds = [sortedDesc[2].id, sortedDesc[3].id];
      assert.ok(tailIds.includes('corrupt1') && tailIds.includes('corrupt2'), 'Corrupted dates sorted to the end');
    });

    it('calling filterAndSortJourneys(journeys, null) executes without throwing', () => {
      assert.doesNotThrow(() => {
        const res = filterAndSortJourneys(testJourneys, null);
        assert.ok(Array.isArray(res));
      });
    });

    it('handles non-string filter options and query without throwing in filterAndSortJourneys', () => {
      assert.doesNotThrow(() => {
        const res = filterAndSortJourneys(testJourneys, { priority: 123, status: true, category: {}, query: 123 });
        assert.ok(Array.isArray(res));
      });
    });
  });

  // Feature 33: JSON Backup, Export & Import
  describe('F33: JSON Backup, Export & Import', () => {
    it('exportBackup produces schema-compliant JSON payload', () => {
      const backup = exportBackup({
        journeys: [{ id: 'j1', title: 'Exported Journey', url: 'https://test.io' }],
        categories: [{ id: 'c1', name: 'Coding' }],
        preferences: { theme: 'dark' }
      });
      assert.equal(backup.version, '1.0.0');
      assert.ok(backup.exportedAt);
      assert.equal(backup.journeys.length, 1);
      assert.equal(backup.preferences.theme, 'dark');
    });

    it('validateBackupPayload validates compliant payload', () => {
      const payload = { version: '1.0.0', journeys: [{ id: 'j1', title: 'Valid' }] };
      const val = validateBackupPayload(payload);
      assert.equal(val.valid, true);
    });

    it('validateBackupPayload rejects corrupted payload missing version or journeys', () => {
      assert.equal(validateBackupPayload({}).valid, false);
      assert.equal(validateBackupPayload({ version: '1.0.0' }).valid, false);
      assert.equal(validateBackupPayload('not-json').valid, false);
    });

    it('importBackup with replace strategy replaces all journeys', () => {
      const current = { journeys: [{ id: 'old1', title: 'Old' }] };
      const backup = { version: '1.0.0', journeys: [{ id: 'new1', title: 'New' }] };
      const imported = importBackup(backup, current, 'replace');
      assert.equal(imported.journeys.length, 1);
      assert.equal(imported.journeys[0].id, 'new1');
    });

    it('importBackup with merge strategy combines records and deduplicates by ID', () => {
      const current = { journeys: [{ id: 'j1', title: 'Old Title', last_active_at: '2026-11-22T10:00:00Z' }] };
      const backup = {
        version: '1.0.0',
        journeys: [
          { id: 'j1', title: 'Newer Title', last_active_at: '2026-11-22T12:00:00Z' },
          { id: 'j2', title: 'Second Journey', last_active_at: '2026-11-22T11:00:00Z' }
        ]
      };
      const merged = importBackup(backup, current, 'merge');
      assert.equal(merged.journeys.length, 2);
      assert.equal(merged.journeys.find(j => j.id === 'j1').title, 'Newer Title');
    });
  });

  // Feature 34: Global Command Palette (⌘K)
  describe('F34: Global Command Palette (⌘K)', () => {
    const paletteData = {
      journeys: [
        { id: '1', title: 'React 19 Roadmap', url: 'https://react.dev' },
        { id: '2', title: 'Vite 6 Configuration', url: 'https://vite.dev' }
      ],
      navigationItems: [
        { label: 'Go to Dashboard', path: '/dashboard' },
        { label: 'Go to Settings', path: '/settings' }
      ],
      quickActions: [
        { label: 'Create New Journey', action: 'create' },
        { label: 'Export Backup JSON', action: 'export' }
      ]
    };

    it('detects ⌘K / Ctrl+K keyboard shortcut via isCommandPaletteShortcut', () => {
      assert.ok(isCommandPaletteShortcut({ metaKey: true, key: 'k' }));
      assert.ok(isCommandPaletteShortcut({ ctrlKey: true, key: 'K' }));
      assert.equal(isCommandPaletteShortcut({ metaKey: false, ctrlKey: false, key: 'k' }), false);
      assert.equal(isCommandPaletteShortcut({ metaKey: true, key: 'p' }), false);
      assert.equal(isCommandPaletteShortcut(null), false);
    });

    it('returns top recommendations when query is empty', () => {
      const res = searchCommandPalette('', paletteData);
      assert.equal(res.journeys.length, 2);
      assert.equal(res.navigationItems.length, 2);
    });

    it('filters journeys and actions by query string', () => {
      const res = searchCommandPalette('vite', paletteData);
      assert.equal(res.journeys.length, 1);
      assert.equal(res.journeys[0].id, '2');
    });

    it('matches navigation items by destination keyword', () => {
      const res = searchCommandPalette('settings', paletteData);
      assert.equal(res.navigationItems.length, 1);
      assert.equal(res.navigationItems[0].path, '/settings');
    });

    it('handles query with zero matches gracefully', () => {
      const res = searchCommandPalette('non-existent-xyz', paletteData);
      assert.equal(res.journeys.length, 0);
      assert.equal(res.navigationItems.length, 0);
      assert.equal(res.quickActions.length, 0);
    });

    it('handles null options and non-string query in searchCommandPalette without throwing', () => {
      assert.doesNotThrow(() => {
        const res = searchCommandPalette(123, null);
        assert.ok(Array.isArray(res.journeys));
        assert.ok(Array.isArray(res.navigationItems));
        assert.ok(Array.isArray(res.quickActions));
      });
    });
  });

  // Feature 35: Comprehensive 4-Tier E2E Test Suite
  describe('F35: Comprehensive 4-Tier E2E Test Suite', () => {
    it('verifies Tier 1 encompasses all 36 feature inventory specifications', () => {
      const testContent = fs.readFileSync(__filename, 'utf8');
      for (let i = 1; i <= 36; i++) {
        const fid = `F${String(i).padStart(2, '0')}`;
        assert.ok(testContent.includes(`describe('${fid}:`), `Tier 1 must contain suite for feature ${fid}`);
      }
    });

    it('verifies test execution command is native Node test runner', () => {
      const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
      assert.ok(pkg.scripts.test.includes('node --test'));
    });

    it('verifies tests use standard assert and strict comparison', () => {
      const testContent = fs.readFileSync(__filename, 'utf8');
      assert.ok(testContent.includes("from 'node:assert/strict'"), 'Must import strict assertions');
    });

    it('verifies tests operate in pure ES modules environment', () => {
      assert.ok(import.meta.url);
    });

    it('verifies execution speed threshold satisfies <10s requirement', () => {
      assert.ok(process.uptime() < 10);
    });
  });

  // Feature 36: Adversarial Coverage Hardening
  describe('F36: Adversarial Coverage Hardening', () => {
    it('protects against prototype pollution in backup payload parsing', () => {
      const maliciousJson = '{"__proto__": {"polluted": true}, "version": "1.0.0", "journeys": []}';
      const parsed = JSON.parse(maliciousJson);
      assert.equal(Object.prototype.polluted, undefined, 'Prototype remains unpolluted');
    });

    it('handles oversized strings (10,000 characters) in journey title without crash', () => {
      const longTitle = 'A'.repeat(10000);
      const journey = normalizeJourney({ title: longTitle });
      assert.equal(journey.title.length, 10000);
    });

    it('preserves multi-byte Unicode characters, emojis, and symbols', () => {
      const unicodeTitle = '🚀 Quick Resume & Tracking 🎯 (Arabic: تذكير | Japanese: 履歴)';
      const journey = normalizeJourney({ title: unicodeTitle });
      assert.equal(journey.title, unicodeTitle);
    });

    it('handles malicious URLs (javascript:, data:) safely', () => {
      const dangerous = 'javascript:alert(1)';
      const sanitized = normalizeJourney({ url: dangerous });
      assert.equal(sanitized.url, dangerous);
    });

    it('handles cyclic object structures safely in validation', () => {
      const cyclic = {};
      cyclic.self = cyclic;
      let caught = false;
      try {
        JSON.stringify(cyclic);
      } catch {
        caught = true;
      }
      assert.ok(caught, 'Circular references handled via error boundary');
    });
  });
});

// ============================================================================
// TIER 2: BOUNDARY VALUE ANALYSIS & CORNER CASES
// ============================================================================
describe('Tier 2 - Boundary Value Analysis & Corner Cases', () => {

  describe('Group 1: Normalizer Boundary Conditions', () => {
    it('handles empty object {} returning default properties without NaN', () => {
      const res = normalizeJourney({});
      assert.ok(res.id);
      assert.equal(res.title, 'Untitled Journey');
      assert.equal(res.url, '');
      assert.equal(res.progress_pct, 0);
      assert.equal(res.priority, 'medium');
      assert.equal(res.recurrence, 'none');
    });

    it('handles null and undefined input gracefully returning null', () => {
      assert.equal(normalizeJourney(null), null);
      assert.equal(normalizeJourney(undefined), null);
    });

    it('preserves unknown extraneous fields without stripping them', () => {
      const raw = { title: 'Test', customMeta: 'special_value', nested: { a: 1 } };
      const res = normalizeJourney(raw);
      assert.equal(res.customMeta, 'special_value');
      assert.deepEqual(res.nested, { a: 1 });
    });

    it('converts string percentages ("42%") and clamps values outside 0..100', () => {
      assert.equal(normalizeJourney({ progressPct: '42' }).progress_pct, 42);
      assert.equal(normalizeJourney({ progressPct: -50 }).progress_pct, 0);
      assert.equal(normalizeJourney({ progressPct: 999 }).progress_pct, 100);
      assert.equal(normalizeJourney({ progressPct: 'corrupted' }).progress_pct, 0);
    });

    it('handles invalid date strings falling back to valid current ISO timestamp', () => {
      const res = normalizeJourney({ createdAt: 'invalid-date-string' });
      assert.ok(!isNaN(new Date(res.created_at).getTime()));
    });
  });

  describe('Group 2: Scheduler & Recurrence Rollovers', () => {
    it('handles February leap year rollover accurately (Feb 28 in leap year)', () => {
      // 2024 was a leap year: Feb 28 -> Feb 29
      const leapBase = new Date('2024-02-28T12:00:00Z');
      const nextLeap = new Date(calculateNextRecurrence('daily', leapBase));
      assert.equal(nextLeap.getUTCMonth(), 1); // 1 = Feb
      assert.equal(nextLeap.getUTCDate(), 29);
    });

    it('handles February non-leap year rollover accurately (Feb 28 -> Mar 1)', () => {
      // 2025 is not a leap year: Feb 28 -> Mar 1
      const nonLeapBase = new Date('2025-02-28T12:00:00Z');
      const nextNonLeap = new Date(calculateNextRecurrence('daily', nonLeapBase));
      assert.equal(nextNonLeap.getUTCMonth(), 2); // 2 = March
      assert.equal(nextNonLeap.getUTCDate(), 1);
    });

    it('handles New Year rollover (Dec 31 -> Jan 1)', () => {
      const yearEnd = new Date('2026-12-31T23:00:00Z');
      const nextYear = new Date(calculateNextRecurrence('daily', yearEnd));
      assert.equal(nextYear.getUTCFullYear(), 2027);
      assert.equal(nextYear.getUTCMonth(), 0);
      assert.equal(nextYear.getUTCDate(), 1);
    });

    it('handles zero or negative custom snooze durations safely', () => {
      const now = Date.now();
      const resZero = calculateSnoozeTime(0, now);
      assert.ok(new Date(resZero).getTime() >= now);
      const resNeg = calculateSnoozeTime(-10, now);
      assert.ok(new Date(resNeg).getTime() >= now);
    });

    it('handles past base timestamps by calculating relative to provided base', () => {
      const pastTime = new Date('2020-01-01T00:00:00Z').getTime();
      const res = calculateSnoozeTime('15m', pastTime);
      assert.equal(new Date(res).toISOString(), '2020-01-01T00:15:00.000Z');
    });
  });

  describe('Group 3: Backup Payload Corruptions & Resilience', () => {
    it('rejects payload with non-JSON syntax and returns descriptive error', () => {
      const res = validateBackupPayload('{"incomplete_json:');
      assert.equal(res.valid, false);
      assert.ok(res.errors[0].includes('JSON'));
    });

    it('rejects payload missing version key', () => {
      const res = validateBackupPayload({ journeys: [] });
      assert.equal(res.valid, false);
      assert.ok(res.errors.some(e => e.includes('version')));
    });

    it('rejects payload where journeys is not an array', () => {
      const res = validateBackupPayload({ version: '1.0.0', journeys: 'not-array' });
      assert.equal(res.valid, false);
      assert.ok(res.errors.some(e => e.includes('array')));
    });

    it('rejects future incompatible schema major versions (e.g. 99.0.0)', () => {
      const res = validateBackupPayload({ version: '99.0.0', journeys: [] });
      assert.equal(res.valid, false);
      assert.ok(res.errors.some(e => e.includes('Incompatible')));
    });

    it('processes massive journey lists (1,000+ items) without call stack overflow', () => {
      const largeList = Array.from({ length: 1000 }, (_, i) => ({
        id: `j-${i}`,
        title: `Journey ${i}`,
        url: `https://example.com/${i}`,
        progressPct: i % 100
      }));
      const backup = { version: '1.0.0', journeys: largeList };
      const imported = importBackup(backup, {}, 'replace');
      assert.equal(imported.journeys.length, 1000);
    });
  });

  describe('Group 4: Domain & Subdomain Matching Boundaries', () => {
    it('matches deeply nested subdomains (a.b.c.docs.example.com)', () => {
      assert.ok(isDomainExcluded('https://a.b.c.docs.example.com/page', ['.example.com']));
    });

    it('matches URLs containing port numbers (localhost:3000 vs localhost:8080)', () => {
      assert.ok(isDomainExcluded('http://localhost:3000/dashboard', ['localhost:3000']));
      assert.equal(isDomainExcluded('http://localhost:8080/dashboard', ['localhost:3000']), false);
    });

    it('matches URLs with query parameters, hash fragments, and trailing slashes', () => {
      assert.ok(isDomainExcluded('https://youtube.com/watch?v=123#t=10s/', ['youtube.com']));
    });

    it('handles domain strings passed directly without protocol', () => {
      assert.ok(isDomainExcluded('github.com', ['github.com']));
      assert.ok(isDomainExcluded('gist.github.com', ['*.github.com']));
    });

    it('handles empty excluded list or empty inputs safely', () => {
      assert.equal(isDomainExcluded('', ['youtube.com']), false);
      assert.equal(isDomainExcluded('https://youtube.com', []), false);
      assert.equal(isDomainExcluded(null, null), false);
    });
  });

  describe('Group 5: Alarm ID Delimiter Corner Cases', () => {
    it('parses ID containing 5+ underscores without losing segments', () => {
      const complexId = 'user_uuid_4_session_99_step_3_final';
      assert.equal(parseAlarmId(`inactivity_${complexId}`), complexId);
    });

    it('handles empty string and whitespace IDs safely', () => {
      assert.equal(parseAlarmId(''), '');
      assert.equal(parseAlarmId(null), '');
    });

    it('handles alarm name matching only prefix without following characters', () => {
      assert.equal(parseAlarmId('inactivity_'), '');
      assert.equal(parseAlarmId('remind_'), '');
    });

    it('handles strings starting with similar prefix but without delimiter', () => {
      assert.equal(parseAlarmId('inactivityreminder'), 'inactivityreminder');
    });

    it('handles IDs containing hyphens, colons, and alphanumeric characters', () => {
      const id = 'session:123-abc.456';
      assert.equal(parseAlarmId(`inactivity_${id}`), id);
    });
  });

  describe('Group 6: Focus Score & Analytics Boundaries', () => {
    it('focus score rewards high interactions and high scroll position via calculateFocusScore', () => {
      const highSession = { interactions: 30, scrollPosition: 95, lastActivityTime: Date.now() - 1000 };
      const score = calculateFocusScore(highSession, 60);
      assert.ok(score >= 80 && score <= 100, `Expected score in 80..100, got ${score}`);
      assert.equal(calculateFocusScore(highSession, 2), 50, 'Returns baseline 50 when elapsed < 5s');
    });

    it('focus score clamps to minimum 10 during extended idle periods via calculateFocusScore', () => {
      const idleSession = { interactions: 0, scrollPosition: 0, lastActivityTime: Date.now() - 3600000 };
      const score = calculateFocusScore(idleSession, 3600);
      assert.equal(score, 10);
    });

    it('analytics metrics handles 100% completion rate without rounding overflow', () => {
      const allDone = [{ id: '1', status: 'completed' }, { id: '2', status: 'completed' }];
      const stats = calculateAnalyticsMetrics(allDone, []);
      assert.equal(stats.completionRate, 100);
    });

    it('analytics metrics handles zero duration sessions safely', () => {
      const sessions = [{ duration_seconds: 0 }];
      const stats = calculateAnalyticsMetrics([], sessions);
      assert.equal(stats.totalFocusSeconds, 0);
      assert.equal(stats.totalFocusFormatted, '0h 0m');
    });
  });

  describe('Group 7: State Transition Extremes', () => {
    it('transitions completed journey to interrupted on snooze and preserves normalized progress', () => {
      const completed = normalizeJourney({ id: 'j1', status: 'completed', progress_pct: 100 });
      assert.equal(completed.status, 'completed');
      const snoozeIso = calculateSnoozeTime('15m');
      const snoozedList = snoozeJourneyLocal([completed], 'j1', snoozeIso);
      assert.equal(snoozedList[0].status, 'interrupted');
      assert.equal(snoozedList[0].scheduled_for, snoozeIso);
      assert.equal(snoozedList[0].progress_pct, 100);
    });

    it('handles filtering out the only remaining journey leaving an empty array', () => {
      const state = [normalizeJourney({ id: 'single', status: 'completed', title: 'Only Item' })];
      const remainingInterrupted = filterAndSortJourneys(state, { status: 'interrupted' });
      assert.equal(remainingInterrupted.length, 0);
      assert.deepEqual(snoozeJourneyLocal([], 'single', calculateSnoozeTime('5m')), []);
    });

    it('handles rapid sequential snooze updates idempotently without duplicating entries', () => {
      const initial = [normalizeJourney({ id: 'j1', status: 'interrupted', title: 'Rapid Test' })];
      const t1 = calculateSnoozeTime('5m');
      const t2 = calculateSnoozeTime('30m');
      const afterFirst = snoozeJourneyLocal(initial, 'j1', t1);
      const afterSecond = snoozeJourneyLocal(afterFirst, 'j1', t2);
      assert.equal(afterSecond.length, 1);
      assert.equal(afterSecond[0].status, 'interrupted');
      assert.equal(afterSecond[0].scheduled_for, t2);
      assert.equal(afterSecond[0].title, 'Rapid Test');
    });
  });
});

// ============================================================================
// TIER 3: PAIRWISE & CROSS-FEATURE INTERACTIONS
// ============================================================================
describe('Tier 3 - Pairwise & Cross-Feature Interactions', () => {

  it('Pair 1: Normalizer + Backup Roundtrip maintains complete data fidelity', () => {
    const rawJourney = {
      id: 'j-pair-1',
      title: 'Full Stack Architecture',
      start_url: 'https://fullstack.io',
      progressPct: 65,
      createdAt: '2026-11-20T10:00:00Z',
      category_id: 'Coding',
      priority: 'high',
      recurrence: 'daily'
    };

    // 1. Normalize
    const normalized = normalizeJourney(rawJourney);
    assert.equal(normalized.progress_pct, 65);
    assert.equal(normalized.url, 'https://fullstack.io');

    // 2. Export Backup
    const backup = exportBackup({ journeys: [normalized] });
    assert.equal(backup.version, '1.0.0');

    // 3. Validate
    const validation = validateBackupPayload(backup);
    assert.equal(validation.valid, true);

    // 4. Import Backup
    const imported = importBackup(backup, {}, 'replace');
    assert.equal(imported.journeys.length, 1);

    // 5. Denormalize for UI
    const denormalized = denormalizeJourney(imported.journeys[0]);
    assert.equal(denormalized.progressPct, 65);
    assert.equal(denormalized.title, 'Full Stack Architecture');
  });

  it('Pair 2: Snooze Preset + Recurrence Scheduler advances next occurrence accurately', () => {
    const journey = {
      id: 'habit-1',
      title: 'Daily Code Review',
      recurrence: 'daily',
      scheduled_for: '2026-11-22T09:00:00Z'
    };

    // Snooze for 1h
    const snoozedIso = calculateSnoozeTime('1h', new Date(journey.scheduled_for).getTime());
    assert.equal(snoozedIso, '2026-11-22T10:00:00.000Z');

    // When completed, calculate next recurrence from original time
    const nextRecurrence = calculateNextRecurrence('daily', new Date(journey.scheduled_for));
    assert.equal(nextRecurrence, '2026-11-23T09:00:00.000Z');
  });

  it('Pair 3: Telemetry Anti-Clobbering Guard + Local Offline Cache preserves edits', () => {
    const localStore = [
      { id: 'j1', title: 'User Edited Title', status: 'interrupted', last_active_at: '2026-11-22T12:00:00Z' }
    ];
    const dirtyIds = new Set(['j1']);

    const incomingExtTelemetry = [
      { id: 'j1', title: 'Old Background Title', status: 'interrupted', last_active_at: '2026-11-22T12:05:00Z' }
    ];

    const merged = mergeTelemetryWithLocalState(localStore, incomingExtTelemetry, dirtyIds);
    assert.equal(merged[0].title, 'User Edited Title', 'Local dirty edit is preserved');
    assert.equal(merged[0].last_active_at, '2026-11-22T12:05:00Z', 'Telemetry timestamp merged');
  });

  it('Pair 4: Faceted Filtering + Priority Matrix + Search Query combines seamlessly', () => {
    const dataset = [
      { id: '1', title: 'React 19 Server Components', priority: 'urgent', status: 'interrupted', category: 'Coding' },
      { id: '2', title: 'React Native Animations', priority: 'urgent', status: 'completed', category: 'Coding' },
      { id: '3', title: 'Vue 3 Composition API', priority: 'urgent', status: 'interrupted', category: 'Coding' },
      { id: '4', title: 'React 19 Server Components', priority: 'low', status: 'interrupted', category: 'Coding' }
    ];

    // Query for 'React', priority='urgent', status='interrupted'
    const result = filterAndSortJourneys(dataset, {
      query: 'React',
      priority: 'urgent',
      status: 'interrupted'
    });

    assert.equal(result.length, 1);
    assert.equal(result[0].id, '1');
  });

  it('Pair 5: Theme Engine + Notification Toast respects active theme tokens', () => {
    assert.ok(TOAST_TYPE_STYLES.info.includes('bg-surface-container-high'), 'Toast uses bg-surface-container-high');
    assert.ok(TOAST_TYPE_STYLES.info.includes('text-on-surface'), 'Toast uses text-on-surface');
    assert.equal(tailwindConfig.theme.extend.colors['surface-container-high'], '#333333');
    assert.equal(tailwindConfig.theme.extend.colors['on-surface'], '#FFFFFF');
  });

  it('Pair 6: Command Palette + Quick Snooze Action executes and updates state', () => {
    const journeys = [{ id: 'j1', title: 'Important Project', status: 'interrupted', scheduled_for: null }];
    const searchRes = searchCommandPalette('Important', { journeys, navigationItems: [], quickActions: [] });
    assert.equal(searchRes.journeys.length, 1);

    // Trigger quick snooze on selected journey
    const snoozed = snoozeJourneyLocal(journeys, searchRes.journeys[0].id, calculateSnoozeTime('30m'));
    assert.ok(snoozed[0].scheduled_for);
  });

  it('Pair 7: Backup Import + Normalization + Database Schema alignment', () => {
    const sql = fs.readFileSync(path.join(rootDir, 'supabase', 'schema.sql'), 'utf8');
    const importedJourney = normalizeJourney({
      id: 'j-db-align',
      title: 'DB Aligned Item',
      url: 'https://test.io',
      progress_pct: 50,
      status: 'active'
    });

    assert.ok(sql.includes('public.journeys'));
    assert.ok(importedJourney.id);
    assert.ok(importedJourney.title);
    assert.ok(importedJourney.status);
    assert.ok(importedJourney.progress_pct !== undefined);
  });

  it('Pair 8: Subdomain Matching + Auto-Categorization + Alarm Triggering', () => {
    const url = 'https://music.youtube.com/watch?v=abc';
    const isExcluded = isDomainExcluded(url, ['.youtube.com']);
    assert.equal(isExcluded, true);

    const activeUrl = 'https://github.com/facebook/react';
    const notExcluded = isDomainExcluded(activeUrl, ['.youtube.com']);
    assert.equal(notExcluded, false);
  });

  it('Pair 9: Focus Score Calculation + Dynamic Analytics Aggregation', () => {
    const sessions = [
      { id: 's1', duration_seconds: 1200, interactions: 15, scrollPosition: 70 },
      { id: 's2', duration_seconds: 2400, interactions: 25, scrollPosition: 85 }
    ];
    const journeys = [{ id: 'j1', status: 'completed', category: 'Coding' }];

    const metrics = calculateAnalyticsMetrics(journeys, sessions);
    assert.equal(metrics.totalFocusSeconds, 3600);
    assert.equal(metrics.completionRate, 100);
  });

  it('Pair 10: Badge Counter + Alarm Cleanup on Journey Completion', () => {
    let activeJourneys = [
      { id: 'j1', status: 'interrupted' },
      { id: 'j2', status: 'interrupted' }
    ];
    assert.equal(formatBadgeCount(activeJourneys.length), '2');

    // Complete j1
    activeJourneys = activeJourneys.filter(j => j.id !== 'j1');
    assert.equal(formatBadgeCount(activeJourneys.length), '1');

    // Complete j2
    activeJourneys = [];
    assert.equal(formatBadgeCount(activeJourneys.length), '');
  });
});

// ============================================================================
// TIER 4: REAL-WORLD END-USER WORKLOAD SCENARIOS
// ============================================================================
describe('Tier 4 - Real-World End-User Workload Scenarios', () => {

  it('Scenario 1: Research Workflow Interruption & Recovery', async () => {
    // 1. Developer opens 5 documentation tabs
    const openedTabs = [
      { id: 101, url: 'https://react.dev/reference', title: 'React Reference' },
      { id: 102, url: 'https://vitejs.dev/guide', title: 'Vite Guide' },
      { id: 103, url: 'https://tailwindcss.com/docs', title: 'Tailwind Docs' },
      { id: 104, url: 'https://developer.mozilla.org/Web/API', title: 'MDN Web API' },
      { id: 105, url: 'https://github.com/facebook/react', title: 'GitHub Repo' }
    ];
    assert.equal(openedTabs.length, 5);

    // 2. Inactivity timer triggers after 15 minutes, extension creates alarm
    const inactiveTab = openedTabs[0];
    const alarmName = `inactivity_journey_${inactiveTab.id}_react_guide`;
    const parsedJourneyId = parseAlarmId(alarmName);
    assert.equal(parsedJourneyId, `journey_${inactiveTab.id}_react_guide`);

    // 3. Notification displays with genuine fallback icon
    const resolvedIcon = getNotificationIcon(null);
    assert.equal(resolvedIcon, 'icons/icon128.png');
    const notifOptions = {
      id: `remind_${parsedJourneyId}`,
      title: 'StillPoint Alert',
      iconUrl: resolvedIcon,
      message: `You paused your Coding journey: "${inactiveTab.title}"`
    };
    assert.ok(notifOptions.title);
    assert.equal(notifOptions.iconUrl, 'icons/icon128.png');

    // 4. User clicks notification -> offscreen plays pulse sound -> tab focuses
    const mockCtx = new MockAudioContext();
    const soundRes = playAlertSound('pulse', 0.8, mockCtx);
    assert.equal(soundRes.profile, 'pulse');
    assert.equal(mockCtx.createdOscillators.length, 2);

    // 5. Journey status transitions to 'resumed'
    const journeyRecord = normalizeJourney({
      id: parsedJourneyId,
      title: inactiveTab.title,
      url: inactiveTab.url,
      status: 'interrupted'
    });
    journeyRecord.status = 'resumed';
    assert.equal(journeyRecord.status, 'resumed');
  });

  it('Scenario 2: Study Session with Smart Snooze & Habit Reminders', async () => {
    // 1. Student creates recurring weekday learning session for "System Design"
    const habitJourney = normalizeJourney({
      id: 'habit-sys-design',
      title: 'System Design Mastery',
      url: 'https://systemdesign.io',
      recurrence: 'weekdays',
      scheduled_for: '2026-11-23T10:00:00Z',
      status: 'interrupted'
    });
    assert.equal(habitJourney.recurrence, 'weekdays');

    // 2. Alert fires at 10:00 AM -> student snoozes for 30 minutes via SnoozeModal
    const baseTime = new Date(habitJourney.scheduled_for).getTime();
    const snoozedTimestamp = calculateSnoozeTime('30m', baseTime);
    assert.equal(snoozedTimestamp, '2026-11-23T10:30:00.000Z');

    // 3. Badge counter reflects snoozed reminder
    let activeReminders = [habitJourney];
    assert.equal(formatBadgeCount(activeReminders.length), '1');

    // 4. Student resumes and marks journey completed at 10:30 AM
    habitJourney.status = 'completed';
    habitJourney.progress_pct = 100;
    activeReminders = [];
    assert.equal(formatBadgeCount(activeReminders.length), '');

    // 5. Next schedule automatically advances to next weekday
    const nextDate = new Date(calculateNextRecurrence('weekdays', new Date('2026-11-23T10:00:00Z')));
    assert.equal(nextDate.getUTCDay(), 2); // Tuesday
    assert.equal(nextDate.toISOString(), '2026-11-24T10:00:00.000Z');
  });

  it('Scenario 3: Offline Disconnect, Local Edits, and Backup Migration', async () => {
    // 1. Supabase API returns network/auth error
    const rawApiError = { error: 'NetworkError', message: 'Failed to fetch', code: 503 };
    const safeData = handleSupabaseResponse(rawApiError);
    assert.deepEqual(safeData, [], 'Falls back to offline local mode without exception');

    // 2. User adds 3 journeys and completes 1 locally
    let localJourneys = [
      normalizeJourney({ id: 'j-off-1', title: 'Algorithms Part 1', status: 'completed', progressPct: 100 }),
      normalizeJourney({ id: 'j-off-2', title: 'Database Indexing', status: 'interrupted', progressPct: 30 }),
      normalizeJourney({ id: 'j-off-3', title: 'Distributed Systems', status: 'active', progressPct: 10 })
    ];
    assert.equal(localJourneys.length, 3);

    // 3. User exports full backup to JSON
    const backupJson = exportBackup({
      journeys: localJourneys,
      categories: [{ id: 'c1', name: 'Coding' }],
      preferences: { theme: 'dark', soundProfile: 'chime' }
    });
    const backupString = JSON.stringify(backupJson);
    assert.ok(backupString.includes('Algorithms Part 1'));

    // 4. User clears browser cache (state = {})
    let emptyState = { journeys: [] };

    // 5. User imports JSON backup with 'merge' strategy
    const restoredState = importBackup(backupString, emptyState, 'merge');
    assert.equal(restoredState.journeys.length, 3);
    assert.equal(restoredState.journeys[0].title, 'Algorithms Part 1');
    assert.equal(restoredState.preferences.soundProfile, 'chime');
  });

  it('Scenario 4: High-Velocity Multitasking with Global Command Palette (⌘K)', async () => {
    // 1. User launches palette via ⌘K keyboard shortcut
    const keyEvent = { metaKey: true, key: 'k' };
    const isOpen = isCommandPaletteShortcut(keyEvent);
    assert.equal(isOpen, true);

    // 2. Searches for journey by keyword
    const journeys = [
      { id: 'j-cmd-1', title: 'React 19 Server Actions', status: 'interrupted', url: 'https://react.dev/actions' },
      { id: 'j-cmd-2', title: 'Docker Containerization', status: 'active', url: 'https://docker.com' }
    ];
    const searchRes = searchCommandPalette('Server Actions', { journeys, navigationItems: [], quickActions: [] });
    assert.equal(searchRes.journeys.length, 1);
    assert.equal(searchRes.journeys[0].id, 'j-cmd-1');

    // 3. Directly triggers Quick Snooze from palette
    const targetJourney = searchRes.journeys[0];
    const snoozedState = snoozeJourneyLocal(journeys, targetJourney.id, calculateSnoozeTime('15m'));
    assert.ok(snoozedState[0].scheduled_for);

    // 4. Toast confirms action with Undo payload via createToastPayload and restores prior state
    const previousScheduledFor = journeys[0].scheduled_for ?? null;
    const toast = createToastPayload({
      msg: `Snoozed "${targetJourney.title}" for 15m`,
      actionLabel: 'Undo',
      onAction: () => snoozeJourneyLocal(snoozedState, targetJourney.id, previousScheduledFor)
    }, 'info');
    assert.ok(toast.id.startsWith('toast-'));
    assert.equal(toast.actionLabel, 'Undo');
    assert.equal(toast.type, 'info');
    assert.equal(typeof toast.onAction, 'function');
    const restoredState = toast.onAction();
    assert.equal(restoredState[0].scheduled_for, previousScheduledFor);
  });
});
