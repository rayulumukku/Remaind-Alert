import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';

export default function LandingPage() {
  const navigate = useNavigate();
  const [emailInput, setEmailInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreviewId, setActivePreviewId] = useState('t-1');
  const [snoozedIds, setSnoozedIds] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  const previewThreads = [
    { id: 't-1', domain: 'arxiv.org', category: 'Learning', title: 'Attention Mechanisms in Neural Networks', progress: 76, idle: '18m ago' },
    { id: 't-2', domain: 'tailwindcss.com', category: 'Documentation', title: 'Custom Variant & Color Architecture', progress: 92, idle: '42m ago' },
    { id: 't-3', domain: 'github.com', category: 'Coding', title: 'Distributed Lock Lease Recovery PR #412', progress: 54, idle: '1h ago' }
  ];

  useEffect(() => {
    document.title = "StillPoint — Intent Recovery Workspace";
  }, []);

  const handleLaunch = () => {
    navigate('/dashboard');
  };

  return (
    <div className="bg-[#141414] text-[#FFFFFF] min-h-screen relative font-body-md antialiased overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-[#141414] border-b border-white/10">
        <div className="flex justify-between items-center h-16 px-4 sm:px-6 max-w-7xl mx-auto w-full gap-2">
          <div className="flex items-center gap-8 min-w-0">
            <span 
              className="font-headline-lg text-base font-semibold text-[#FFFFFF] flex items-center gap-2.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded shrink-0" 
              onClick={() => navigate('/')}
            >
              <img src={logoImg} className="w-7 h-7 object-contain rounded-md" alt="StillPoint Logo" />
              StillPoint
            </span>
            <nav className="hidden md:flex items-center gap-6">
              <a className="font-label-mono text-xs text-[#FFFFFF] hover:text-[#2BEE34] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#">Home</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#features">Features</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#flow">Flow</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#pricing">Pricing</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#faq">FAQ</a>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button 
              type="button"
              onClick={() => navigate('/auth')} 
              className="hidden md:flex px-3 h-9 items-center font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#FFFFFF] rounded-lg transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Sign in
            </button>
            <button 
              type="button"
              onClick={handleLaunch} 
              className="px-3 sm:px-4 h-9 electric-flow font-label-mono text-xs text-[#141414] rounded-lg font-semibold active:scale-[0.98] transition-[filter,transform] duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none whitespace-nowrap"
            >
              Get started
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[rgba(255,255,255,0.75)] hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#141414] border-b border-white/10 px-6 py-5 flex flex-col space-y-3 animate-slide-down">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#2BEE34] transition-colors py-2 border-b border-white/5"
            >
              Features
            </a>
            <a 
              href="#flow" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#2BEE34] transition-colors py-2 border-b border-white/5"
            >
              How it Works
            </a>
            <a 
              href="#pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#2BEE34] transition-colors py-2 border-b border-white/5"
            >
              Pricing
            </a>
            <a 
              href="#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#2BEE34] transition-colors py-2 border-b border-white/5"
            >
              FAQ
            </a>
            <div className="pt-3 flex flex-col gap-2.5">
              <button 
                type="button"
                onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }}
                className="w-full py-2.5 font-label-mono text-xs text-[#2BEE34] border border-[#2BEE34]/30 hover:bg-[#2BEE34]/10 rounded-lg transition-colors"
              >
                Sign in
              </button>
              <button 
                type="button"
                onClick={() => { setMobileMenuOpen(false); handleLaunch(); }}
                className="w-full py-3 electric-flow font-label-mono text-xs text-[#141414] rounded-lg font-semibold"
              >
                Open App
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="pt-16 max-w-7xl mx-auto w-full">
        {/* Hero Section: Asymmetric Studio Split + Live Interactive StillPoint Queue */}
        <section className="relative pt-10 sm:pt-20 pb-16 px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Product Thesis & Primary Actions */}
            <div className="lg:col-span-6 min-w-0 space-y-6 text-left">
              <p className="font-label-mono text-xs text-[#2BEE34]">
                Intent recovery for deep work
              </p>

              <h1 className="font-display-lg text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.06] font-semibold">
                <span className="block text-white">Hold your place.</span>
                <span className="block text-[#2BEE34]">Return in focus.</span>
              </h1>

              <p className="font-body-md text-base sm:text-lg text-[rgba(255,255,255,0.75)] max-w-xl leading-relaxed">
                StillPoint remembers why you opened a tab, how far you read, and when to bring it back — so interruptions stop erasing an hour of deep context.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button 
                  type="button"
                  onClick={handleLaunch} 
                  className="px-5 sm:px-6 min-h-[44px] electric-flow text-[#141414] rounded-lg font-semibold flex items-center gap-2 group transition-[filter,transform] duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none text-sm"
                >
                  Open Workspace
                  <span className="material-symbols-outlined text-lg group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
                </button>
                <a 
                  href="#features" 
                  className="px-5 sm:px-6 min-h-[44px] bg-[#19191B] hover:bg-[#232325] text-[#FFFFFF] rounded-lg font-medium border border-white/10 hover:border-white/20 transition-colors text-sm no-underline flex items-center focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  See how it works
                </a>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-label-mono text-white/60 tabular-nums">
                <span className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#19191B] border border-white/10 text-white/80">⌘K</kbd>
                  Instant recovery
                </span>
                <span>Offline-first storage</span>
                <span>Chrome MV3 companion</span>
              </div>
            </div>

            {/* Right Column: Interactive StillPoint Queue Moment */}
            <div className="lg:col-span-6 min-w-0 w-full">
              <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                <div className="h-10 bg-[#19191B] flex items-center justify-between px-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#2BEE34]"></span>
                    <span className="font-label-mono text-xs text-white/85 font-medium">StillPoint Queue</span>
                  </div>
                  <span className="font-label-mono text-[11px] tabular-nums text-white/60">
                    {previewThreads.length - snoozedIds.length} active · {snoozedIds.length} snoozed
                  </span>
                </div>

                <div className="p-4 sm:p-5 bg-[#141414] space-y-3">
                  {previewThreads.map((item) => {
                    const isSelected = activePreviewId === item.id;
                    const isSnoozed = snoozedIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActivePreviewId(item.id)}
                        className={`rounded-xl p-3.5 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#19191B] border-[#2BEE34]/45'
                            : 'bg-[#19191B]/60 border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-label-mono text-[11px] px-1.5 py-0.5 rounded bg-white/5 text-white/75 border border-white/10">
                                {item.domain}
                              </span>
                              <span className="font-label-mono text-[11px] text-[#2BEE34]">
                                {item.category}
                              </span>
                              <span className="font-label-mono text-[11px] text-white/50 tabular-nums ml-auto">
                                {isSnoozed ? 'Snoozed 1h' : item.idle}
                              </span>
                            </div>
                            <h4 className="font-headline text-sm font-medium text-white truncate">
                              {item.title}
                            </h4>
                            <div className="flex items-center gap-3 mt-2.5">
                              <div className="flex-1 bg-white/10 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-[#2BEE34] h-full" style={{ width: `${item.progress}%` }}></div>
                              </div>
                              <span className="font-label-mono text-[11px] tabular-nums text-white/75">
                                {item.progress}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSnoozedIds(prev =>
                                  prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id]
                                );
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#141414] border border-white/10 hover:border-white/25 text-xs font-label-mono text-white/80 transition-colors cursor-pointer"
                            >
                              {isSnoozed ? 'Unsnooze' : 'Snooze 1h'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLaunch();
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#2BEE34] text-[#141414] text-xs font-semibold flex items-center gap-1 hover:brightness-110 transition-[filter] cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-sm">play_arrow</span>
                              Resume thread
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Compact bottom instrument bar */}
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-label-mono tabular-nums text-white/60">
                    <span>Focus retention: <strong className="text-[#2BEE34]">94%</strong></span>
                    <span>Sync latency: <strong className="text-white">14ms</strong></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 px-6 max-w-7xl mx-auto w-full" id="features">
          <div className="mb-12">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-semibold">Architected for Focus</h2>
            <p className="text-[rgba(255,255,255,0.75)] max-w-xl text-sm">Every detail is optimized to minimize digital distraction and restore interrupted workflows.</p>
          </div>
          
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-8 min-h-[240px] glass-panel rounded-xl p-8 flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-[#2BEE34] text-2xl mb-4">grid_view</span>
                <h3 className="font-headline-lg text-lg font-semibold mb-2">Unified Dashboard</h3>
                <p className="text-[rgba(255,255,255,0.75)] max-w-md text-sm leading-relaxed">
                  Track active tabs, learning timelines, and technical research threads in one centralized command center.
                </p>
              </div>
            </div>

            <div className="col-span-12 md:col-span-4 min-h-[240px] glass-panel rounded-xl p-8 flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-[#2BEE34] text-2xl mb-4">lock</span>
                <h3 className="font-headline-lg text-lg font-semibold mb-2">Vault Security</h3>
                <p className="text-[rgba(255,255,255,0.75)] text-sm leading-relaxed">
                  Your browsing history stays localized by default. Encrypted JSON backups ensure privacy across devices.
                </p>
              </div>
            </div>

            <div className="col-span-12 md:col-span-4 min-h-[240px] glass-panel rounded-xl p-8 flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-[#2BEE34] text-2xl mb-4">hub</span>
                <h3 className="font-headline-lg text-lg font-semibold mb-2">Neural Timelines</h3>
                <p className="text-[rgba(255,255,255,0.75)] text-sm leading-relaxed">
                  Chronological sessions map context progression so you can resume tasks with minimal cognitive load.
                </p>
              </div>
            </div>

            <div className="col-span-12 md:col-span-8 min-h-[240px] glass-panel rounded-xl p-8 flex flex-col justify-between" id="flow">
              <div>
                <span className="material-symbols-outlined text-[#2BEE34] text-2xl mb-4">sync</span>
                <h3 className="font-headline-lg text-lg font-semibold mb-2">MV3 Browser Extension</h3>
                <p className="text-[rgba(255,255,255,0.75)] max-w-md text-sm leading-relaxed">
                  Real-time activity telemetry detects interruptions automatically, triggering subtle sound alerts and native notification reminders.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-4">
                <span className="px-2.5 py-1 bg-white/5 rounded-md text-xs font-label-mono text-white/75 border border-white/10">Chrome MV3</span>
                <span className="px-2.5 py-1 bg-white/5 rounded-md text-xs font-label-mono text-white/75 border border-white/10">Web Audio API</span>
                <span className="px-2.5 py-1 bg-white/5 rounded-md text-xs font-label-mono text-white/75 border border-white/10">Supabase REST</span>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 px-6 max-w-7xl mx-auto w-full" id="pricing">
          <div className="text-center mb-16">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-semibold">Predictable Plans</h2>
            <p className="text-[rgba(255,255,255,0.75)] max-w-xl mx-auto text-sm">Flexible tiers designed for solo creators, architects, and engineering teams.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel rounded-xl p-8 border-white/10 flex flex-col justify-between">
              <div>
                <span className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] mb-2 block">Solo</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-4xl font-semibold tabular-nums text-white">$0</span>
                  <span className="text-[rgba(255,255,255,0.75)] text-xs">/mo</span>
                </div>
                <ul className="space-y-3 mb-8 text-xs text-[rgba(255,255,255,0.75)]">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Local Dashboard Tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Extension Integration
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> 3 Saved Journeys limit
                  </li>
                </ul>
              </div>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-2.5 rounded-lg border border-white/10 hover:bg-white/5 transition-colors font-label-mono text-xs text-white cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Launch Free
              </button>
            </div>

            <div className="glass-panel rounded-xl p-8 border-[#2BEE34]/40 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-3 right-3 px-2.5 py-0.5 bg-[#2BEE34]/15 text-[#2BEE34] border border-[#2BEE34]/30 rounded text-[11px] font-label-mono font-medium">Popular</div>
              <div>
                <span className="font-label-mono text-xs text-[#2BEE34] mb-2 block">Architect</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-4xl font-semibold tabular-nums text-[#2BEE34]">$19</span>
                  <span className="text-[rgba(255,255,255,0.75)] text-xs">/mo</span>
                </div>
                <ul className="space-y-3 mb-8 text-xs text-[#FFFFFF]">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Unlimited Journeys
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Cross-Device Push Sync
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Real-time Network Graphs
                  </li>
                </ul>
              </div>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-2.5 electric-flow text-[#141414] rounded-lg font-semibold transition-[filter,transform] duration-150 font-label-mono text-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Go Pro
              </button>
            </div>

            <div className="glass-panel rounded-xl p-8 border-white/10 flex flex-col justify-between">
              <div>
                <span className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] mb-2 block">Enterprise</span>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display-lg text-3xl font-semibold text-white">Custom</span>
                </div>
                <ul className="space-y-3 mb-8 text-xs text-[rgba(255,255,255,0.75)]">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> Dedicated Clusters
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> SSO & Security Hardening
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-[#2BEE34]">done</span> 24/7 Priority Support
                  </li>
                </ul>
              </div>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-2.5 rounded-lg border border-white/10 hover:bg-white/5 transition-colors font-label-mono text-xs text-white cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 px-6 max-w-4xl mx-auto w-full" id="faq">
          <div className="text-center mb-12">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-semibold">Frequently Asked Questions</h2>
            <p className="text-[rgba(255,255,255,0.75)] text-sm">Everything you need to know about StillPoint telemetry and intent recovery.</p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: 'How does StillPoint track my interrupted journeys?',
                a: 'The Chrome companion monitors your active tab dwell time, scroll depth, and idle intervals. When a workflow pauses, an automated reminder is scheduled to help you resume right where you left off.'
              },
              {
                q: 'Does StillPoint work offline?',
                a: 'Yes. StillPoint automatically runs on local browser storage when disconnected, ensuring zero data loss and instant responsiveness even without an internet connection.'
              },
              {
                q: 'Is my browsing data private and secure?',
                a: 'All tracking rules support subdomain exclusions and domain blacklisting. You have full control over what is captured, and you can export or clear your data at any time.'
              }
            ].map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="glass-panel rounded-xl border border-white/10 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    <h3 className="text-base font-semibold text-white">{item.q}</h3>
                    <span className="material-symbols-outlined text-[#2BEE34] text-xl shrink-0">
                      {isOpen ? 'remove' : 'add'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-[rgba(255,255,255,0.75)] leading-relaxed border-t border-white/5 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-6">
          <div className="glass-panel rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden border border-white/10">
            <div className="relative z-10 space-y-6">
              <h2 className="font-display-lg text-2xl sm:text-3xl font-semibold text-white">Ready to recover focus?</h2>
              <p className="text-[rgba(255,255,255,0.75)] max-w-xl mx-auto text-sm leading-relaxed">
                Connect your browser companion with StillPoint and return to your interrupted journeys without friction.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-md mx-auto">
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email" 
                  className="bg-[#19191B] border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#2BEE34] text-sm w-full focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none text-[#FFFFFF]"
                />
                <button 
                  type="button"
                  onClick={handleLaunch} 
                  className="px-6 py-2.5 electric-flow text-[#141414] rounded-lg font-semibold shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Open workspace
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#141414] border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <span className="font-headline text-base font-semibold text-[#FFFFFF] flex items-center gap-2.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded" onClick={() => navigate('/')}>
              <img src={logoImg} className="w-6 h-6 object-contain rounded-md" alt="StillPoint Logo" />
              StillPoint
            </span>
            <p className="text-white/70 text-xs mt-1.5">Intent recovery for calm, uninterrupted deep work.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <span className="font-label-mono text-[11px] text-white/60">
              Developed by : <a href="https://rayulumukku.com/" target="_blank" rel="noopener noreferrer" className="text-[#2BEE34] hover:underline font-semibold transition-colors">Rayulu Mukku</a>
            </span>
            <span className="font-label-mono text-[11px] text-white/60">© 2025 STILLPOINT. ALL RIGHTS RESERVED.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
