# ResumeFlow

<div align="center">
  <img src="src/assets/logo.png" alt="ResumeFlow Logo" width="120" height="120" />
  <h1>ResumeFlow</h1>
  <p><strong>The Hyper-Performance Intent Recovery System for Engineers & Deep Workers</strong></p>
  <p>Reconnect with interrupted digital journeys, track developer context, and eliminate cognitive restart fatigue.</p>

  <p>
    <img src="https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=flat-square&logo=google-chrome&logoColor=white" alt="Chrome MV3" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Tests-313_passing-2BEE34?style=flat-square" alt="Tests 313 passing" />
    <img src="https://img.shields.io/badge/License-MIT-white?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [The Problem & The Solution](#-the-problem--the-solution)
- [Key Features](#-key-features)
- [Design Philosophy & Palette](#-design-philosophy--palette)
- [System Architecture](#-system-architecture)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
  - [Web Application](#1-web-application)
  - [Chrome MV3 Extension](#2-chrome-mv3-extension)
  - [Supabase Setup (Optional)](#3-supabase-configuration-optional)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Developer Attribution](#-developer-attribution)
- [License](#-license)

---

## ⚡ Overview

When developers debug complex systems or research technical problems, context is lost the moment attention shifts to a slack ping, meeting, or build error. **ResumeFlow** is a purpose-built intent recovery shell designed to capture, preserve, and restore interrupted workflows with zero cognitive friction.

It bridges a **Chromium Manifest V3 background telemetry worker** with a **React 19 desktop command center**, ensuring you never lose your place in documentation, research pipelines, or code investigation threads.

---

## 🎯 The Problem & The Solution

| The Problem | How ResumeFlow Solves It |
|---|---|
| **Context Switching Penalty** | Takes up to 23 minutes to regain deep focus after an interruption. | **One-Click Intent Recovery** restores exact scroll position, URL, category, and session notes instantly. |
| **Tab Clutter & Memory Leakage** | Keeping 80+ browser tabs open wastes system RAM and creates visual chaos. | **Intelligent Inactivity Alarms** capture idle sessions and automatically file them into an accessible timeline. |
| **Notification Desensitization** | Loud or generic notifications break flow rather than preserving it. | **Web Audio API Synthesizers** generate customizable sound alerts (Pulse, Chime, Cosmic, Radar) with volume clamping. |
| **Cloud Dependency Fragility** | Online tools fail when offline or on planes. | **Dual-Engine Architecture** defaults to local offline storage with instant reconciliation when Supabase sync reconnects. |

---

## 🚀 Key Features

### 1. 🧭 Saved Journeys & Intent Management
- Categorize sessions by domain (`Learning`, `Development`, `Research`, `Documentation`).
- Priority matrix sorting with status tags (`active`, `snoozed`, `completed`).
- Granular snooze modal with custom durations (15m, 30m, 1h, 3h, tomorrow) and recurrence engine (Daily, Weekdays, Weekends, Custom intervals).

### 2. ⚡ Command Palette (`⌘K` / `Ctrl+K`)
- Accessible ARIA combobox dialog with instant fuzzy search across journeys, navigation routes, and quick actions.
- Global keyboard navigation with focus trapping, `Escape` isolation, and arrow key traversal.

### 3. ⏱️ Temporal Timeline & Session Drawer
- Chronological breakdown of intent progression with category-filtered nodes.
- Detailed side-over drawer for inspecting dwell time, recovery rates, and original referrer data.

### 4. 📊 System Intelligence & Analytics
- Live telemetry signal log monitoring active tab states and background worker pings.
- Hourly focus load heatmaps and recovery efficiency gauges.

### 5. 🔌 Chrome Manifest V3 Extension
- Non-blocking service worker tracking dwell time, scroll percentage, and tab idle state.
- Offscreen document audio synthesis delivering subtle audible chimes.
- In-memory cache flushes and background alarm lifecycle listeners.

### 6. 💾 Backup & Conflict Resolution
- Export and import encrypted JSON backups with timestamp-based conflict resolution.
- Normalizes and sanitizes camelCase and snake_case properties automatically.

---

## 🎨 Design Philosophy & Palette

ResumeFlow follows a strict **60-25-15 instrument-grade color system**:

```
┌────────────────────────────────────────────────────────┐
│  60%  Surface / Canvas     │ #141414 (Pure Dark Zinc)  │
│  25%  Typography & Borders │ #FFFFFF / rgba(255,255,255,0.08) │
│  15%  Actionable Accent    │ #2BEE34 (Electric Lime)   │
└────────────────────────────────────────────────────────┘
```

- **Zero AI Slop**: Absolutely no purple-to-pink gradients, no glowing blur blobs, and no floating decorative filler.
- **4px Spatial Rhythm**: Margins, paddings, heights, and gaps conform to an exact 4px grid.
- **Instrument Typography**: Crisp Inter headings paired with JetBrains Mono tabular figures for metrics, percentages, and latencies.
- **Responsive Layout**: Adapts gracefully across mobile, tablet, and ultra-wide displays with touch-friendly navigation bars and desktop sidebars.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Browser ["Client Environment"]
        A[Chrome MV3 Extension] -->|Active Tab & Scroll Depth| B[Content Script]
        B -->|Telemetry Port Message| C[Background Service Worker]
        C -->|Alarms & Inactivity Trigger| D[Offscreen Audio Synthesizer]
        C -->|PostMessage Bridge| E[React 19 Command Center]
    end

    subgraph App ["Web Application (Vite + React)"]
        E --> F[Intent Context & State Provider]
        F --> G[Command Palette ⌘K]
        F --> H[Dashboard & Priority Matrix]
        F --> I[Timeline & Analytics]
        F --> J[Web Audio Sound Engine]
    end

    subgraph Storage ["Storage & Sync Layer"]
        F -->|Local Mode| K[(IndexedDB / LocalStorage)]
        F -->|Cloud Mode| L[(Supabase PostgreSQL)]
    end
```

---

## 📁 Repository Structure

```
.
├── extension/                 # Chrome Manifest V3 Extension
│   ├── manifest.json          # MV3 configuration & permissions
│   ├── background.js          # Service worker & alarm scheduler
│   ├── content.js             # Passive engagement & scroll tracker
│   ├── offscreen.js           # Web Audio synthesizer for background alerts
│   ├── popup.html             # Extension popup UI
│   ├── popup.js               # Extension popup controller
│   └── icons/                 # Multi-resolution icon set (16, 32, 48, 128px)
├── public/                    # Static public assets
│   ├── favicon.svg            # Scalable SVG favicon
│   ├── favicon.png            # Master 512px raster icon
│   └── assets/                # Public logo mirror
├── src/                       # React 19 SPA Source
│   ├── assets/                # Brand logo masters (SVG + PNG)
│   ├── components/            # Reusable UI controls (Navbar, CommandPalette, SnoozeModal...)
│   ├── context/               # Global state providers (IntentContext, ThemeContext)
│   ├── pages/                 # Route pages (Dashboard, Journeys, Timeline, Analytics, Settings...)
│   ├── utils/                 # Core domain engines (soundEngine, scheduler, backupService...)
│   ├── App.jsx                # Root application controller & router
│   ├── index.css              # Design tokens, variables & utility classes
│   └── main.jsx               # Client mount entrypoint
├── supabase/                  # Database schema & migrations
│   └── schema.sql             # PostgreSQL tables, RLS policies, & indexes
├── tests/                     # Automated Test Suites (313 tests)
│   ├── advanced_features.test.mjs
│   ├── e2e.test.mjs
│   ├── m4_ui_polish.test.mjs
│   └── m5_advanced_domain.test.mjs
├── index.html                 # App HTML template with SVG favicon links
├── package.json               # Dependencies and build scripts
├── tailwind.config.js         # Tailwind configuration & typography scales
└── vite.config.js             # Vite build configuration
```

---

## 🛠️ Getting Started

### Prerequisites

- **Node.js**: `v20.0.0` or higher recommended.
- **npm**: `v10.0.0` or higher.
- **Browser**: Google Chrome, Brave, or any Chromium-based browser supporting MV3.

---

### 1. Web Application

```bash
# 1. Clone repository
git clone https://github.com/rayulumukku/Remaind-Alert.git
cd Remaind-Alert

# 2. Install dependencies
npm install

# 3. Setup environment variables (optional for local mode)
cp .env.example .env

# 4. Start the Vite development server
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

---

### 2. Chrome MV3 Extension

1. Open Google Chrome and enter `chrome://extensions` in the address bar.
2. Enable **Developer mode** toggle in the top-right corner.
3. Click **Load unpacked** in the top-left.
4. Select the `extension/` directory inside this project repository.
5. Pin the **ResumeFlow** extension to your toolbar.

---

### 3. Supabase Configuration (Optional)

To enable multi-device cloud synchronization:

1. Create a project on [Supabase](https://supabase.com/).
2. Navigate to the **SQL Editor** tab in your dashboard.
3. Paste and execute the contents of [`supabase/schema.sql`](supabase/schema.sql).
4. Copy your project credentials from **Project Settings > API** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_KEY=your-anon-key-here
   ```
*(ResumeFlow works completely offline without Supabase configured).*

---

## 🧪 Testing & Quality Assurance

ResumeFlow includes 313 automated tests across 64 test suites covering feature verification, security, accessibility, audio synthesis, and domain logic:

```bash
# Run ESLint validation
npm run lint

# Run all 313 unit, integration, and E2E tests
npm test

# Build production distribution bundle
npm run build
```

```
ℹ tests 313
ℹ suites 64
ℹ pass 313
ℹ fail 0
ℹ duration_ms ~1600ms
```

---

## 👨‍💻 Developer Attribution

Developed by **[Rayulu Mukku](https://rayulumukku.com/)**

Portfolio: [https://rayulumukku.com/](https://rayulumukku.com/)  
GitHub: [@rayulumukku](https://github.com/rayulumukku)

---

## 🛡️ License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.

© 2025 ResumeFlow. All Rights Reserved.
