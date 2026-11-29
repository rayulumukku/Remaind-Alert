import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useIntent } from '../context/IntentContext';
import { useTheme } from '../context/ThemeContext';
import logoImg from '../assets/logo.png';

export default function Navbar({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { journeys, notifications, markAllNotificationsRead, addNewJourney, resumeJourney } = useIntent();
  const { toggleTheme, isDark } = useTheme();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showNewJourneyModal, setShowNewJourneyModal] = useState(() => Boolean(location.state?.openNewJourney));
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  // Form states for new journey
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('Learning');
  const [newPriority, setNewPriority] = useState('medium');
  const [newRecurrence, setNewRecurrence] = useState('none');

  const unreadNotifs = notifications.filter(n => !n.read_at);

  const searchFilteredJourneys = searchQuery.trim()
    ? journeys.filter(j => {
        const q = searchQuery.toLowerCase();
        const titleMatch = (j.title || '').toLowerCase().includes(q);
        const catMatch = (j.category || j.category_id || '').toLowerCase().includes(q);
        const urlMatch = (j.start_url || j.url || '').toLowerCase().includes(q);
        const tagMatch = Array.isArray(j.tags) && j.tags.some(t => String(t).toLowerCase().includes(q));
        return titleMatch || catMatch || urlMatch || tagMatch;
      })
    : [];

  // Close notification & search dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)) {
        // keep open unless clicking outside mobile header
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for Command Palette trigger to open New Journey modal
  useEffect(() => {
    const handleOpenModal = () => setShowNewJourneyModal(true);
    window.addEventListener('resumeflow:open-new-journey', handleOpenModal);
    return () => window.removeEventListener('resumeflow:open-new-journey', handleOpenModal);
  }, []);

  // Open New Journey modal when navigated from routes where Navbar was unmounted
  useEffect(() => {
    if (location.state?.openNewJourney) {
      const rafId = requestAnimationFrame(() => {
        setShowNewJourneyModal(true);
        navigate(location.pathname, { replace: true, state: {} });
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [location.state, location.pathname, navigate]);

  // Escape key handler for New Journey modal
  useEffect(() => {
    if (!showNewJourneyModal) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowNewJourneyModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showNewJourneyModal]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Journeys', path: '/journeys', icon: 'rocket_launch' },
    { name: 'Timeline', path: '/timeline', icon: 'hub' },
    { name: 'Analytics', path: '/analytics', icon: 'insights' }
  ];

  const handleCreateJourney = (e) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;
    addNewJourney(newTitle, newUrl, newCategory, [], {
      priority: newPriority,
      recurrence: newRecurrence
    });
    setNewTitle('');
    setNewUrl('');
    setNewPriority('medium');
    setNewRecurrence('none');
    setShowNewJourneyModal(false);
    navigate('/journeys');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary,#1D1D1D)] text-[var(--text-primary,#FFFFFF)] antialiased">
      {/* 1. TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[rgb(var(--bg-primary-rgb)/0.8)] backdrop-blur-md border-b border-[var(--border-color,rgba(255,255,255,0.08))] shadow-2xl flex justify-between items-center h-16 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <span 
            className="font-headline-lg text-[20px] font-bold text-[var(--primary,#25D162)] cursor-pointer drop-shadow-[0_0_8px_rgba(37,209,98,0.4)] flex items-center gap-2"
            onClick={() => navigate('/')}
          >
            <img src={logoImg} className="w-6 h-6 object-contain" alt="ResumeFlow Logo" />
            ResumeFlow
          </span>
        </div>
        
        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-8 relative" ref={searchRef}>
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary,rgba(255,255,255,0.75))] text-sm">search</span>
            <input 
              className="w-full bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg py-1.5 pl-10 pr-16 font-body-sm text-[var(--text-primary,#FFFFFF)] focus:outline-none focus:border-[var(--primary,#25D162)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none transition-all" 
              placeholder="Search journeys, tags, or URLs..." 
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
            />
            {searchQuery ? (
              <button 
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)] text-xs p-1 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded"
              >
                <span className="material-symbols-outlined text-xs">close</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('resumeflow:open-command-palette'))}
                aria-label="Open command palette"
                title="Command Palette (⌘K / Ctrl+K)"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 font-label-mono text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                ⌘K
              </button>
            )}
          </div>

          {showSearchResults && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-surface,#2B2B2B)] rounded-xl border border-[var(--border-color,rgba(255,255,255,0.08))] shadow-2xl overflow-hidden z-50 max-h-72 overflow-y-auto p-2 space-y-1">
              {searchFilteredJourneys.length === 0 ? (
                <div className="p-3 text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] text-center font-mono">No matching journeys found</div>
              ) : (
                searchFilteredJourneys.map(j => (
                  <div 
                    key={j.id}
                    onClick={() => {
                      setShowSearchResults(false);
                      setSearchQuery('');
                      navigate('/journeys');
                    }}
                    className="p-2.5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary,#FFFFFF)] truncate">{j.title}</p>
                      <p className="text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] truncate font-mono">{j.start_url || j.url}</p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        resumeJourney(j.id);
                        setShowSearchResults(false);
                      }}
                      className="px-2 py-1 bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] rounded text-[10px] font-bold font-label-mono shrink-0 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                    >
                      RESUME
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* TopBar Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Mobile Search Toggle Button */}
          <button
            type="button"
            aria-label={mobileSearchOpen ? "Close search bar" : "Open search bar"}
            onClick={() => setMobileSearchOpen(prev => !prev)}
            className="md:hidden p-1.5 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-colors rounded-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileSearchOpen ? 'close' : 'search'}
            </span>
          </button>

          {/* Theme Toggle Button */}
          <button 
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            className="p-1.5 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-transform scale-105 active:scale-95 cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <span className="material-symbols-outlined text-[20px]">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Notification bell */}
          <div className="relative" ref={notifRef}>
            <button 
              type="button"
              className="material-symbols-outlined text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-colors scale-105 active:scale-95 cursor-pointer relative p-1 rounded-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              onClick={() => {
                setShowNotifMenu(!showNotifMenu);
                if (!showNotifMenu) markAllNotificationsRead();
              }}
              aria-label="Notifications"
              aria-expanded={showNotifMenu}
              aria-haspopup="dialog"
              title="Notifications"
            >
              notifications
              {unreadNotifs.length > 0 && (
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[var(--accent,#25D162)] rounded-full animate-pulse"></span>
              )}
            </button>

            {showNotifMenu && (
              <div 
                role="dialog"
                aria-label="Signal Alerts"
                className="absolute right-0 mt-3 w-80 bg-[var(--bg-surface,#2B2B2B)] rounded-xl overflow-hidden shadow-2xl border border-[var(--border-color,rgba(255,255,255,0.08))] z-[100] p-4 space-y-3"
              >
                <div className="flex justify-between items-center border-b border-[var(--border-color,rgba(255,255,255,0.08))] pb-2">
                  <h4 className="font-label-mono text-xs text-[var(--primary,#25D162)] uppercase tracking-widest font-semibold">Signal Alerts</h4>
                  <button 
                    type="button"
                    aria-label="Close notifications"
                    className="text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:underline cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded" 
                    onClick={() => setShowNotifMenu(false)}
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-[11px] text-[var(--text-secondary,rgba(255,255,255,0.75))] text-center py-4">No alert logs received.</p>
                  ) : (
                    notifications.map(n => {
                      const d = new Date(n.sent_at || n.sentAt || 0);
                      const timeStr = isNaN(d.getTime()) || d.getTime() === 0 ? 'Recently' : d.toLocaleTimeString();
                      return (
                        <div key={n.id} className="p-2.5 bg-slate-100 dark:bg-white/5 rounded-lg text-[11px] leading-relaxed border border-[var(--border-color,rgba(255,255,255,0.08))]">
                          <p className="text-[var(--text-primary,#FFFFFF)]">{n.message}</p>
                          <span className="text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] mt-1 block font-mono">
                            {timeStr}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <button 
            type="button"
            className="material-symbols-outlined text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-colors scale-105 active:scale-95 cursor-pointer p-1 rounded-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            onClick={() => navigate('/auth')}
            aria-label="Log out"
            title="Log Out"
          >
            logout
          </button>

          <button 
            type="button"
            className="p-1.5 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-transform scale-105 active:scale-95 cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            onClick={() => navigate('/settings')}
            aria-label="Settings"
            title="Settings"
          >
            <span className="material-symbols-outlined">settings</span>
          </button>
          
          <div className="w-8 h-8 rounded-full bg-primary-container overflow-hidden border border-[var(--border-color,rgba(255,255,255,0.2))] ml-1 shrink-0">
            <img alt="User profile" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"/>
          </div>
        </div>
      </header>

      {/* Mobile Expandable Search Bar */}
      {mobileSearchOpen && (
        <div 
          ref={mobileSearchRef}
          className="md:hidden fixed top-16 left-0 right-0 z-40 bg-[rgb(var(--bg-surface-rgb)/0.95)] backdrop-blur-xl border-b border-[var(--border-color,rgba(255,255,255,0.08))] p-3 shadow-2xl"
        >
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary,rgba(255,255,255,0.75))] text-sm">search</span>
            <input 
              autoFocus
              className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg py-2 pl-9 pr-8 text-xs text-[var(--text-primary,#FFFFFF)] focus:outline-none focus:border-[var(--primary,#25D162)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              placeholder="Search journeys, tags, or URLs..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                aria-label="Clear mobile search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)] text-xs p-1"
              >
                <span className="material-symbols-outlined text-xs">close</span>
              </button>
            )}
          </div>

          {searchQuery.trim() && (
            <div className="mt-2 max-h-60 overflow-y-auto space-y-1">
              {searchFilteredJourneys.length === 0 ? (
                <div className="p-2 text-xs text-[var(--text-secondary,rgba(255,255,255,0.75))] text-center font-mono">No matching journeys</div>
              ) : (
                searchFilteredJourneys.map(j => (
                  <div 
                    key={j.id}
                    onClick={() => {
                      setMobileSearchOpen(false);
                      setSearchQuery('');
                      navigate('/journeys');
                    }}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--text-primary,#FFFFFF)] truncate">{j.title}</p>
                      <p className="text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] truncate font-mono">{j.start_url || j.url}</p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        resumeJourney(j.id);
                        setMobileSearchOpen(false);
                      }}
                      className="px-2 py-1 bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] rounded text-[10px] font-bold font-label-mono shrink-0"
                    >
                      RESUME
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. SideNavBar (Desktop Only) */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 z-40 bg-[rgb(var(--bg-surface-rgb)/0.9)] backdrop-blur-xl border-r border-[var(--border-color,rgba(255,255,255,0.08))] text-[var(--text-primary,#FFFFFF)] flex-col p-6 pt-20 shadow-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <img src={logoImg} className="w-8 h-8 object-contain rounded" alt="ResumeFlow Logo" />
            <div>
              <p className="font-headline-lg text-[14px] font-bold text-[var(--primary,#25D162)]">ResumeFlow</p>
              <p className="text-[9px] text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase tracking-widest font-label-mono">Intent Recovery Shell</p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowNewJourneyModal(true)}
            className="w-full bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] py-2.5 rounded-lg font-body-sm font-semibold flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(37,209,98,0.3)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Journey
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 group cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                  isActive 
                    ? 'bg-[rgb(var(--primary-rgb)/0.1)] text-[var(--primary,#25D162)] border-r-2 border-[var(--primary,#25D162)] drop-shadow-[0_0_12px_rgba(37,209,98,0.3)]' 
                    : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[var(--primary,#25D162)]'
                }`}
              >
                <span className={`material-symbols-outlined ${isActive ? 'fill-current' : ''}`}>
                  {item.icon}
                </span>
                <span className="font-body-md text-sm">{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-[var(--border-color,rgba(255,255,255,0.08))] space-y-1">
          <div className="px-3 py-2 text-[10px] text-[var(--text-secondary,rgba(255,255,255,0.75))] font-label-mono uppercase tracking-widest">Support Node</div>
          <button 
            type="button"
            onClick={() => navigate('/settings')}
            className="flex items-center gap-3 px-3 py-2 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)] transition-all text-xs w-full text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg"
          >
            <span className="material-symbols-outlined text-[16px]">help_outline</span>
            <span>Settings & Help</span>
          </button>
        </div>
      </aside>

      {/* 3. Main Content Wrapper */}
      <main className="md:pl-64 pt-20 pb-24 md:pb-12 px-4 sm:px-8 lg:px-12 min-h-screen max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* 4. BottomNavBar (Mobile Only) with Centered "+" FAB Button */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 rounded-t-xl bg-[rgb(var(--bg-surface-rgb)/0.95)] backdrop-blur-lg border-t border-[var(--border-color,rgba(255,255,255,0.08))] shadow-[0_-10px_30px_rgba(0,0,0,0.5)] flex justify-around items-center h-16 pb-safe px-2">
        {/* First 2 nav items */}
        {navItems.slice(0, 2).map(item => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex-1 flex flex-col items-center justify-center ${
                isActive ? 'text-[var(--primary,#25D162)] drop-shadow-[0_0_5px_rgba(37,209,98,0.6)]' : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)]'
              } active:scale-90 transition-transform duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none py-1`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span className="font-label-mono text-[9px] mt-0.5">{item.name}</span>
            </button>
          );
        })}

        {/* Centered Quick-Capture FAB (+) Button */}
        <div className="flex-1 flex justify-center -mt-6">
          <button
            type="button"
            aria-label="Create new journey"
            title="New Journey"
            onClick={() => setShowNewJourneyModal(true)}
            className="w-12 h-12 rounded-full bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] flex items-center justify-center shadow-lg shadow-[#25D162]/40 hover:scale-110 active:scale-95 transition-all border-2 border-[var(--bg-primary,#1D1D1D)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
          >
            <span className="material-symbols-outlined text-2xl font-bold">add</span>
          </button>
        </div>

        {/* Last 2 nav items */}
        {navItems.slice(2).map(item => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex-1 flex flex-col items-center justify-center ${
                isActive ? 'text-[var(--primary,#25D162)] drop-shadow-[0_0_5px_rgba(37,209,98,0.6)]' : 'text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--primary,#25D162)]'
              } active:scale-90 transition-transform duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none py-1`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span className="font-label-mono text-[9px] mt-0.5">{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* 5. New Journey Modal (Accessible WAI-ARIA Dialog) */}
      {showNewJourneyModal && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowNewJourneyModal(false);
            }
          }}
        >
          <div 
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-journey-modal-title"
            className="w-full max-w-md p-6 rounded-2xl bg-[var(--bg-surface,#2B2B2B)] border border-[var(--border-color,rgba(255,255,255,0.08))] shadow-2xl relative text-[var(--text-primary,#FFFFFF)]"
          >
            <button 
              type="button"
              aria-label="Close modal"
              className="absolute top-4 right-4 text-[var(--text-secondary,rgba(255,255,255,0.75))] hover:text-[var(--text-primary,#FFFFFF)] cursor-pointer p-1 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              onClick={() => setShowNewJourneyModal(false)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <h3 id="new-journey-modal-title" className="font-headline-lg text-lg text-[var(--primary,#25D162)] font-bold mb-4">
              Start Digital Journey
            </h3>
            
            <form onSubmit={handleCreateJourney} className="space-y-4">
              <div>
                <label className="block text-xs font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1">Journey Title</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Next.js Routing Documentation"
                  className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1">Landing URL</label>
                <input 
                  type="url" 
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1">Category</label>
                <select 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="Learning">Learning</option>
                  <option value="Coding">Coding</option>
                  <option value="Documentation">Documentation</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Research">Research</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-journey-priority" className="block text-xs font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1">Priority</label>
                  <select
                    id="new-journey-priority"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="new-journey-recurrence" className="block text-xs font-label-mono text-[var(--text-secondary,rgba(255,255,255,0.75))] uppercase mb-1">Recurrence</label>
                  <select
                    id="new-journey-recurrence"
                    value={newRecurrence}
                    onChange={(e) => setNewRecurrence(e.target.value)}
                    className="w-full bg-[var(--bg-primary,#1D1D1D)] border border-[var(--border-color,rgba(255,255,255,0.08))] rounded-lg px-3 py-2 text-sm text-[var(--text-primary,#FFFFFF)] focus:border-[var(--primary,#25D162)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="none">None</option>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                    <option value="weekly">Weekly</option>
                    <option value="custom_hours">Every 4 Hours</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-[var(--primary,#25D162)] text-[var(--on-primary,#1D1D1D)] py-3 rounded-xl font-bold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[#25D162]/20 mt-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Initiate Journey
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
