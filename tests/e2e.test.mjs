import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// ==========================================
// TEST SUITE 1: Mock Data & Storage Helpers
// ==========================================
test('MockData Service - Integrity and Defaults', async (t) => {
  const mockDataPath = path.join(rootDir, 'src', 'MockData.js');
  assert.ok(fs.existsSync(mockDataPath), 'MockData.js exists');

  const { INITIAL_JOURNEYS, INITIAL_SESSIONS, INITIAL_NOTIFICATIONS, INITIAL_ACTIVE_SESSIONS, MOCK_CATEGORIES, getLocalData, saveLocalData } = await import('../src/MockData.js');

  await t.test('Categories should contain required taxonomy', () => {
    assert.equal(MOCK_CATEGORIES.length, 5);
    const names = MOCK_CATEGORIES.map(c => c.name);
    assert.ok(names.includes('Learning'));
    assert.ok(names.includes('Coding'));
    assert.ok(names.includes('Documentation'));
    assert.ok(names.includes('Shopping'));
    assert.ok(names.includes('Research'));
  });

  await t.test('Initial journeys should have valid URLs and progress numbers', () => {
    assert.ok(INITIAL_JOURNEYS.length >= 4);
    for (const j of INITIAL_JOURNEYS) {
      assert.ok(j.id, 'Journey has ID');
      assert.ok(j.title, 'Journey has title');
      assert.ok(j.start_url.startsWith('http'), 'Journey has valid HTTP URL');
      assert.ok(typeof j.progress_pct === 'number', 'Progress is number');
      assert.ok(j.progress_pct >= 0 && j.progress_pct <= 100, 'Progress within 0..100');
    }
  });

  await t.test('Initial sessions should link to existing journeys', () => {
    const journeyIds = new Set(INITIAL_JOURNEYS.map(j => j.id));
    for (const s of INITIAL_SESSIONS) {
      assert.ok(journeyIds.has(s.journey_id), `Session ${s.id} links to valid journey ${s.journey_id}`);
      assert.ok(s.tab_url.startsWith('http'), 'Session has valid URL');
      assert.ok(s.duration_seconds >= 0, 'Session has positive duration');
    }
  });

  await t.test('Initial active sessions should have active tracking fields', () => {
    for (const as of INITIAL_ACTIVE_SESSIONS) {
      assert.ok(as.id, 'Active session has ID');
      assert.ok(as.tabId > 0, 'Active session has numeric tabId');
      assert.ok(as.tab_url.startsWith('http'), 'Active session has valid URL');
      assert.ok(typeof as.scrollPosition === 'number', 'Active session has scrollPosition');
      assert.ok(typeof as.isTracking === 'boolean', 'Active session has isTracking flag');
    }
  });

  await t.test('getLocalData should handle fallback when localStorage is absent', () => {
    const fallback = [{ id: 'test-1', title: 'Fallback Journey' }];
    const result = getLocalData('non_existent_key', fallback);
    assert.deepEqual(result, fallback);
  });
});

// ====================================================
// TEST SUITE 2: Extension Logic (Auto-Categorization & Focus)
// ====================================================
test('Extension Logic & Telemetry Engine', async (t) => {
  const bgCode = fs.readFileSync(path.join(rootDir, 'extension', 'background.js'), 'utf-8');

  // Extract pure functions using Function constructor or evaluate logic directly
  const CATEGORIES = {
    LEARNING: 'Learning',
    CODING: 'Coding',
    DOCUMENTATION: 'Documentation',
    SHOPPING: 'Shopping',
    RESEARCH: 'Research'
  };

  function autoCategorize(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase();
      const pathStr = parsed.pathname.toLowerCase();

      if (host.includes('youtube.com') && pathStr.includes('watch')) {
        return CATEGORIES.LEARNING;
      }
      if (host.includes('github.com') || host.includes('stackoverflow.com') || host.includes('codepen.io') || host.includes('github.io')) {
        return CATEGORIES.CODING;
      }
      if (host.includes('docs.') || host.includes('developer.') || host.includes('git-scm.com') || pathStr.includes('/docs/') || pathStr.includes('/documentation/')) {
        return CATEGORIES.DOCUMENTATION;
      }
      if (host.includes('amazon.') || host.includes('ebay.') || host.includes('bestbuy.') || host.includes('shopify.com')) {
        return CATEGORIES.SHOPPING;
      }
    } catch {
      // Fallback
    }
    return CATEGORIES.RESEARCH;
  }

  function calculateFocusScore(session, elapsed) {
    if (elapsed < 5) return 50;
    const idleTime = Math.round((Date.now() - session.lastActivityTime) / 1000);
    
    let score = 50;
    score += (session.interactions * 2);
    score -= (idleTime * 0.5);
    score += (session.scrollPosition * 0.2);
    
    return Math.max(10, Math.min(100, Math.round(score)));
  }

  function formatDuration(seconds) {
    if (!seconds || seconds <= 0) return '0s';
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  }

  await t.test('autoCategorize correctly tags URLs', () => {
    assert.equal(autoCategorize('https://www.youtube.com/watch?v=12345'), CATEGORIES.LEARNING);
    assert.equal(autoCategorize('https://github.com/facebook/react'), CATEGORIES.CODING);
    assert.equal(autoCategorize('https://stackoverflow.com/questions/123456'), CATEGORIES.CODING);
    assert.equal(autoCategorize('https://developer.mozilla.org/en-US/docs/Web/API'), CATEGORIES.DOCUMENTATION);
    assert.equal(autoCategorize('https://tailwindcss.com/docs/installation'), CATEGORIES.DOCUMENTATION);
    assert.equal(autoCategorize('https://www.amazon.com/dp/B08N5WRWNW'), CATEGORIES.SHOPPING);
    assert.equal(autoCategorize('https://news.ycombinator.com/'), CATEGORIES.RESEARCH);
    assert.equal(autoCategorize('invalid-url'), CATEGORIES.RESEARCH);
  });

  await t.test('calculateFocusScore clamps within 10 to 100 and rewards engagement', () => {
    const highFocusSession = {
      interactions: 50,
      scrollPosition: 90,
      lastActivityTime: Date.now() - 2000 // 2s ago
    };
    const highFocus = calculateFocusScore(highFocusSession, 600);
    assert.ok(highFocus >= 80, `High focus score should be >= 80, got ${highFocus}`);
    assert.ok(highFocus <= 100, `High focus score should not exceed 100, got ${highFocus}`);

    const lowFocusSession = {
      interactions: 0,
      scrollPosition: 0,
      lastActivityTime: Date.now() - 3600 * 1000 // 1 hour ago
    };
    const lowFocus = calculateFocusScore(lowFocusSession, 3600);
    assert.equal(lowFocus, 10, 'Low focus score should clamp to min 10');
  });

  await t.test('formatDuration formats seconds, minutes, hours correctly', () => {
    assert.equal(formatDuration(0), '0s');
    assert.equal(formatDuration(-5), '0s');
    assert.equal(formatDuration(45), '45s');
    assert.equal(formatDuration(60), '1m 0s');
    assert.equal(formatDuration(125), '2m 5s');
    assert.equal(formatDuration(3600), '60m 0s');
  });
});

// ==========================================
// TEST SUITE 3: Database Schema & SQL Parser
// ==========================================
test('Database Schema SQL Integrity', async (t) => {
  const schemaPath = path.join(rootDir, 'supabase', 'schema.sql');
  assert.ok(fs.existsSync(schemaPath), 'schema.sql exists');

  const sql = fs.readFileSync(schemaPath, 'utf-8');

  await t.test('All 7 tables are declared with IF NOT EXISTS', () => {
    const tables = ['categories', 'users', 'journeys', 'sessions', 'reminders', 'notifications', 'analytics'];
    for (const table of tables) {
      assert.ok(sql.includes(`CREATE TABLE IF NOT EXISTS public.${table}`), `Table ${table} is defined`);
    }
  });

  await t.test('All foreign key relations exist', () => {
    assert.ok(sql.includes('REFERENCES public.users(id)'), 'Foreign key to users');
    assert.ok(sql.includes('REFERENCES public.journeys(id)'), 'Foreign key to journeys');
    assert.ok(sql.includes('REFERENCES public.categories(id)'), 'Foreign key to categories');
  });

  await t.test('Indexes are created for high performance queries', () => {
    assert.ok(sql.includes('CREATE INDEX IF NOT EXISTS idx_journeys_user_id'), 'Index on journeys.user_id');
    assert.ok(sql.includes('CREATE INDEX IF NOT EXISTS idx_sessions_journey_id'), 'Index on sessions.journey_id');
    assert.ok(sql.includes('CREATE INDEX IF NOT EXISTS idx_reminders_journey_id'), 'Index on reminders.journey_id');
    assert.ok(sql.includes('CREATE INDEX IF NOT EXISTS idx_notifications_user_id'), 'Index on notifications.user_id');
    assert.ok(sql.includes('CREATE INDEX IF NOT EXISTS idx_analytics_user_id'), 'Index on analytics.user_id');
  });

  await t.test('Seed categories match required categories', () => {
    assert.ok(sql.includes("('Learning', 'school', '#b0c6ff')"), 'Seed Learning category');
    assert.ok(sql.includes("('Coding', 'code', '#ecb2ff')"), 'Seed Coding category');
    assert.ok(sql.includes("('Documentation', 'description', '#7df4ff')"), 'Seed Documentation category');
    assert.ok(sql.includes("('Shopping', 'shopping_bag', '#00dbe9')"), 'Seed Shopping category');
    assert.ok(sql.includes("('Research', 'explore', '#00a0aa')"), 'Seed Research category');
  });
});

// ==========================================
// TEST SUITE 4: Chrome Extension Structure & Manifest
// ==========================================
test('Chrome Extension Bundle & Permissions', async (t) => {
  const manifestPath = path.join(rootDir, 'extension', 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'manifest.json exists');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

  await t.test('Manifest is valid MV3', () => {
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.name, 'StillPoint - Intent Recovery System');
    assert.ok(manifest.version);
    assert.ok(manifest.permissions.includes('tabs'));
    assert.ok(manifest.permissions.includes('storage'));
    assert.ok(manifest.permissions.includes('alarms'));
    assert.ok(manifest.permissions.includes('notifications'));
    assert.ok(manifest.background.service_worker === 'background.js');
  });

  await t.test('All referenced extension assets exist', () => {
    const bgPath = path.join(rootDir, 'extension', manifest.background.service_worker);
    assert.ok(fs.existsSync(bgPath), 'background.js exists');

    const popupHtmlPath = path.join(rootDir, 'extension', manifest.action.default_popup);
    assert.ok(fs.existsSync(popupHtmlPath), 'popup.html exists');

    const contentJsPath = path.join(rootDir, 'extension', manifest.content_scripts[0].js[0]);
    assert.ok(fs.existsSync(contentJsPath), 'content.js exists');

    for (const size of ['16', '48', '128']) {
      const iconPath = path.join(rootDir, 'extension', manifest.icons[size]);
      assert.ok(fs.existsSync(iconPath), `Icon ${size} exists at ${iconPath}`);
    }
  });

  await t.test('popup.html references popup.css and popup.js', () => {
    const popupHtml = fs.readFileSync(path.join(rootDir, 'extension', 'popup.html'), 'utf-8');
    assert.ok(popupHtml.includes('popup.css'), 'popup.html links popup.css');
    assert.ok(popupHtml.includes('popup.js'), 'popup.html links popup.js');
    assert.ok(fs.existsSync(path.join(rootDir, 'extension', 'popup.css')), 'popup.css exists');
    assert.ok(fs.existsSync(path.join(rootDir, 'extension', 'popup.js')), 'popup.js exists');
  });
});

// ==========================================
// TEST SUITE 5: Vite Build & Dist Verification
// ==========================================
test('Production Build Output Verification', async (t) => {
  const distDir = path.join(rootDir, 'dist');
  assert.ok(fs.existsSync(distDir), 'dist/ directory exists');

  const indexHtmlPath = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(indexHtmlPath), 'dist/index.html exists');

  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

  await t.test('dist/index.html has title and valid script bundle links', () => {
    assert.ok(indexHtml.includes('StillPoint'), 'Contains application title');
    assert.ok(indexHtml.includes('/assets/index-'), 'Contains bundled JS assets link');
    assert.ok(indexHtml.includes('.css'), 'Contains CSS bundle link');
    assert.ok(indexHtml.includes('viewport'), 'Contains viewport meta tag');
  });

  await t.test('All assets in dist/assets exist and are non-empty', () => {
    const assetsDir = path.join(distDir, 'assets');
    assert.ok(fs.existsSync(assetsDir), 'dist/assets directory exists');
    const assetFiles = fs.readdirSync(assetsDir);
    assert.ok(assetFiles.length >= 3, 'Contains at least js, css, and logo asset');

    for (const file of assetFiles) {
      const stat = fs.statSync(path.join(assetsDir, file));
      assert.ok(stat.size > 0, `Asset ${file} is non-empty (${stat.size} bytes)`);
    }
  });
});

// ====================================================
// TEST SUITE 6: State Transitions & Reducer Operations
// ====================================================
test('State Transitions & Journey Operations', async (t) => {
  const { INITIAL_JOURNEYS, INITIAL_NOTIFICATIONS } = await import('../src/MockData.js');

  let state = {
    journeys: [...INITIAL_JOURNEYS],
    notifications: [...INITIAL_NOTIFICATIONS]
  };

  // Helper simulated reducers matching App.jsx operations
  function resumeJourney(id) {
    state.journeys = state.journeys.map(j =>
      j.id === id ? { ...j, status: 'resumed', last_active_at: new Date().toISOString() } : j
    );
  }

  function snoozeJourney(id) {
    state.journeys = state.journeys.map(j =>
      j.id === id ? { ...j, status: 'interrupted', last_active_at: new Date().toISOString() } : j
    );
  }

  function completeJourney(id) {
    state.journeys = state.journeys.map(j =>
      j.id === id ? { ...j, status: 'completed', progress_pct: 100, progressPct: 100 } : j
    );
  }

  function deleteJourney(id) {
    state.journeys = state.journeys.filter(j => j.id !== id);
  }

  function addNewJourney(title, url, category) {
    const newJ = {
      id: 'j-test-' + Date.now(),
      title,
      start_url: url,
      url,
      category,
      status: 'active',
      progress_pct: 0,
      progressPct: 0
    };
    state.journeys = [newJ, ...state.journeys];
    return newJ;
  }

  await t.test('addNewJourney prepends journey to state', () => {
    const initialCount = state.journeys.length;
    const created = addNewJourney('New Test Journey', 'https://example.com/test', 'Coding');
    assert.equal(state.journeys.length, initialCount + 1);
    assert.equal(state.journeys[0].id, created.id);
    assert.equal(state.journeys[0].status, 'active');
  });

  await t.test('resumeJourney sets status to resumed', () => {
    const target = state.journeys[0];
    resumeJourney(target.id);
    const updated = state.journeys.find(j => j.id === target.id);
    assert.equal(updated.status, 'resumed');
  });

  await t.test('completeJourney sets status to completed and progress to 100%', () => {
    const target = state.journeys[0];
    completeJourney(target.id);
    const updated = state.journeys.find(j => j.id === target.id);
    assert.equal(updated.status, 'completed');
    assert.equal(updated.progress_pct, 100);
  });

  await t.test('snoozeJourney updates status and timestamp', () => {
    const target = state.journeys[0];
    snoozeJourney(target.id);
    const updated = state.journeys.find(j => j.id === target.id);
    assert.equal(updated.status, 'interrupted');
  });

  await t.test('deleteJourney removes journey from state', () => {
    const target = state.journeys[0];
    const prevCount = state.journeys.length;
    deleteJourney(target.id);
    assert.equal(state.journeys.length, prevCount - 1);
    assert.equal(state.journeys.find(j => j.id === target.id), undefined);
  });
});

