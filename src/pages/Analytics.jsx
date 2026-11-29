import { useState, useEffect } from 'react';
import { useIntent } from '../context/IntentContext';
import { calculateAnalyticsMetrics } from '../utils/normalizer';

export default function Analytics() {

  const { journeys, sessions, notifications, supabaseConnected, configureSupabase } = useIntent();
  const [sbUrl, setSbUrl] = useState(localStorage.getItem('supabase_url') || import.meta.env.VITE_SUPABASE_URL || '');
  const [sbKey, setSbKey] = useState(localStorage.getItem('supabase_key') || import.meta.env.VITE_SUPABASE_KEY || '');
  const [statusFeedback, setStatusFeedback] = useState('');

  useEffect(() => {
    document.title = "Analytics | ResumeFlow";
  }, []);

  // Focus telemetry live logs
  const [logs, setLogs] = useState([
    { time: '14:02:11', msg: 'Candidate intent mapping stabilized.' },
    { time: '14:02:45', msg: 'Intent fragment RX-4 recovered.' },
    { time: '14:03:02', msg: 'Warning: Inactivity threshold detected in Node B.', isWarn: true },
    { time: '14:03:15', msg: 'Ping response: 12ms. Connection healthy.' }
  ]);

  // Simulate new logs arriving
  useEffect(() => {
    const logMessages = [
      'Syncing telemetry with core node...',
      'Encryption handshake completed.',
      'Focus shifted to documentation reference.',
      'Active cache cleared for completed workflows.',
      'Signal heartbeats verified on telemetry bus.'
    ];

    const timer = setInterval(() => {
      const now = new Date();
      const timeString = now.toTimeString().split(' ')[0];
      const newEntry = {
        time: timeString,
        msg: logMessages[Math.floor(Math.random() * logMessages.length)]
      };
      
      setLogs(prev => {
        const next = [...prev, newEntry];
        if (next.length > 5) next.shift(); // keep 5 logs maximum
        return next;
      });
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  // Compute dynamic recovery statistics & metrics
  const analytics = calculateAnalyticsMetrics(journeys, sessions);
  const totalCompleted = analytics.completedJourneys + journeys.filter(j => j.status === 'resumed').length;
  const totalInterrupted = journeys.filter(j => j.status === 'interrupted' || j.status === 'active').length;
  const totalJourneysCount = analytics.totalJourneys;
  const recoveryPct = totalJourneysCount > 0 ? Math.round((totalCompleted / totalJourneysCount) * 100) : 0;
  const interruptedPct = 100 - recoveryPct;

  // Calculate dynamic focus score (clamped 10..100)
  const focusPercentage = totalJourneysCount > 0
    ? Math.max(10, Math.min(100, Math.round(50 + (analytics.completionRate * 0.3) + Math.min(sessions.length, 10) * 2)))
    : (sessions.length > 0 ? Math.min(100, Math.round(50 + sessions.length * 5)) : 50);
  const strokeDashoffset = 251 - (focusPercentage / 100 * 251);

  // Hourly Activity derived dynamically from tracked sessions
  const hourlyActivity = Array.from({ length: 24 }, () => 0);
  for (const s of sessions) {
    const d = new Date(s.created_at || s.createdAt || 0);
    if (!isNaN(d.getTime())) {
      hourlyActivity[d.getHours()] += 1;
    }
  }
  const maxHourlyActivity = Math.max(1, ...hourlyActivity);

  const handleConnectSupabase = (e) => {
    e.preventDefault();
    if (sbUrl.trim() && sbKey.trim()) {
      configureSupabase(sbUrl.trim(), sbKey.trim());
      setStatusFeedback('Live Supabase Uplink Connected!');
    } else {
      configureSupabase('', '');
      setStatusFeedback('Disconnected. Switched to offline Mock Mode.');
    }
    setTimeout(() => setStatusFeedback(''), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display-lg text-3xl font-black text-white">System Intelligence</h1>
          <p className="text-[rgba(255,255,255,0.75)] text-sm mt-1">Telemetry analysis for session integrity and candidate focus retention.</p>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6">
        
        {/* Total Journeys Recovered (2 cols) */}
        <div className="glass-card md:col-span-2 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden group border border-white/5">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-[80px]" style={{ fontVariationSettings: "'FILL' 1" }}>autorenew</span>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#25D162] glow-accent animate-pulse"></span>
              <span className="font-label-mono text-[9px] text-[#25D162] uppercase tracking-widest">Real-time Recovery</span>
            </div>
            <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider">Total Active Mappings</h3>
            <div className="flex items-baseline gap-4 mt-2">
              <span className="font-headline-lg text-4xl font-bold text-white">{journeys.length}</span>
              <span className="font-label-mono text-[#25D162] text-xs font-semibold">{totalCompleted} recovered / {totalInterrupted} active</span>
            </div>
          </div>
          
          <div className="mt-8 h-12 w-full flex items-end gap-1.5">
            <div className="flex-1 bg-[#25D162]/10 rounded-t-sm h-[40%]"></div>
            <div className="flex-1 bg-[#25D162]/15 rounded-t-sm h-[60%]"></div>
            <div className="flex-1 bg-[#25D162]/20 rounded-t-sm h-[80%]"></div>
            <div className="flex-1 bg-[#25D162]/30 rounded-t-sm h-[55%]"></div>
            <div className="flex-1 bg-[#25D162]/40 rounded-t-sm h-[90%]"></div>
            <div className="flex-1 bg-[#25D162]/60 rounded-t-sm h-[100%]"></div>
          </div>
        </div>

        {/* Focus Hours Progress Ring (1 col) */}
        <div className="glass-card md:col-span-1 p-6 rounded-2xl flex flex-col justify-between border border-white/5">
          <div>
            <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider mb-4">Focus Index</h3>
            <div className="relative w-full aspect-square flex items-center justify-center max-w-[120px] mx-auto">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-white/5" cx="50%" cy="50%" fill="transparent" r="40%" stroke="currentColor" strokeWidth="4"></circle>
                <circle 
                  className="text-[#25D162] drop-shadow-[0_0_8px_rgba(37,209,98,0.4)]" 
                  cx="50%" 
                  cy="50%" 
                  fill="transparent" 
                  r="40%" 
                  stroke="currentColor" 
                  strokeDasharray="251" 
                  strokeDashoffset={strokeDashoffset} 
                  strokeWidth="5"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                ></circle>
              </svg>
              <div className="absolute text-center">
                <span className="block font-headline-lg text-lg font-bold text-white leading-none">{focusPercentage}%</span>
                <span className="block font-label-mono text-[8px] text-[rgba(255,255,255,0.75)] mt-1">OPTIMIZED</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-[10px] font-label-mono text-[rgba(255,255,255,0.75)]">
            <span>Optimal</span>
            <span className="text-[#25D162]">Active Sync</span>
          </div>
        </div>

        {/* Integrity Gauge (1 col) */}
        <div className="glass-card md:col-span-1 p-6 rounded-2xl flex flex-col border border-white/5">
          <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider mb-6">Session Integrity</h3>
          <div className="flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-label-mono">
                <span className="text-[rgba(255,255,255,0.75)]">Resumed</span>
                <span className="text-white font-bold">{recoveryPct}%</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#25D162] rounded-full transition-all duration-700" style={{ width: `${recoveryPct}%` }}></div>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-label-mono">
                <span className="text-[rgba(255,255,255,0.75)]">Interrupted</span>
                <span className="text-white font-bold">{interruptedPct}%</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#ffb4ab] rounded-full transition-all duration-700" style={{ width: `${interruptedPct}%` }}></div>
              </div>
            </div>
            
            <div className="border-t border-white/10 pt-4 mt-auto">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-[10px] text-[rgba(255,255,255,0.75)] leading-normal">
                <span className="font-bold text-[#25D162] block mb-0.5">TELEMETRY STATUS</span>
                {sessions.length} sessions ({analytics.totalFocusFormatted} focus), {notifications.length} alerts.
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap (3 cols) */}
        <div className="glass-card md:col-span-3 p-6 rounded-2xl overflow-hidden relative border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider">Hourly Inactivity Intensity Heatmap</h3>
            <div className="flex items-center gap-3 text-xs font-label-mono">
              <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-[#25D162]/10"></div> Low</div>
              <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-[#25D162]/60"></div> Peak</div>
            </div>
          </div>
          
          <div className="grid grid-cols-12 gap-1.5 h-24">
            {/* Hour cells */}
            {Array.from({ length: 36 }).map((_, i) => {
              const hourIndex = i % 24;
              const hasActivity = sessions.length > 0 && hourlyActivity[hourIndex] > 0;
              const calculatedWeight = hasActivity 
                ? Math.round(20 + (hourlyActivity[hourIndex] / maxHourlyActivity) * 75)
                : [15, 20, 35, 10, 5, 25, 75, 60, 85, 45, 20, 15, 30, 50, 70, 85, 40, 20, 10, 15, 30, 55, 35, 10][hourIndex];
              const w = Math.min(100, calculatedWeight);
              return (
                <div 
                  key={i} 
                  className="rounded-sm transition-colors duration-500 hover:brightness-125"
                  style={{
                    backgroundColor: `rgba(37, 209, 98, ${w / 100})`
                  }}
                  title={`Hour ${hourIndex}:00 - Intensity: ${w}%`}
                ></div>
              );
            })}
          </div>
          <div className="flex justify-between mt-3 font-label-mono text-[9px] text-[rgba(255,255,255,0.75)] opacity-60">
            <span>00:00</span><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span><span>23:59</span>
          </div>
        </div>

        {/* Live Signal Log (1 col) */}
        <div className="glass-card md:col-span-1 p-6 rounded-2xl flex flex-col border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider">Uplink logs</h3>
            <span className="material-symbols-outlined text-sm text-[#25D162] animate-pulse">sensors</span>
          </div>
          <div className="flex-1 space-y-3 font-label-mono text-[10px]">
            {logs.map((log, i) => (
              <div key={i} className="flex items-start gap-2 leading-relaxed border-b border-white/5 pb-1">
                <span className="text-[#25D162] opacity-60 shrink-0">{log.time}</span>
                <span className={log.isWarn ? 'text-[#ffb4ab]' : 'text-[rgba(255,255,255,0.75)]'}>{log.msg}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Smart Inactivity Monitor Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb4ab]">warning</span>
              <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider">Smart Inactivity Monitor</h3>
            </div>
            <span className="bg-[#ffb4ab]/15 text-[#ffb4ab] border border-[#ffb4ab]/30 text-[9px] font-bold px-2 py-0.5 rounded uppercase">Optimization Active</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col justify-center border-r border-white/5 pr-6">
              <p className="font-headline-lg text-lg text-white font-bold">Concentration drop-off</p>
              <p className="text-[rgba(255,255,255,0.75)] text-xs mt-1">14:00 - 16:00 window of high fatigue</p>
              <div className="mt-6 flex items-center gap-4">
                <div className="bg-[#ffb4ab]/10 p-3 rounded-lg border border-[#ffb4ab]/20">
                  <span className="material-symbols-outlined text-[#ffb4ab]">timer_off</span>
                </div>
                <div>
                  <p className="text-white font-bold text-sm">42% Increase</p>
                  <p className="text-[rgba(255,255,255,0.75)] text-[10px]">Unresolved session probability</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4 flex flex-col justify-center">
              <p className="font-label-mono text-[9px] text-[rgba(255,255,255,0.75)]/60 uppercase tracking-widest">Active Mitigation Engines</p>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#25D162] text-[16px]">bolt</span>
                  <span>Auto-Save Telemetry</span>
                </div>
                <span className="text-[#25D162] font-bold font-mono">ACTIVE</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#25D162] text-[16px]">notifications_active</span>
                  <span>Push Engagement Alerts</span>
                </div>
                <span className="text-[#25D162] font-bold font-mono">READY</span>
              </div>
            </div>
          </div>
        </div>

        {/* Supabase Connection Setup Box */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-label-mono text-[rgba(255,255,255,0.75)] uppercase text-[10px] tracking-wider">Supabase Sync Connection</h3>
              <span className={`w-2 h-2 rounded-full ${supabaseConnected ? 'bg-[#25D162] glow-accent' : 'bg-[#ffb4ab]'}`}></span>
            </div>
            <p className="text-xs text-[rgba(255,255,255,0.75)] leading-relaxed">
              Sync your tracking extension with a live Supabase server instance. If left blank, the system operates in offline **Mock Mode**.
            </p>
          </div>
          
          <form onSubmit={handleConnectSupabase} className="space-y-3 mt-4">
            <input 
              type="text" 
              placeholder="Supabase API URL" 
              className="w-full bg-[#2B2B2B] border border-white/10 rounded-lg px-3 py-2 text-xs focus:border-[#25D162] focus:outline-none"
              value={sbUrl}
              onChange={(e) => setSbUrl(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="Supabase Anon/Service Key" 
              className="w-full bg-[#2B2B2B] border border-white/10 rounded-lg px-3 py-2 text-xs focus:border-[#25D162] focus:outline-none"
              value={sbKey}
              onChange={(e) => setSbKey(e.target.value)}
            />

            {statusFeedback && (
              <p className="text-[11px] font-label-mono text-[#25D162]">{statusFeedback}</p>
            )}

            <button 
              type="submit"
              className="w-full mt-4 bg-[#25D162] text-[#1D1D1D] py-2.5 rounded-lg font-bold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer font-label-mono"
            >
              {supabaseConnected ? 'UPDATE CONNECTION' : 'ESTABLISH CONNECTION'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

