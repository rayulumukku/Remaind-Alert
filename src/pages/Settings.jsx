import { useState, useEffect, useRef } from 'react';
import { useIntent } from '../context/IntentContext';
import { useTheme } from '../context/ThemeContext';
import SoundSelector from '../components/SoundSelector';
import ConfirmModal from '../components/ConfirmModal';
import { validateBackupPayload } from '../utils/backupService';

export default function Settings() {

  const {
    supabaseConnected,
    configureSupabase,
    addNotification,
    requestNotificationPermission,
    soundProfile,
    setSoundProfile,
    soundVolume,
    setSoundVolume,
    exportAppBackup,
    importAppBackup
  } = useIntent();
  const { setTheme, isDark } = useTheme();
  const [permissionStatus, setPermissionStatus] = useState(() => (typeof window !== 'undefined' && 'Notification' in window) ? Notification.permission : 'denied');

  useEffect(() => {
    document.title = "Settings | ResumeFlow";
  }, []);

  const [sbUrl, setSbUrl] = useState(localStorage.getItem('supabase_url') || import.meta.env.VITE_SUPABASE_URL || '');
  const [sbKey, setSbKey] = useState(localStorage.getItem('supabase_key') || import.meta.env.VITE_SUPABASE_KEY || '');
  const [extId, setExtId] = useState(localStorage.getItem('extension_id') || import.meta.env.VITE_EXTENSION_ID || 'lghdfjdhckejdksjldkfjsldfkjsldfk');
  
  const [notifBrowser, setNotifBrowser] = useState(() => localStorage.getItem('resumeflow_notif_browser') !== 'false');
  const [notifMobile, setNotifMobile] = useState(() => localStorage.getItem('resumeflow_notif_mobile') !== 'false');
  const [notifEmail, setNotifEmail] = useState(() => localStorage.getItem('resumeflow_notif_email') === 'true');

  const [inactivityLimit, setInactivityLimit] = useState(() => localStorage.getItem('resumeflow_inactivity_limit') || '7200');
  const [excludedDomainList, setExcludedDomainList] = useState(() => localStorage.getItem('resumeflow_excluded_domains') || 'chrome://, edge://, localhost:3000');

  // Backup & Restore state
  const fileInputRef = useRef(null);
  const [importStrategy, setImportStrategy] = useState('merge');
  const [pendingBackup, setPendingBackup] = useState(null);
  const [importError, setImportError] = useState('');

  const triggerEventSync = () => {
    const credsEvent = new CustomEvent('RESUMEFLOW_SYNC_CREDS', {
      detail: { url: sbUrl, key: sbKey }
    });
    window.dispatchEvent(credsEvent);
    addNotification("Telemetry configs updated.");
  };

  const dispatchSettingsSyncEvent = () => {
    if (typeof window === 'undefined') return;
    const excludedDomains = excludedDomainList
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    window.dispatchEvent(new CustomEvent('RESUMEFLOW_SYNC_SETTINGS', {
      detail: {
        supabaseUrl: sbUrl,
        supabaseKey: sbKey,
        inactivityLimit: Number(inactivityLimit) || 7200,
        excludedDomains,
        soundProfile,
        soundVolume
      }
    }));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    // Configure Supabase
    configureSupabase(sbUrl, sbKey);
    localStorage.setItem('extension_id', extId);
    localStorage.setItem('resumeflow_notif_browser', String(notifBrowser));
    localStorage.setItem('resumeflow_notif_mobile', String(notifMobile));
    localStorage.setItem('resumeflow_notif_email', String(notifEmail));
    localStorage.setItem('resumeflow_inactivity_limit', inactivityLimit);
    localStorage.setItem('resumeflow_excluded_domains', excludedDomainList);
    localStorage.setItem('resumeflow_sound_profile', soundProfile);
    localStorage.setItem('resumeflow_sound_volume', String(soundVolume));

    dispatchSettingsSyncEvent();

    // Sync credentials to Chrome Extension via custom event or direct runtime
    if (extId && typeof window !== 'undefined') {
      try {
        if (window.chrome && window.chrome.runtime && window.chrome.runtime.sendMessage) {
          window.chrome.runtime.sendMessage(extId, {
            action: 'syncCredentials',
            url: sbUrl,
            key: sbKey
          }, (response) => {
            const err = window.chrome.runtime.lastError;
            if (err) {
              // Trigger custom event fallback
              triggerEventSync();
            } else if (response && response.success) {
              addNotification("Extension credentials sync complete.");
            }
          });
        } else {
          triggerEventSync();
        }
      } catch {
        triggerEventSync();
      }
    } else {
      addNotification("System configurations saved.");
    }
  };

  const handleExportBackup = () => {
    if (typeof exportAppBackup !== 'function') return;
    const payload = exportAppBackup();
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resumeflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    window.dispatchEvent(new CustomEvent('resumeflow:toast', {
      detail: { msg: `Exported ${payload.journeys.length} journey(s) to JSON backup.`, type: 'success' }
    }));
  };

  const handleBackupFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const validation = validateBackupPayload(text);
      if (!validation.valid) {
        const msg = `Invalid backup file: ${validation.errors.join(', ')}`;
        setImportError(msg);
        window.dispatchEvent(new CustomEvent('resumeflow:toast', {
          detail: { msg, type: 'error' }
        }));
      } else {
        const parsed = JSON.parse(text);
        setPendingBackup(parsed);
      }
    } catch {
      const msg = 'Unable to read JSON backup file.';
      setImportError(msg);
      window.dispatchEvent(new CustomEvent('resumeflow:toast', {
        detail: { msg, type: 'error' }
      }));
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!pendingBackup || typeof importAppBackup !== 'function') return;
    try {
      const restored = importAppBackup(pendingBackup, importStrategy);
      if (restored?.preferences?.inactivityLimit !== undefined) {
        setInactivityLimit(String(restored.preferences.inactivityLimit));
      }
      if (restored?.preferences?.excludedDomains !== undefined) {
        setExcludedDomainList(String(restored.preferences.excludedDomains));
      }
      if (restored?.preferences?.notifBrowser !== undefined) {
        setNotifBrowser(Boolean(restored.preferences.notifBrowser));
      }
      if (restored?.preferences?.notifMobile !== undefined) {
        setNotifMobile(Boolean(restored.preferences.notifMobile));
      }
      if (restored?.preferences?.notifEmail !== undefined) {
        setNotifEmail(Boolean(restored.preferences.notifEmail));
      }
      window.dispatchEvent(new CustomEvent('resumeflow:toast', {
        detail: {
          msg: `Restored ${restored.journeys.length} journey(s) via ${importStrategy.toUpperCase()} strategy.`,
          type: 'success'
        }
      }));
      addNotification(`Backup restored (${importStrategy}): ${restored.journeys.length} journey(s).`);
      setPendingBackup(null);
      setImportError('');
    } catch (err) {
      const msg = err?.message || 'Backup import failed.';
      setImportError(msg);
      setPendingBackup(null);
      window.dispatchEvent(new CustomEvent('resumeflow:toast', {
        detail: { msg, type: 'error' }
      }));
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display-lg text-3xl font-black text-[var(--text-primary,#FFFFFF)] mb-2">System Settings</h1>
        <p className="text-[var(--text-secondary,rgba(255,255,255,0.75))] text-sm">Configure telemetry uplinks, audio alerts, data backups, and notification endpoints.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left column settings form & backup (8 cols) */}
        <div className="md:col-span-8 space-y-6">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            
            {/* Supabase connection */}
            <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
              <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
                <span className="material-symbols-outlined text-[var(--primary,#b0c6ff)]">database</span>
                Supabase Telemetry Sync
              </h3>
              <p className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] leading-relaxed">
                Sync saved tab metrics with a live Supabase server instance. When Supabase configuration is active, the extension and dashboard push updates in real-time.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1 tracking-wider">API Endpoint URL</label>
                  <input 
                    type="text"
                    value={sbUrl}
                    onChange={(e) => setSbUrl(e.target.value)}
                    placeholder="https://your-project.supabase.co"
                    className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1 tracking-wider">Service Anon Key</label>
                  <input 
                    type="password"
                    value={sbKey}
                    onChange={(e) => setSbKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                    className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none"
                  />
                  <p className="text-[9px] text-[var(--text-muted,rgba(255,255,255,0.60))] mt-1">Use the <span className="text-[var(--primary,#25D162)] font-semibold">anon</span> or <span className="text-[var(--primary,#25D162)] font-semibold">service_role</span> key — not the publishable key.</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${supabaseConnected ? 'bg-[var(--accent,#25D162)] glow-accent' : 'bg-[var(--text-error,#FFB4AB)]'}`}></span>
                <span className="text-[var(--text-secondary,rgba(255,255,255,0.75))]">
                  Status: {supabaseConnected ? 'Uplink Established' : 'Offline Mock Mode Active'}
                </span>
              </div>
            </div>


            {/* Inactivity parameters */}
            <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
              <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
                <span className="material-symbols-outlined text-[var(--accent,#00dbe9)]">timer</span>
                Inactivity Engine Parameters
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1 tracking-wider">Default Inactivity Limit</label>
                  <select 
                    value={inactivityLimit}
                    onChange={(e) => setInactivityLimit(e.target.value)}
                    className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-sm focus:border-[var(--primary,#25D162)] focus:outline-none text-[var(--text-primary,#FFFFFF)]"
                  >
                    <option value="1800">30 minutes</option>
                    <option value="3600">1 hour</option>
                    <option value="7200">2 hours</option>
                    <option value="86400">24 hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1 tracking-wider">Excluded Domains</label>
                  <input 
                    type="text"
                    value={excludedDomainList}
                    onChange={(e) => setExcludedDomainList(e.target.value)}
                    className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button 
              type="submit"
              className="px-8 py-3.5 electric-flow text-[var(--on-primary,#1D1D1D)] font-bold rounded-xl active:scale-[0.98] transition-transform text-sm cursor-pointer"
            >
              Save Configuration
            </button>
          </form>

          {/* Data Backup & Restore */}
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
            <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--accent,#25D162)]">backup</span>
              Data Backup &amp; Restore
            </h3>
            <p className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] leading-relaxed">
              Export all journeys, categories, active sessions, and preferences as a schema-validated JSON file, or restore from a previous backup.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="px-4 py-2.5 rounded-xl bg-[rgb(var(--primary-rgb)/0.15)] hover:bg-[rgb(var(--primary-rgb)/0.25)] text-[var(--primary,#25D162)] border border-[rgb(var(--primary-rgb)/0.3)] font-label-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <span className="material-symbols-outlined text-base">download</span>
                Export JSON Backup
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 bg-[var(--bg-surface,#2B2B2B)] p-1 rounded-lg border border-[var(--border-color,rgba(255,255,255,0.08))]" role="group" aria-label="Import strategy">
                  <button
                    type="button"
                    onClick={() => setImportStrategy('merge')}
                    className={`px-2.5 py-1 rounded text-[10px] font-label-mono uppercase transition-colors cursor-pointer ${
                      importStrategy === 'merge'
                        ? 'bg-[rgb(var(--primary-rgb)/0.2)] text-[var(--primary,#25D162)] font-semibold'
                        : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)]'
                    }`}
                  >
                    Merge
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportStrategy('replace')}
                    className={`px-2.5 py-1 rounded text-[10px] font-label-mono uppercase transition-colors cursor-pointer ${
                      importStrategy === 'replace'
                        ? 'bg-[rgb(var(--error-rgb)/0.2)] text-[var(--text-error,#FFB4AB)] font-semibold'
                        : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)]'
                    }`}
                  >
                    Replace
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  aria-label="Import JSON backup file"
                  onChange={handleBackupFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface,#2B2B2B)] hover:bg-slate-100 dark:hover:bg-white/10 text-[var(--text-primary,#FFFFFF)] border border-[var(--border-color,rgba(255,255,255,0.12))] font-label-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <span className="material-symbols-outlined text-base">upload_file</span>
                  Import JSON Backup
                </button>
              </div>
            </div>

            {importError && (
              <div role="alert" className="p-3 rounded-xl bg-[rgb(var(--error-rgb)/0.1)] border border-[rgb(var(--error-rgb)/0.3)] text-xs text-[var(--text-error,#FFB4AB)] flex items-center gap-2">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{importError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right column notifications & audio (4 cols) */}
        <div className="md:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
            <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--accent,#25D162)]">notifications_active</span>
              Notification Endpoints
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))]">Browser Push Notifications</span>
                  <input 
                    type="checkbox" 
                    checked={notifBrowser} 
                    onChange={async (e) => {
                      const checked = e.target.checked;
                      setNotifBrowser(checked);
                      if (checked && typeof window !== 'undefined' && 'Notification' in window) {
                        if (Notification.permission === 'default') {
                          const res = await (requestNotificationPermission ? requestNotificationPermission() : Notification.requestPermission());
                          setPermissionStatus(res);
                        }
                      }
                    }}
                    className="rounded bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.1))] text-[var(--primary,#25D162)] focus:ring-0 cursor-pointer"
                  />
                </label>
                <div className="flex items-center justify-between text-[10px] font-label-mono text-[var(--text-muted,rgba(255,255,255,0.60))] pt-0.5">
                  <span>Native Permission: <strong className={permissionStatus === 'granted' ? 'text-[var(--accent,#25D162)]' : permissionStatus === 'denied' ? 'text-[var(--text-error,#FFB4AB)]' : 'text-[var(--primary,#25D162)]'}>{permissionStatus.toUpperCase()}</strong></span>
                  {permissionStatus !== 'granted' && typeof window !== 'undefined' && 'Notification' in window && (
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await (requestNotificationPermission ? requestNotificationPermission() : Notification.requestPermission());
                        setPermissionStatus(res);
                        if (res === 'granted') {
                          setNotifBrowser(true);
                          addNotification('Browser desktop notifications enabled!');
                        }
                      }}
                      className="px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-[var(--primary,#25D162)] cursor-pointer"
                    >
                      REQUEST PERMISSION
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))]">Mobile App Notifications</span>
                <input 
                  type="checkbox" 
                  checked={notifMobile} 
                  onChange={(e) => setNotifMobile(e.target.checked)}
                  className="rounded bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.1))] text-[var(--primary,#25D162)] focus:ring-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))]">Email Summaries</span>
                <input 
                  type="checkbox" 
                  checked={notifEmail} 
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="rounded bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.1))] text-[var(--primary,#25D162)] focus:ring-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Theme Mode Selector Card */}
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
                <span className="material-symbols-outlined text-[var(--accent,#00dbe9)]">
                  {isDark ? 'dark_mode' : 'light_mode'}
                </span>
                Appearance & Theme
              </h3>
              <span className="font-label-mono text-[9px] uppercase tracking-wider text-[var(--text-muted,rgba(255,255,255,0.60))]">
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] leading-relaxed">
              Select your visual preference. Light mode utilizes #F4F4F2 (60%), #1A1A1A (30%), and #7CFF4F (10%). Dark mode utilizes #1A1A1A (60%), #F4F4F2 (30%), and #7CFF4F (10%).
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  !isDark
                    ? 'bg-[#F4F4F2] text-[#1A1A1A] border-[#7CFF4F] shadow-md ring-2 ring-[#7CFF4F]/40'
                    : 'bg-[var(--bg-surface,#2B2B2B)] text-[var(--text-secondary,rgba(255,255,255,0.75))] border-[var(--border-color,rgba(255,255,255,0.08))] hover:border-white/20'
                }`}
              >
                <span className="material-symbols-outlined text-xl">light_mode</span>
                <span className="font-label-mono text-xs font-semibold uppercase">Light Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  isDark
                    ? 'bg-[#1A1A1A] text-[#F4F4F2] border-[#7CFF4F] shadow-md ring-2 ring-[#7CFF4F]/40'
                    : 'bg-[var(--bg-surface,#2B2B2B)] text-[var(--text-secondary,rgba(255,255,255,0.75))] border-[var(--border-color,rgba(255,255,255,0.08))] hover:border-black/20'
                }`}
              >
                <span className="material-symbols-outlined text-xl">dark_mode</span>
                <span className="font-label-mono text-xs font-semibold uppercase">Dark Mode</span>
              </button>
            </div>
          </div>

          {/* Audio Alert Sound Selector */}
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4">
            <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--accent,#25D162)]">music_note</span>
              Audio Alert Engine
            </h3>
            <SoundSelector
              value={soundProfile}
              volume={Math.round((soundVolume ?? 0.8) * 100)}
              onChange={(profile) => setSoundProfile(profile)}
              onVolumeChange={(pct) => setSoundVolume(pct / 100)}
            />
          </div>
          
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-2">
            <h4 className="font-label-mono text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase tracking-widest">Extension Integration ID</h4>
            <input 
              type="text"
              value={extId}
              onChange={(e) => setExtId(e.target.value)}
              className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg px-3 py-2 text-xs font-mono text-[var(--primary,#25D162)] focus:border-[var(--primary,#25D162)] focus:outline-none"
              placeholder="Paste Chrome Extension ID here..."
            />
            <p className="text-[10px] text-[var(--text-muted,rgba(255,255,255,0.60))] mt-2">Enter your unpacked Extension ID here to link settings changes automatically.</p>
          </div>
        </div>

      </div>

      <ConfirmModal
        isOpen={!!pendingBackup}
        title="Confirm Backup Restore"
        message={`Import ${pendingBackup?.journeys?.length || 0} journey(s) using the "${importStrategy.toUpperCase()}" strategy? ${importStrategy === 'replace' ? 'This will overwrite your current local journeys.' : 'Newer records will be merged with your existing data.'}`}
        confirmLabel={importStrategy === 'replace' ? 'Replace Data' : 'Merge Data'}
        isDestructive={importStrategy === 'replace'}
        confirmVariant={importStrategy === 'replace' ? 'danger' : 'primary'}
        onConfirm={handleConfirmImport}
        onCancel={() => setPendingBackup(null)}
      />
    </div>
  );
}

