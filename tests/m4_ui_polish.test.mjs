import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Milestone 4: UI/UX Polish & Feedback Systems', () => {
  // Feature 21: Tailwind Border Radius & Scale Tokens
  describe('Feature 21: Tailwind Tokens', () => {
    it('tailwind.config.js restores full border radius to 9999px', () => {
      const content = fs.readFileSync(path.join(rootDir, 'tailwind.config.js'), 'utf8');
      assert.ok(content.includes('"full": "9999px"') || content.includes("'full': '9999px'"), 'Full border-radius must be 9999px');
      assert.ok(!content.includes('"full": "0.75rem"'), 'Must not override full to 0.75rem');
    });

    it('tailwind.config.js defines scale 102 utility', () => {
      const content = fs.readFileSync(path.join(rootDir, 'tailwind.config.js'), 'utf8');
      assert.ok(content.includes('"102": "1.02"') || content.includes("'102': '1.02'"), 'scale 102 should be 1.02');
    });
  });

  // Feature 22: Dual-Theme Engine
  describe('Feature 22: Dual-Theme Light/Dark Engine', () => {
    it('src/context/ThemeContext.jsx exists and exports ThemeProvider and useTheme', () => {
      const themeCtxPath = path.join(rootDir, 'src', 'context', 'ThemeContext.jsx');
      assert.ok(fs.existsSync(themeCtxPath), 'ThemeContext.jsx must exist');
      const content = fs.readFileSync(themeCtxPath, 'utf8');
      assert.ok(content.includes('export function ThemeProvider'), 'Exports ThemeProvider');
      assert.ok(content.includes('export function useTheme'), 'Exports useTheme');
      assert.ok(content.includes('localStorage'), 'Persists to localStorage');
      assert.ok(content.includes('matchMedia'), 'Supports system preference listener');
    });

    it('src/index.css defines required CSS variables for both dark and light modes', () => {
      const cssContent = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
      const requiredVars = [
        '--bg-primary',
        '--bg-surface',
        '--bg-card',
        '--border-color',
        '--text-primary',
        '--text-secondary',
        '--text-muted',
        '--primary',
        '--accent'
      ];
      for (const v of requiredVars) {
        assert.ok(cssContent.includes(v), `index.css must include variable ${v}`);
      }
      assert.ok(cssContent.includes(':root.light') || cssContent.includes('.light'), 'Defines light theme variables');
    });

    it('src/components/Navbar.jsx wires theme toggle with aria-label', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('toggleTheme'), 'Navbar binds toggleTheme');
      assert.ok(navbarCode.includes('Switch to') || navbarCode.includes('toggle theme'), 'Theme toggle has descriptive aria-label/title');
    });

    it('src/App.jsx wraps application tree with ThemeProvider', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('<ThemeProvider>'), 'App.jsx wraps with ThemeProvider');
    });

    it('src/components/Navbar.jsx connects theme CSS variables to application shell containers', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('var(--bg-primary'), 'Navbar shell root uses --bg-primary');
      assert.ok(navbarCode.includes('var(--bg-surface'), 'Navbar aside/nav uses --bg-surface');
      assert.ok(navbarCode.includes('var(--border-color'), 'Navbar shell uses --border-color');
      assert.ok(navbarCode.includes('var(--text-primary'), 'Navbar shell uses --text-primary');
    });
  });

  // Feature 23: Mobile Navigation & Action Parity
  describe('Feature 23: Mobile Navigation & Action Parity', () => {
    it('Navbar.jsx includes prominent centered + FAB in mobile bottom nav', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('Create new journey') || navbarCode.includes('New Journey'), 'FAB has journey creation label');
      assert.ok(navbarCode.includes('setShowNewJourneyModal(true)'), 'FAB opens new journey modal');
      assert.ok(navbarCode.includes('rounded-full'), 'FAB uses round pill geometry');
    });

    it('Navbar.jsx includes mobile search toggle button and expandable bar', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('mobileSearchOpen'), 'Navbar manages mobileSearchOpen state');
      assert.ok(navbarCode.includes('md:hidden') && navbarCode.includes('search'), 'Includes mobile-only search trigger');
    });

    it('LandingPage.jsx includes mobile hamburger menu and slide-down drawer', () => {
      const landingCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'LandingPage.jsx'), 'utf8');
      assert.ok(landingCode.includes('mobileMenuOpen'), 'LandingPage manages mobileMenuOpen state');
      assert.ok(landingCode.includes('#features'), 'Mobile menu contains Features link');
      assert.ok(landingCode.includes('#flow'), 'Mobile menu contains How it Works link');
      assert.ok(landingCode.includes('#faq'), 'Mobile menu contains FAQ link');
      assert.ok(landingCode.includes('Open App') || landingCode.includes('Get Started'), 'Mobile menu contains Open App CTA');
    });
  });

  // Feature 24: High Contrast & a11y Upgrades
  describe('Feature 24: High Contrast & a11y Upgrades', () => {
    it('Navbar New Journey modal implements dialog role, aria-labelledby, and Escape key handling', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('role="dialog"'), 'Modal has role="dialog"');
      assert.ok(navbarCode.includes('aria-modal="true"'), 'Modal has aria-modal="true"');
      assert.ok(navbarCode.includes('aria-labelledby="new-journey-modal-title"'), 'Modal has aria-labelledby');
      assert.ok(navbarCode.includes("e.key === 'Escape'"), 'Modal dismisses on Escape key');
    });

    it('Navbar buttons include focus-visible ring utilities', () => {
      const navbarCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
      assert.ok(navbarCode.includes('focus-visible:ring-2'), 'Contains focus-visible:ring-2');
      assert.ok(navbarCode.includes('focus-visible:ring-primary'), 'Contains focus-visible:ring-primary');
    });
  });

  // Feature 25: Floating Toast System
  describe('Feature 25: Floating Toast Notification System', () => {
    it('ToastContainer.jsx defines DEFAULT_TOAST_DURATION = 5000 and MAX_TOASTS = 4', () => {
      const toastCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ToastContainer.jsx'), 'utf8');
      assert.ok(toastCode.includes('DEFAULT_TOAST_DURATION = 5000'), 'DEFAULT_TOAST_DURATION is 5000');
      assert.ok(toastCode.includes('MAX_TOASTS = 4'), 'MAX_TOASTS is 4');
    });

    it('ToastContainer.jsx supports Undo action callback and auto-dismiss', () => {
      const toastCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ToastContainer.jsx'), 'utf8');
      assert.ok(toastCode.includes('onAction') && toastCode.includes('actionLabel'), 'Supports Undo action callback');
      assert.ok(toastCode.includes('role="alert"'), 'Toast item has role="alert"');
      assert.ok(toastCode.includes('aria-live="polite"'), 'Toast container has aria-live="polite"');
    });

    it('App.jsx renders ToastContainer', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes('<ToastContainer'), 'ToastContainer is mounted in App.jsx');
    });

    it('ToastContainer.jsx offsets mobile position using bottom-20 md:bottom-4 to clear bottom nav', () => {
      const toastCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ToastContainer.jsx'), 'utf8');
      assert.ok(toastCode.includes('bottom-20 md:bottom-4'), 'Toast container uses bottom-20 on mobile');
    });

    it('src/App.jsx dispatches resumeflow:toast on journey deletion with Undo action callback', () => {
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      assert.ok(appCode.includes("'resumeflow:toast'"), 'App dispatches resumeflow:toast event');
      assert.ok(appCode.includes("actionLabel: 'Undo'"), 'App defines Undo actionLabel');
      assert.ok(appCode.includes('CustomEvent'), 'App dispatches CustomEvent');
    });

    it('deleteJourney Undo restores journey without duplicating records in state, localStorage, or extension sync', async () => {
      const { saveLocalData } = await import('../src/MockData.js');
      const appCode = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
      const startMarker = 'const deleteJourney = async (journeyId) => {';
      const endMarker = '\n  const updateJourney =';
      const startIdx = appCode.indexOf(startMarker);
      const endIdx = appCode.indexOf(endMarker, startIdx);
      assert.ok(startIdx !== -1 && endIdx !== -1, 'Could locate deleteJourney in src/App.jsx');

      const deleteJourneySource = appCode.slice(startIdx, endIdx);
      const j1 = { id: 'j-1', title: 'First Journey' };
      const j2 = { id: 'j-2', title: 'Second Journey' };

      // Capture `journeys` as a stale render closure containing j1 & j2
      const staleClosureJourneys = [j1, j2];
      let state = [j1, j2];
      const syncedCalls = [];
      const dispatchedEvents = [];

      const store = new Map();
      const prevLocalStorage = globalThis.localStorage;
      globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k)
      };

      class MockCustomEvent {
        constructor(type, init = {}) {
          this.type = type;
          this.detail = init.detail;
        }
      }

      const mockWindow = {
        dispatchEvent: (evt) => {
          dispatchedEvents.push(evt);
          return true;
        }
      };

      try {
        const factory = new Function(
          'journeys',
          'supabaseConnected',
          'getSupabaseCredentials',
          'fetchSupabaseData',
          'setJourneys',
          'saveLocalData',
          'syncWithExtension',
          'addNotification',
          'window',
          'CustomEvent',
          `${deleteJourneySource}\nreturn deleteJourney;`
        );

        const deleteJourney = factory(
          staleClosureJourneys,
          false,
          () => ({}),
          () => {},
          (updater) => {
            state = typeof updater === 'function' ? updater(state) : updater;
          },
          saveLocalData,
          (list) => {
            syncedCalls.push(list);
          },
          () => {},
          mockWindow,
          MockCustomEvent
        );

        await deleteJourney('j-1');
        assert.deepEqual(state.map(j => j.id), ['j-2'], 'Deletion removes target from state');
        assert.deepEqual(
          JSON.parse(store.get('resumeflow_journeys')).map(j => j.id),
          ['j-2'],
          'Deletion persists updated list to localStorage'
        );
        assert.deepEqual(syncedCalls.at(-1).map(j => j.id), ['j-2'], 'Deletion syncs updated list to extension');
        assert.equal(dispatchedEvents.length, 1, 'Dispatches one toast event');

        // Trigger Undo once
        dispatchedEvents[0].detail.onAction();
        assert.deepEqual(state.map(j => j.id), ['j-1', 'j-2'], 'Undo restores target once in state');
        assert.deepEqual(
          JSON.parse(store.get('resumeflow_journeys')).map(j => j.id),
          ['j-1', 'j-2'],
          'Undo persists restored list without stale-closure duplicates in localStorage'
        );
        assert.deepEqual(
          syncedCalls.at(-1).map(j => j.id),
          ['j-1', 'j-2'],
          'Undo syncs restored list to extension'
        );

        // Trigger Undo a second time to verify duplicate guard when target already exists in prev
        dispatchedEvents[0].detail.onAction();
        assert.deepEqual(state.map(j => j.id), ['j-1', 'j-2'], 'Repeated Undo does not duplicate in state');
        assert.deepEqual(
          JSON.parse(store.get('resumeflow_journeys')).map(j => j.id),
          ['j-1', 'j-2'],
          'Repeated Undo does not duplicate in localStorage'
        );
        assert.deepEqual(
          syncedCalls.at(-1).map(j => j.id),
          ['j-1', 'j-2'],
          'Repeated Undo does not sync duplicate entries'
        );
      } finally {
        if (prevLocalStorage === undefined) {
          delete globalThis.localStorage;
        } else {
          globalThis.localStorage = prevLocalStorage;
        }
      }
    });
  });

  // Feature 26: Confirmation Dialog
  describe('Feature 26: Confirmation Dialog Component', () => {
    it('ConfirmModal.jsx implements WAI-ARIA dialog attributes', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('role="dialog"'), 'Has role="dialog"');
      assert.ok(modalCode.includes('aria-modal="true"'), 'Has aria-modal="true"');
      assert.ok(modalCode.includes('aria-labelledby="modal-title"'), 'Has aria-labelledby');
      assert.ok(modalCode.includes("e.key === 'Escape'"), 'Listens for Escape key');
      assert.ok(modalCode.includes('e.target === e.currentTarget'), 'Dismisses on backdrop click');
    });

    it('ConfirmModal.jsx supports destructive styling and action labels', () => {
      const modalCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ConfirmModal.jsx'), 'utf8');
      assert.ok(modalCode.includes('bg-error') && modalCode.includes('text-on-error'), 'Supports destructive error styling');
      assert.ok(modalCode.includes('onClick={onConfirm}'), 'Binds onConfirm');
      assert.ok(modalCode.includes('onClick={onCancel}'), 'Binds onCancel');
    });

    it('src/pages/Journeys.jsx wires ConfirmModal for journey deletion confirmation', () => {
      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(journeysCode.includes("import ConfirmModal from '../components/ConfirmModal'"), 'Imports ConfirmModal');
      assert.ok(journeysCode.includes('journeyToDelete'), 'Tracks journeyToDelete state');
      assert.ok(journeysCode.includes('setJourneyToDelete(journey)'), 'Sets journeyToDelete on delete click');
      assert.ok(journeysCode.includes('<ConfirmModal'), 'Renders ConfirmModal component');
    });
  });

  // Feature 27: Loading Skeletons & Spinners
  describe('Feature 27: Loading Skeletons & Spinners', () => {
    it('SkeletonCard.jsx exports SkeletonCard and SkeletonSpinner', () => {
      const skelCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SkeletonCard.jsx'), 'utf8');
      assert.ok(skelCode.includes('export default function SkeletonCard'), 'Exports SkeletonCard');
      assert.ok(skelCode.includes('export function SkeletonSpinner'), 'Exports SkeletonSpinner');
      assert.ok(skelCode.includes('animate-pulse'), 'Card has animate-pulse');
      assert.ok(skelCode.includes('animate-spin'), 'Spinner has animate-spin');
    });
  });

  // Feature 28: Rich Empty States
  describe('Feature 28: Rich Empty States with CTAs', () => {
    it('EmptyState.jsx supports title, description, and action CTA callbacks', () => {
      const emptyCode = fs.readFileSync(path.join(rootDir, 'src', 'components', 'EmptyState.jsx'), 'utf8');
      assert.ok(emptyCode.includes('export default function EmptyState'), 'Exports EmptyState');
      assert.ok(emptyCode.includes('title'), 'Accepts title prop');
      assert.ok(emptyCode.includes('description'), 'Accepts description prop');
      assert.ok(emptyCode.includes('onClick={onAction}'), 'Binds onClick={onAction}');
      assert.ok(emptyCode.includes('isSearch'), 'Supports search empty context');
    });

    it('src/pages/Journeys.jsx renders EmptyState with clear filter action when filtered results are empty', () => {
      const journeysCode = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Journeys.jsx'), 'utf8');
      assert.ok(journeysCode.includes("import EmptyState from '../components/EmptyState'"), 'Imports EmptyState');
      assert.ok(journeysCode.includes('<EmptyState'), 'Renders EmptyState');
      assert.ok(journeysCode.includes('actionText="Clear Filter"'), 'Provides Clear Filter actionText');
      assert.ok(journeysCode.includes("setFilter('all')"), 'Wires clear filter callback');
    });
  });
});
