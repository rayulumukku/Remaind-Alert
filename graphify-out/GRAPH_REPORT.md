# Graph Report - Remaind-Alert  (2026-11-29)

## Corpus Check
- Corpus is ~49,792 words - fits in a single context window. You may not need a graph.

## Summary
- 280 nodes · 603 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8

## God Nodes (most connected - your core abstractions)
1. `AppContent()` - 31 edges
2. `react` - 19 edges
3. `useIntent()` - 17 edges
4. `Journeys()` - 11 edges
5. `playAlertSound()` - 11 edges
6. `getFallbackCategoryIcon()` - 10 edges
7. `react-router-dom` - 8 edges
8. `CommandPalette()` - 8 edges
9. `SnoozeModal()` - 8 edges
10. `normalizeJourneys()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `AppContent()` --calls--> `ToastContainer()`  [EXTRACTED]
  src/App.jsx → src/components/ToastContainer.jsx
- `AppContent()` --calls--> `Journeys()`  [EXTRACTED]
  src/App.jsx → src/pages/Journeys.jsx
- `AppContent()` --calls--> `Settings()`  [EXTRACTED]
  src/App.jsx → src/pages/Settings.jsx
- `AppContent()` --calls--> `exportBackup()`  [EXTRACTED]
  src/App.jsx → src/utils/backupService.js
- `AppContent()` --calls--> `importBackup()`  [EXTRACTED]
  src/App.jsx → src/utils/backupService.js

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.11
Nodes (36): react, react-router-dom, App(), AppContent(), calculateSnoozeTime(), computeDurationSeconds(), formatSnoozeLabel(), generateUniqueId() (+28 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (44): dependencies, framer-motion@^12.40.0, lucide-react@^1.17.0, react@^19.2.6, react-dom@^19.2.6, react-router-dom@^7.15.1, devDependencies, autoprefixer@^10.5.0 (+36 more)

### Community 2 - "Community 2"
Cohesion: 0.08
Nodes (33): getAudioContext(), playAlertSound(), PROFILE_FREQUENCIES, SOUND_PROFILES, DEFAULT_TOAST_DURATION, MAX_TOASTS, ToastContainer(), ToastItem() (+25 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (19): ConfirmModal(), PROFILE_LABELS, SoundSelector(), Settings(), validateBackupPayload(), getProfileFrequencies(), getSoundProfiles(), normalizeVolume() (+11 more)

### Community 4 - "Community 4"
Cohesion: 0.12
Nodes (26): autoCategorize(), broadcastToDashboard(), calculateFocusScore(), CATEGORIES, checkForIntelligentResume(), cleanupJourneyAlarms(), createNotificationRecord(), ensureLoaded() (+18 more)

### Community 5 - "Community 5"
Cohesion: 0.08
Nodes (23): action, default_icon, default_popup, background, service_worker, type, content_scripts, 128 (+15 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (6): __dirname, rootDir, __dirname, __filename, MockCustomEvent, rootDir

### Community 7 - "Community 7"
Cohesion: 0.23
Nodes (12): EmptyState(), SNOOZE_PRESETS, SnoozeModal(), SnoozeModalContent(), toLocalDateTimeInputValue(), formatCountdown(), Journeys(), PRIORITY_STYLES (+4 more)

### Community 8 - "Community 8"
Cohesion: 0.38
Nodes (3): escapeHtml(), loadNotifications(), showToast()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 7`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.10666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `Community 0` to `Community 1`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06105457909343201 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.11088709677419355 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.12315270935960591 - nodes in this community are weakly interconnected._