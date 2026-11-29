import { useState, useEffect, useMemo } from 'react';
import { useIntent } from '../context/IntentContext';
import { getFallbackCategoryIcon, filterAndSortJourneys } from '../utils/normalizer';
import { calculateNextRecurrence } from '../utils/scheduler';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import SnoozeModal from '../components/SnoozeModal';

const PRIORITY_STYLES = {
  urgent: 'bg-[#1D1D1D]/85 text-[#FFB4AB] border-[#FFB4AB]/45',
  high: 'bg-[#1D1D1D]/85 text-[#25D162] border-[#25D162]/50',
  medium: 'bg-[#1D1D1D]/85 text-white border-white/25',
  low: 'bg-[#1D1D1D]/85 text-white/70 border-white/15'
};

const RECURRENCE_LABELS = {
  daily: 'Daily',
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  weekly: 'Weekly',
  custom_hours: 'Every 4h'
};

function formatCountdown(targetIso, nowMs) {
  if (!targetIso) return null;
  const targetMs = new Date(targetIso).getTime();
  if (isNaN(targetMs)) return null;
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) return 'Due now';
  const totalMins = Math.round(diffMs / 60000);
  if (totalMins < 60) return `in ${totalMins}m`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs < 24) return mins > 0 ? `in ${hrs}h ${mins}m` : `in ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `in ${days}d`;
}

export default function Journeys() {
  const { journeys, resumeJourney, snoozeJourney, deleteJourney, completeJourney, updateJourney } = useIntent();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortOption, setSortOption] = useState('last_active_at:desc');
  const [journeyToDelete, setJourneyToDelete] = useState(null);
  const [journeyToSnooze, setJourneyToSnooze] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    document.title = "Saved Journeys | ResumeFlow";
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const priorityCounts = useMemo(() => {
    const counts = { all: journeys.length, urgent: 0, high: 0, medium: 0, low: 0 };
    for (const j of journeys) {
      const p = String(j?.priority || 'medium').toLowerCase();
      if (Object.hasOwn(counts, p)) counts[p] += 1;
    }
    return counts;
  }, [journeys]);

  const filteredJourneys = useMemo(() => {
    const [sortBy, sortDir] = sortOption.split(':');
    return filterAndSortJourneys(journeys, {
      status: filter,
      category: categoryFilter,
      priority: priorityFilter,
      query: searchQuery,
      sortBy,
      sortDir
    });
  }, [journeys, filter, categoryFilter, priorityFilter, searchQuery, sortOption]);

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Learning': return 'bg-[#18863F]/15 dark:bg-[#25D162]/15 text-[#157336] dark:text-[#25D162] border-[#18863F]/30 dark:border-[#25D162]/35';
      case 'Coding': return 'bg-[#1D1D1D]/10 dark:bg-[#25D162]/10 text-[#1D1D1D] dark:text-[#25D162] border-[#1D1D1D]/20 dark:border-[#25D162]/25';
      case 'Documentation': return 'bg-[#18863F]/15 dark:bg-white/10 text-[#157336] dark:text-white border-[#18863F]/30 dark:border-white/20';
      case 'Shopping': return 'bg-[#1D1D1D]/10 dark:bg-white/10 text-[#1D1D1D] dark:text-white/90 border-[#1D1D1D]/20 dark:border-white/20';
      default: return 'bg-[#1D1D1D]/10 dark:bg-[#2B2B2B] text-[#1D1D1D] dark:text-white/80 border-[#1D1D1D]/20 dark:border-white/15';
    }
  };

  const getProgressColor = (category) => {
    switch (category) {
      case 'Documentation':
      case 'Shopping':
        return 'bg-gradient-to-r from-[#25D162] to-white/80';
      default:
        return 'bg-[#25D162]';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
        <div>
          <h1 className="font-display-lg text-3xl font-black text-[var(--text-primary,#FFFFFF)] mb-2">Saved Journeys</h1>
          <p className="text-[var(--text-secondary,rgba(255,255,255,0.75))] text-sm max-w-xl">
            Pickup exactly where you left off. Your interrupted digital journeys are cataloged, prioritized, and queued for recovery.
          </p>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {['all', 'active', 'interrupted', 'resumed', 'completed'].map(status => (
            <button 
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-2 rounded-lg font-label-mono text-[10px] uppercase border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                filter === status 
                  ? 'bg-[rgb(var(--primary-rgb)/0.15)] border-[rgb(var(--primary-rgb)/0.4)] text-[var(--primary,#25D162)]' 
                  : 'bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.08))] text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:border-slate-400 dark:hover:border-white/20'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Faceted Filter Toolbar: Search, Category Chips, Priority Matrix & Sort */}
      <div className="glass-panel rounded-2xl p-5 border border-[var(--border-color,rgba(255,255,255,0.08))] space-y-4 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted,rgba(255,255,255,0.60))] text-base">
              search
            </span>
            <input
              type="text"
              aria-label="Search journeys"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, URLs, or tags..."
              className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg py-2 pl-9 pr-8 text-xs text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted,rgba(255,255,255,0.60))] hover:text-[var(--text-primary,#FFFFFF)] p-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>

          {/* Priority Matrix Filter */}
          <div className="md:col-span-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Priority matrix filter">
            {['all', 'urgent', 'high', 'medium', 'low'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-2.5 py-1.5 rounded-lg font-label-mono text-[10px] uppercase border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  priorityFilter === p
                    ? 'bg-[rgb(var(--primary-rgb)/0.2)] border-[rgb(var(--primary-rgb)/0.5)] text-[var(--primary,#25D162)] font-semibold'
                    : 'bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.08))] text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:border-slate-400 dark:hover:border-white/20'
                }`}
              >
                {p} ({priorityCounts[p]})
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-3">
            <select
              aria-label="Sort journeys"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-xs text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="last_active_at:desc">Sort: Recently Active</option>
              <option value="created_at:desc">Sort: Newest First</option>
              <option value="created_at:asc">Sort: Oldest First</option>
              <option value="progress_pct:desc">Sort: Highest Progress</option>
              <option value="priority:desc">Sort: Highest Priority</option>
              <option value="title:asc">Sort: Title A–Z</option>
            </select>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-color,rgba(255,255,255,0.06))]">
          <span className="font-label-mono text-[9px] uppercase tracking-widest text-[var(--text-muted,rgba(255,255,255,0.60))] mr-1">
            Category:
          </span>
          {['all', 'Learning', 'Coding', 'Documentation', 'Shopping', 'Research'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full font-label-mono text-[10px] uppercase border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                categoryFilter === cat
                  ? 'bg-[rgb(var(--accent-rgb)/0.2)] border-[rgb(var(--accent-rgb)/0.5)] text-[var(--accent,#25D162)]'
                  : 'bg-[var(--bg-surface,#2B2B2B)] border-[var(--border-color,rgba(255,255,255,0.08))] text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:border-slate-400 dark:hover:border-white/20'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Journeys Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredJourneys.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              context="search"
              title="No journeys found"
              description={`No journeys found matching status "${filter}"${priorityFilter !== 'all' ? `, priority "${priorityFilter}"` : ''}${categoryFilter !== 'all' ? `, category "${categoryFilter}"` : ''}.`}
              actionText="Clear Filter"
              onAction={() => {
                setFilter('all');
                setCategoryFilter('all');
                setPriorityFilter('all');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          filteredJourneys.map(journey => {
            const progress = journey.progress_pct ?? journey.progressPct ?? 0;
            const priority = String(journey.priority || 'medium').toLowerCase();
            const recurrence = String(journey.recurrence || 'none').toLowerCase();
            const scheduledRaw = journey.scheduled_for || journey.scheduledFor;
            const scheduledTarget = scheduledRaw || (recurrence !== 'none' ? calculateNextRecurrence(recurrence, journey.last_active_at || journey.lastActiveAt || new Date()) : null);
            const countdown = scheduledTarget && journey.status !== 'completed' ? formatCountdown(scheduledTarget, nowMs) : null;
            const isSnoozed = Boolean(scheduledRaw && (journey.snoozed === true || recurrence === 'none'));

            let domainDisplay = journey.start_url || journey.url || '';
            try {
              domainDisplay = new URL(domainDisplay).hostname.replace('www.', '');
            } catch {
              domainDisplay = 'link';
            }

            const rawDate = journey.last_active_at || journey.lastActiveAt;
            const activeDate = rawDate ? new Date(rawDate) : null;
            const dateDisplay = (!activeDate || isNaN(activeDate.getTime()) || activeDate.getTime() === 0) ? 'Recently' : activeDate.toLocaleDateString();

            return (
              <div key={journey.id} className="glass-card rounded-2xl overflow-hidden flex flex-col group border border-[var(--border-color,rgba(255,255,255,0.08))]">
                {/* Thumbnail header */}
                <div className="relative h-44 overflow-hidden flex flex-col justify-between p-3.5 bg-[#1D1D1D]">
                  <img 
                    alt={journey.title} 
                    className="absolute inset-0 w-full h-full object-cover blur-sm scale-110 group-hover:scale-100 transition-transform duration-700 opacity-60" 
                    src={journey.thumbnail_url || getFallbackCategoryIcon(journey.category)} 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackCategoryIcon(journey.category);
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#1D1D1D]/70 via-[#1D1D1D]/25 to-[#1D1D1D]"></div>
                  
                  {/* Stacked Top Badges & Recurrence Chips */}
                  <div className="relative z-10 flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-label-mono text-[9px] tracking-widest border ${getCategoryColor(journey.category)}`}>
                          {(journey.category || 'Research').toUpperCase()}
                        </span>
                        <span className="bg-[#1D1D1D]/70 backdrop-blur-md text-[rgba(255,255,255,0.75)] px-2.5 py-0.5 rounded-full font-label-mono text-[9px] border border-white/10 uppercase">
                          {domainDisplay}
                        </span>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full font-label-mono text-[9px] tracking-widest uppercase border backdrop-blur-md ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium}`}>
                        {priority}
                      </span>
                    </div>

                    {/* Recurrence & Countdown Chips */}
                    {(recurrence !== 'none' || countdown) && (
                      <div className="flex flex-wrap gap-1.5">
                        {recurrence !== 'none' && (
                          <span className="px-2 py-0.5 rounded-full bg-[#25D162]/20 text-[#25D162] border border-[#25D162]/30 font-label-mono text-[9px] uppercase flex items-center gap-1 backdrop-blur-md">
                            <span className="material-symbols-outlined text-[11px]">repeat</span>
                            {RECURRENCE_LABELS[recurrence] || recurrence}
                          </span>
                        )}
                        {countdown && (
                          <span className="px-2 py-0.5 rounded-full bg-[#25D162]/20 text-[#25D162] border border-[#25D162]/30 font-label-mono text-[9px] flex items-center gap-1 backdrop-blur-md">
                            <span className="material-symbols-outlined text-[11px]">alarm</span>
                            {isSnoozed ? `Snoozed ${countdown}` : `Next ${countdown}`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 mt-3">
                    <h3 className="font-headline-lg text-base font-bold text-white leading-tight truncate">
                      {journey.title}
                    </h3>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[var(--text-secondary,rgba(255,255,255,0.75))] flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">schedule</span>
                        Active: {dateDisplay}
                      </span>
                      <span className="text-[var(--primary,#25D162)] font-label-mono text-[10px] tracking-widest uppercase">
                        {progress}% complete
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getProgressColor(journey.category)} transition-all duration-1000`} 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>

                    {/* Quick Priority Switcher */}
                    {typeof updateJourney === 'function' && (
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-label-mono text-[9px] uppercase tracking-wider text-[var(--text-muted,rgba(255,255,255,0.60))]">
                          Priority
                        </span>
                        <select
                          aria-label={`Priority for ${journey.title}`}
                          value={priority}
                          onChange={(e) => updateJourney(journey.id, { priority: e.target.value })}
                          className="bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded px-2 py-0.5 font-label-mono text-[10px] uppercase text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none cursor-pointer"
                        >
                          <option value="urgent">Urgent</option>
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </div>
                    )}
                  </div>


                  {/* Actions */}
                  <div className="flex items-center justify-between gap-3">
                    {journey.status !== 'completed' ? (
                      <button 
                        onClick={() => resumeJourney(journey.id)}
                        className="flex-1 electric-flow text-[#1D1D1D] font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">play_arrow</span>
                        <span className="font-label-mono">RESUME</span>
                      </button>
                    ) : (
                      <div className="flex-1 py-2 px-4 rounded-lg bg-[rgb(var(--primary-rgb)/0.1)] text-[var(--primary,#25D162)] font-label-mono text-center text-xs border border-[rgb(var(--primary-rgb)/0.2)]">
                        COMPLETED
                      </div>
                    )}

                    <div className="flex gap-2">
                      {journey.status !== 'completed' && (
                        <>
                          <button 
                            onClick={() => setJourneyToSnooze(journey)}
                            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--accent,#25D162)] border border-[var(--border-color,rgba(255,255,255,0.08))] transition-colors cursor-pointer" 
                            title="Snooze Reminder"
                            aria-label={`Snooze ${journey.title}`}
                          >
                            <span className="material-symbols-outlined text-base">snooze</span>
                          </button>
                          <button 
                            onClick={() => completeJourney(journey.id)}
                            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] border border-[var(--border-color,rgba(255,255,255,0.08))] transition-colors cursor-pointer" 
                            title="Mark Complete"
                            aria-label={`Complete ${journey.title}`}
                          >
                            <span className="material-symbols-outlined text-base">check_circle</span>
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => setJourneyToDelete(journey)}
                        className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-error,#FFB4AB)] border border-[var(--border-color,rgba(255,255,255,0.08))] transition-colors cursor-pointer" 
                        title="Delete Journey"
                        aria-label={`Delete ${journey.title}`}
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmModal
        isOpen={!!journeyToDelete}
        title="Delete Journey"
        message={`Are you sure you want to delete "${journeyToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={() => {
          if (journeyToDelete) {
            deleteJourney(journeyToDelete.id);
            setJourneyToDelete(null);
          }
        }}
        onCancel={() => setJourneyToDelete(null)}
      />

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

