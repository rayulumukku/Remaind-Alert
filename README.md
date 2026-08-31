# ResumeFlow — Intent Recovery System

<div align="center">
  <img src="src/assets/logo.png" alt="ResumeFlow Logo" width="96" height="96" />
  <h3>Hyper-Performance Intent & Context Recovery Engine</h3>
  <p>Seamlessly reconnect with interrupted digital journeys, track developer context, and sustain peak flow state across browser sessions.</p>
</div>

---

## 🌟 Overview

**ResumeFlow** is a modern developer productivity platform comprising:
1. **Glassmorphic React Web App (SaaS Dashboard)**: Real-time telemetry monitoring, session clustering, interactive timelines, and one-click journey recovery.
2. **Chrome Manifest V3 Extension**: Passive engagement and dwell-time tracking, scroll depth metrics, focus scoring, and automated inactivity alarm triggers.
3. **PostgreSQL / Supabase Telemetry Sync**: Real-time cloud synchronization for journeys, sessions, inactivity triggers, and cross-device push notifications (with seamless fallback to offline Mock Mode).

---

## 🚀 Key Features

- **⚡ Nexus Command Center**: Live telemetry uplink, focus loads visualization, interactive node network diagram, and active tab stream monitoring.
- **🧭 Saved Journeys Hub**: Comprehensive catalog of saved and interrupted workflows with progress tracking, category tagging, snooze, and resume operations.
- **⏱️ Temporal Timeline**: Interactive chronological browsing history with category filters and slide-over session inspection drawer.
- **📊 System Intelligence & Analytics**: Live signal telemetry logs, hourly inactivity heatmap, focus retention gauge, and dynamic recovery metrics.
- **🔌 Manifest V3 Extension**: Lightweight service worker with active tab analysis, custom inactivity alarms, domain blacklisting, and instant dashboard sync.
- **🔒 Privacy & Offline Fallback**: Works completely standalone in Mock Mode without external server configuration or syncs automatically when Supabase credentials are provided.

---

## 📁 Repository Structure

```
.
├── extension/                 # Chrome Manifest V3 Extension
│   ├── manifest.json          # MV3 configuration & permissions
│   ├── background.js          # Background service worker & alarm scheduler
│   ├── content.js             # Passive engagement & scroll tracker
│   ├── popup.html             # Extension popup UI
│   ├── popup.css              # Dark glassmorphic popup styling
│   ├── popup.js               # Popup controller & stats manager
│   └── icons/                 # Extension icon assets
├── src/                       # React 19 SPA (Vite + Tailwind CSS)
│   ├── assets/                # Logos, illustrations, & graphics
│   ├── components/            # Reusable UI components (Navbar, etc.)
│   ├── pages/                 # Route views (Dashboard, Journeys, Timeline, Analytics, Settings, LandingPage, Auth)
│   ├── App.jsx                # Global state provider, Supabase client & routing
│   ├── App.css                # Global theme & helper utilities
│   ├── index.css              # Tailwind base, components, & utilities
│   └── main.jsx               # React entrypoint
├── supabase/                  # Database schema & migrations
│   └── schema.sql             # PostgreSQL tables, relations, indexes & default categories
├── .env.example               # Environment variables template
├── eslint.config.js           # Modern ESLint configuration
├── vite.config.js             # Vite configuration
└── package.json               # Node.js project manifest & scripts
```

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- Google Chrome (or any Chromium-based browser)

### 1. Web App Setup

```bash
# Clone the repository
git clone https://github.com/rayulumukku/Remaind-Alert.git
cd Remaind-Alert

# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env

# Start the Vite development server
npm run dev
```

The web dashboard will be available at `http://localhost:5173`.

### 2. Chrome Extension Setup

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** in the top right corner.
3. Click **Load unpacked**.
4. Select the `extension` directory inside this project folder.
5. The **ResumeFlow** icon will appear in your Chrome toolbar. Pin it for quick access.

---

## 🗄️ Supabase Configuration (Optional)

To enable live cloud sync:

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
4. Retrieve your **Project URL** and **anon / service_role API Key** from **Project Settings > API**.
5. Paste them into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsIn...
   ```
   *Alternatively, configure them at any time directly in the dashboard **Settings** or **Analytics** pages.*

---

## 🧪 Verification & Production Build

```bash
# Run linting checks
npm run lint

# Create production build
npm run build

# Preview production build locally
npm run preview
```

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.

