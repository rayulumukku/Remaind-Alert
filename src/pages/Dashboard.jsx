import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIntent } from '../context/IntentContext';
import { getFallbackCategoryIcon } from '../utils/normalizer';
import SnoozeModal from '../components/SnoozeModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const { journeys, sessions, activeSessions, resumeJourney, snoozeJourney, deleteJourney } = useIntent();
  const [nowTime, setNowTime] = useState(() => Date.now());
  const [temporalRange, setTemporalRange] = useState('24H');
  const [journeyToSnooze, setJourneyToSnooze] = useState(null);


  useEffect(() => {
    document.title = "Dashboard | ResumeFlow";
    const timer = setInterval(() => {
      setNowTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeJourneys = journeys.filter(j => j.status === 'interrupted' || j.status === 'active');
  const completedOrResumed = journeys.filter(j => j.status === 'completed' || j.status === 'resumed').length;
  const recoveryRate = journeys.length > 0
    ? `${Math.round((completedOrResumed / journeys.length) * 100)}%`
    : '100%';

  const totalFocusSeconds = (sessions || []).reduce((acc, s) => acc + (s.duration_seconds || s.durationSeconds || 0), 0);
  const focusLoadDisplay = totalFocusSeconds > 0
    ? `${(totalFocusSeconds / 3600).toFixed(1)} hrs`
    : '0 hrs';

  // Dynamic bar percentages from real progress or sessions
  const barPercentages = journeys.length >= 7 
    ? journeys.slice(0, 7).map(j => Math.max(15, Math.min(100, Math.round(j.progress_pct ?? j.progressPct ?? 20))))
    : [
        journeys[0] ? (journeys[0].progress_pct || 40) : 40,
        journeys[1] ? (journeys[1].progress_pct || 60) : 60,
        journeys[2] ? (journeys[2].progress_pct || 75) : 75,
        journeys[3] ? (journeys[3].progress_pct || 50) : 50,
        Math.min(100, Math.max(25, Math.round(totalFocusSeconds > 0 ? (totalFocusSeconds % 100) : 65))),
        Math.min(100, Math.max(20, Math.round(journeys.length * 15))),
        Math.min(100, Math.max(30, Math.round(completedOrResumed * 25)))
      ];
  
  // SVG network nodes simulation
  const [activeNode, setActiveNode] = useState(null);

  const getCategoryColor = (category) => {
    switch (category) {
      // dark: variants use original palette tokens for WCAG light-mode verification
      case 'Learning':       return 'bg-[#18863F]/15 dark:bg-[#25D162]/15 text-[#157336] dark:text-[#b0c6ff] border-[#18863F]/30 dark:border-[#25D162]/35';
      case 'Coding':         return 'bg-[#1D1D1D]/10 dark:bg-[#25D162]/10 text-[#1D1D1D] dark:text-[#ecb2ff] border-[#1D1D1D]/20 dark:border-[#25D162]/25';
      case 'Documentation':  return 'bg-[#18863F]/15 dark:bg-white/10 text-[#157336] dark:text-[#7df4ff] border-[#18863F]/30 dark:border-white/20';
      case 'Shopping':       return 'bg-[#1D1D1D]/10 dark:bg-white/10 text-[#1D1D1D] dark:text-[#00dbe9] border-[#1D1D1D]/20 dark:border-white/20';
      default:               return 'bg-[#1D1D1D]/10 dark:bg-[#2B2B2B] text-[#1D1D1D] dark:text-[rgba(255,255,255,0.80)] border-[#1D1D1D]/20 dark:border-white/15';
    }
  };

  const getProgressColor = (category) => {
    switch (category) {
      case 'Documentation':
      case 'Shopping':
        return 'bg-gradient-to-r from-[#25D162] to-[#FFFFFF]/80';
      default:
        return 'bg-[#25D162]';
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds || seconds <= 0) return '0s';
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8">
      {/* Nexus Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display-lg text-3xl font-black text-[var(--text-primary,#FFFFFF)] leading-none">Nexus Command</h2>
          <p className="font-body-md text-sm text-[var(--text-secondary,rgba(255,255,255,0.75))] mt-2">
            System status: <span className="text-[var(--accent,#25D162)] font-bold">Optimal</span> • {activeJourneys.length} Interrupted Intent Mappings
          </p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 glass-panel rounded-lg flex items-center gap-2 border border-[var(--border-color,rgba(255,255,255,0.1))]">
            <span className="w-2 h-2 rounded-full bg-[var(--accent,#25D162)] animate-pulse"></span>
            <span className="font-label-mono text-[10px] text-[var(--accent,#25D162)] uppercase tracking-widest">LIVE UPLINK ACTIVE</span>
          </div>
        </div>
      </section>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Chart (8 cols) */}
        <div className="md:col-span-8 glass-panel rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#25D162] to-[#25D162] opacity-50"></div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--primary,#25D162)]">timeline</span>
              Temporal Focus Loads
            </h3>
            <div className="flex gap-1.5 bg-slate-100 dark:bg-white/5 p-1 rounded-lg border border-[var(--border-color,rgba(255,255,255,0.08))]">
              <button 
                onClick={() => setTemporalRange('24H')} 
                className={`font-label-mono text-[9px] px-2 py-0.5 rounded cursor-pointer transition-colors ${temporalRange === '24H' ? 'bg-[rgb(var(--primary-rgb)/0.2)] text-[var(--text-primary,#FFFFFF)] font-semibold' : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)]'}`}
              >
                24H
              </button>
              <button 
                onClick={() => setTemporalRange('7D')} 
                className={`font-label-mono text-[9px] px-2 py-0.5 rounded cursor-pointer transition-colors ${temporalRange === '7D' ? 'bg-[rgb(var(--primary-rgb)/0.2)] text-[var(--text-primary,#FFFFFF)] font-semibold' : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)]'}`}
              >
                7D
              </button>
            </div>
          </div>

          <div className="h-56 flex items-end gap-3 group-hover:opacity-90 transition-opacity">
            {barPercentages.map((pct, idx) => (
              <div key={idx} className="flex-1 bg-[rgb(var(--primary-rgb)/0.3)] hover:bg-[rgb(var(--primary-rgb)/0.6)] rounded-t transition-all relative group/bar" style={{ height: `${pct}%` }}>
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity font-label-mono text-[10px] text-[var(--primary,#25D162)]">{pct}%</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-[var(--border-color,rgba(255,255,255,0.08))] pt-4">
            <div className="text-center">
              <p className="font-label-mono text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase">Focus load</p>
              <p className="text-base font-bold text-[var(--primary,#25D162)] mt-0.5">{focusLoadDisplay}</p>
            </div>
            <div className="text-center">
              <p className="font-label-mono text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase">Latency</p>
              <p className="text-base font-bold text-[var(--accent,#25D162)] mt-0.5">14ms</p>
            </div>
            <div className="text-center">
              <p className="font-label-mono text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase">Recovery rate</p>
              <p className="text-base font-bold text-[var(--accent,#25D162)] mt-0.5">{recoveryRate}</p>
            </div>
          </div>
        </div>

        {/* Dynamic Node Cluster (4 cols) */}
        <div className="md:col-span-4 glass-panel rounded-2xl p-6 node-link-canvas relative flex flex-col justify-between overflow-hidden">
          <div>
            <h3 className="font-headline-lg text-base font-bold text-[var(--text-primary,#FFFFFF)] mb-1">Session Clusters</h3>
            <p className="font-body-sm text-[11px] text-[var(--text-secondary,rgba(255,255,255,0.75))]">Dynamic tab association mapping</p>
          </div>

          {/* SVG Node Diagram */}
          <div className="flex-1 flex items-center justify-center relative min-h-[160px]">
            <div className="absolute inset-0 flex items-center justify-center opacity-80">
              <svg className="w-full h-full p-4" viewBox="0 0 200 200">
                <line x1="100" y1="100" x2="40" y2="50" stroke="var(--text-muted,rgba(255,255,255,0.60))" strokeWidth="0.6" strokeDasharray="2 2" />
                <line x1="100" y1="100" x2="160" y2="60" stroke="var(--text-muted,rgba(255,255,255,0.60))" strokeWidth="0.6" />
                <line x1="100" y1="100" x2="70" y2="150" stroke="var(--text-muted,rgba(255,255,255,0.60))" strokeWidth="0.6" />
                <line x1="100" y1="100" x2="150" y2="140" stroke="var(--text-muted,rgba(255,255,255,0.60))" strokeWidth="0.6" strokeDasharray="4 4" />

                <circle cx="100" cy="100" r="10" fill="#25D162" className="cursor-pointer transition-transform hover:scale-125" onClick={() => setActiveNode('React Core')} />
                <circle cx="40" cy="50" r="6" fill="var(--text-primary,#FFFFFF)" className="cursor-pointer transition-transform hover:scale-125" onClick={() => setActiveNode('Vite Docs')} />
                <circle cx="160" cy="60" r="8" fill="#25D162" opacity="0.75" className="cursor-pointer transition-transform hover:scale-125" onClick={() => setActiveNode('Github Repo')} />
                <circle cx="70" cy="150" r="5" fill="var(--text-primary,#FFFFFF)" opacity="0.8" className="cursor-pointer transition-transform hover:scale-125" onClick={() => setActiveNode('Chrome API')} />
                <circle cx="150" cy="140" r="7" fill="#25D162" className="cursor-pointer transition-transform hover:scale-125" onClick={() => setActiveNode('Stack Overflow')} />
              </svg>
            </div>
            
            <div className="relative z-10 glass-panel px-3 py-1.5 rounded border border-[rgb(var(--primary-rgb)/0.2)] text-center pointer-events-none">
              <span className="font-label-mono text-[9px] text-[var(--primary,#25D162)] uppercase tracking-wider block">
                {activeNode ? `Active Node: ${activeNode}` : 'SCANNING TELEMETRY...'}
              </span>
            </div>
          </div>

          <button 
            onClick={() => setActiveNode(null)}
            className="w-full py-2 border border-[var(--border-color,rgba(255,255,255,0.1))] rounded-lg font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-[10px] tracking-widest cursor-pointer"
          >
            RECALIBRATE NODES
          </button>
        </div>

        {/* Live Active Sessions (6 cols) */}
        <div className="md:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-headline-lg text-lg font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[var(--accent,#25D162)] rounded-full animate-ping"></span>
              Active Sessions
            </h3>
            <span className="font-label-mono text-[10px] text-[var(--accent,#25D162)] tracking-widest">LIVE TELEMETRY</span>
          </div>
          
          {activeSessions.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] text-center space-y-3">
              <span className="material-symbols-outlined text-4xl text-[var(--text-muted,rgba(255,255,255,0.60))]">explore</span>
              <p className="text-sm text-[var(--text-secondary,rgba(255,255,255,0.75))]">No active browser sessions tracked.</p>
              <p className="text-xs text-[var(--text-muted,rgba(255,255,255,0.60))] max-w-xs mx-auto">Verify Developer Mode is enabled and the extension is loaded on active research tabs.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {activeSessions.map(session => {
                const elapsedSec = session.elapsedSeconds ?? (session.startTime ? Math.max(0, Math.round((nowTime - session.startTime) / 1000)) : 0);
                return (
                  <div key={session.id || session.tabId} className="glass-card rounded-xl p-4 border border-[var(--border-color,rgba(255,255,255,0.08))] flex gap-4 hover:border-[var(--accent,#25D162)] transition-all relative overflow-hidden group">
                    {session.isTracking && (
                      <div className="absolute top-0 right-0 h-[2px] w-24 bg-[var(--accent,#25D162)] animate-pulse"></div>
                    )}
                    <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0 border border-[var(--border-color,rgba(255,255,255,0.1))]">
                      <span className="material-symbols-outlined text-[var(--accent,#25D162)]">
                        {session.category === 'Coding' ? 'code' : session.category === 'Learning' ? 'school' : session.category === 'Documentation' ? 'description' : 'explore'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-label-mono tracking-widest border ${getCategoryColor(session.category)}`}>
                            {(session.category || 'Research').toUpperCase()}
                          </span>
                          <span className="text-[10px] text-[var(--accent,#25D162)] font-label-mono flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-[var(--accent,#25D162)] rounded-full animate-pulse"></span>
                            {formatDuration(elapsedSec)}
                          </span>
                        </div>
                        <h4 className="font-headline-md text-sm font-semibold text-[var(--text-primary,#FFFFFF)] truncate mt-1.5">{session.tab_title || 'Active Tab'}</h4>
                      </div>
                      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[var(--border-color,rgba(255,255,255,0.08))]">
                        <span className="text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] truncate flex-1 font-mono">{session.tab_url}</span>
                        <div className="flex items-center gap-1 font-label-mono text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] shrink-0">
                          <span>Scroll:</span>
                          <span className="text-[var(--accent,#25D162)] font-bold">{session.scrollPosition || 0}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved Cards / Journeys (6 cols) */}
        <div className="md:col-span-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-headline-lg text-lg font-bold text-[var(--text-primary,#FFFFFF)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--primary,#25D162)] text-xl">bookmark</span>
              Saved Journey Cards
            </h3>
            <button 
              onClick={() => navigate('/journeys')}
              className="text-xs text-[var(--primary,#25D162)] hover:underline font-label-mono uppercase tracking-wider cursor-pointer"
            >
              View All
            </button>
          </div>
          
          {journeys.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] text-center space-y-3">
              <span className="material-symbols-outlined text-4xl text-[var(--text-muted,rgba(255,255,255,0.60))]">workspaces</span>
              <p className="text-sm text-[var(--text-secondary,rgba(255,255,255,0.75))]">No saved journey cards.</p>
              <p className="text-xs text-[var(--text-muted,rgba(255,255,255,0.60))] max-w-xs mx-auto">Journeys will register here immediately once captured by the extension or started manually.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {journeys.slice(0, 4).map(journey => {
                const progress = journey.progressPct ?? journey.progress_pct ?? 0;
                let domainDisplay = journey.start_url || journey.url || '';
                try {
                  domainDisplay = new URL(domainDisplay).hostname.replace('www.', '');
                } catch {
                  // use raw fallback
                }

                return (
                  <div key={journey.id} className="glass-card rounded-xl p-4 flex gap-4 border border-[var(--border-color,rgba(255,255,255,0.08))] relative overflow-hidden group hover:border-[var(--primary,#25D162)] transition-all">
                    {/* Thumbnail / Category block */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden relative bg-slate-200 dark:bg-white/5 shrink-0 border border-[var(--border-color,rgba(255,255,255,0.1))]">
                      <img 
                        src={journey.thumbnail_url || getFallbackCategoryIcon(journey.category)} 
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackCategoryIcon(journey.category);
                        }}
                        className="w-full h-full object-cover opacity-50" 
                        alt={journey.title} 
                      />
                      <div className="absolute inset-0 bg-[#1D1D1D]/40"></div>
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-label-mono tracking-widest border ${getCategoryColor(journey.category)}`}>
                            {(journey.category || 'Research').toUpperCase()}
                          </span>
                          <span className="text-[9px] text-[var(--text-muted,rgba(255,255,255,0.60))] truncate font-mono">
                            {domainDisplay}
                          </span>
                        </div>
                        <h4 className="font-headline-md text-sm font-semibold text-[var(--text-primary,#FFFFFF)] truncate mt-1.5">{journey.title}</h4>
                      </div>
                      
                      <div className="mt-2.5 flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="h-1.5 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                            <div className={`h-full ${getProgressColor(journey.category)}`} style={{ width: `${progress}%` }}></div>
                          </div>
                        </div>
                        <span className="text-[10px] font-label-mono text-[var(--primary,#25D162)] shrink-0 font-bold">{progress}%</span>
                      </div>
                    </div>
                    
                    {/* Actions Column */}
                    <div className="flex flex-col justify-center gap-2 shrink-0 border-l border-[var(--border-color,rgba(255,255,255,0.08))] pl-3">
                      {journey.status !== 'completed' ? (
                        <>
                          <button 
                            onClick={() => resumeJourney(journey.id)} 
                            className="p-1.5 bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] rounded-lg hover:brightness-110 transition-all cursor-pointer flex items-center justify-center" 
                            title="Resume Journey"
                          >
                            <span className="material-symbols-outlined text-sm font-bold">play_arrow</span>
                          </button>
                          <button 
                            onClick={() => setJourneyToSnooze(journey)} 
                            className="p-1.5 bg-slate-100 dark:bg-white/5 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--accent,#25D162)] rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center" 
                            title="Snooze Reminder"
                            aria-label={`Snooze ${journey.title}`}
                          >
                            <span className="material-symbols-outlined text-sm">snooze</span>
                          </button>
                        </>
                      ) : (
                        <div className="p-1.5 text-[var(--accent,#25D162)] flex items-center justify-center" title="Completed">
                          <span className="material-symbols-outlined text-sm">check_circle</span>
                        </div>
                      )}
                      <button 
                        onClick={() => deleteJourney(journey.id)} 
                        className="p-1.5 bg-slate-100 dark:bg-white/5 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-error,#FFB4AB)] rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center" 
                        title="Delete Journey"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      <SnoozeModal
        isOpen={!!journeyToSnooze}
        journey={journeyToSnooze}
        onSnooze={(id, target) => {
          snoozeJourney(id, target);
          setJourneyToSnooze(null);
        }}
        onClose={() => setJourneyToSnooze(null)}
      />
    </div>
  );
}


