import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';

export default function LandingPage() {
  const navigate = useNavigate();
  const [emailInput, setEmailInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.title = "ResumeFlow | Intent Recovery System";
  }, []);

  const handleLaunch = () => {
    navigate('/dashboard');
  };

  return (
    <div className="bg-[#141414] text-[#FFFFFF] min-h-screen relative font-body-md antialiased">
      {/* Decorative Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#2BEE34]/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#2BEE34]/5 rounded-full blur-[120px] pointer-events-none" style={{ animationDelay: '2s' }}></div>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-[#141414]/90 backdrop-blur-2xl border-b border-white/10 shadow-2xl">
        <div className="flex justify-between items-center h-16 px-4 sm:px-6 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-8">
            <span 
              className="font-headline-lg text-headline-lg font-bold text-[#25D162] drop-shadow-[0_0_8px_rgba(37,209,98,0.4)] flex items-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded" 
              onClick={() => navigate('/')}
            >
              <img src={logoImg} className="w-6 h-6 object-contain" alt="ResumeFlow Logo" />
              ResumeFlow
            </span>
            <nav className="hidden md:flex items-center gap-6">
              <a className="font-label-mono text-xs text-[#25D162] border-b-2 border-[#25D162] hover:text-[#25D162] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#">Home</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#25D162] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#features">Features</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#25D162] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#flow">Flow</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#25D162] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#pricing">Pricing</a>
              <a className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] hover:text-[#25D162] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none" href="#faq">FAQ</a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => navigate('/auth')} 
              className="hidden md:flex px-4 py-2 font-label-mono text-xs text-[#2BEE34] hover:bg-[#2BEE34]/10 rounded transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Sign In
            </button>
            <button 
              type="button"
              onClick={handleLaunch} 
              className="px-5 sm:px-6 py-2 electric-flow font-label-mono text-xs text-[#1D1D1D] rounded font-bold scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Get Started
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
          <div className="md:hidden bg-[#1D1D1D]/95 backdrop-blur-2xl border-b border-white/10 px-6 py-5 shadow-2xl flex flex-col space-y-3 animate-slide-down">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#25D162] transition-colors py-2 border-b border-white/5"
            >
              Features
            </a>
            <a 
              href="#flow" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#25D162] transition-colors py-2 border-b border-white/5"
            >
              How it Works
            </a>
            <a 
              href="#pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#25D162] transition-colors py-2 border-b border-white/5"
            >
              Pricing
            </a>
            <a 
              href="#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-mono text-sm text-[#FFFFFF] hover:text-[#25D162] transition-colors py-2 border-b border-white/5"
            >
              FAQ
            </a>
            <div className="pt-3 flex flex-col gap-2.5">
              <button 
                type="button"
                onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }}
                className="w-full py-2.5 font-label-mono text-xs text-[#2BEE34] border border-[#2BEE34]/30 hover:bg-[#2BEE34]/10 rounded-lg transition-all"
              >
                Sign In
              </button>
              <button 
                type="button"
                onClick={() => { setMobileMenuOpen(false); handleLaunch(); }}
                className="w-full py-3 electric-flow font-label-mono text-xs text-[#1D1D1D] rounded-lg font-bold shadow-lg"
              >
                Open App
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="pt-16 max-w-7xl mx-auto w-full">
        {/* Hero Section */}
        <section className="relative min-h-[85vh] flex flex-col items-center justify-center overflow-hidden px-6 text-center">
          <div className="relative z-10 max-w-4xl space-y-6">
            <h1 className="font-display-lg text-4xl md:text-6xl mb-stack-sm tracking-tighter leading-tight font-black">
              <span className="block text-white">Flow State,</span>
              <span className="text-[#25D162] glow-text">Found.</span>
            </h1>
            <p className="font-body-md text-sm md:text-base text-[rgba(255,255,255,0.75)] max-w-2xl mx-auto leading-relaxed">
              The hyper-performance Intent Recovery System. Reconnect with interrupted digital journeys, track developer context, and sustain peak productivity.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <button 
                type="button"
                onClick={handleLaunch} 
                className="px-8 py-4 electric-flow text-[#1D1D1D] rounded font-bold flex items-center gap-2 group transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Launch Dashboard
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>
              <a 
                href="#features" 
                className="px-8 py-4 glass-panel text-[#FFFFFF] rounded font-bold border border-white/10 hover:border-[#25D162]/50 transition-all text-sm no-underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Interactive Screen Preview */}
          <div className="relative z-10 mt-16 w-full max-w-5xl px-4">
            <div className="glass-panel rounded-xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/10">
              <div className="h-8 bg-[#141414] flex items-center px-4 gap-2 border-b border-white/10">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-white/20"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2BEE34]/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2BEE34]/80"></div>
                </div>
                <div className="mx-auto w-1/3 h-4 bg-[#141414] border border-white/10 rounded-full flex items-center px-3">
                  <div className="w-full h-1 bg-white/10 rounded-full"></div>
                </div>
              </div>
              <div className="relative aspect-video bg-[#141414] p-4 md:p-6 overflow-hidden flex flex-col justify-between select-none border-t border-white/10">
                {/* Mockup Top Sub-header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#2BEE34] animate-pulse"></span>
                    <span className="font-label-mono text-[10px] text-[#2BEE34] uppercase tracking-wider font-semibold">Nexus Live Uplink Active</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2">
                    <span className="font-label-mono text-[9px] text-white/60 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                      3 Active Intent Mappings
                    </span>
                    <span className="font-label-mono text-[9px] text-[#2BEE34] bg-[#2BEE34]/15 px-2 py-0.5 rounded border border-[#2BEE34]/30">
                      Optimal
                    </span>
                  </div>
                </div>

                {/* Mockup Content Grid */}
                <div className="grid grid-cols-12 gap-3 md:gap-4 my-auto">
                  {/* Focus Timeline Bar Chart (5 cols) */}
                  <div className="col-span-12 sm:col-span-5 bg-[#141414] border border-white/10 rounded-xl p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-label-mono text-[9px] text-white/70 uppercase tracking-wider">Temporal Load</span>
                      <span className="font-label-mono text-[9px] text-[#2BEE34] font-semibold">7D • 92%</span>
                    </div>
                    <div className="h-20 flex items-end gap-1.5 pt-2">
                      {[40, 65, 30, 85, 95, 70, 88].map((val, i) => (
                        <div key={i} className="flex-1 bg-white/10 rounded-t relative overflow-hidden h-full flex items-end">
                          <div className="w-full bg-[#2BEE34]" style={{ height: `${val}%` }}></div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center pt-2 mt-2 border-t border-white/10">
                      <span className="font-label-mono text-[8px] text-white/60">Recovery: 94%</span>
                      <span className="font-label-mono text-[8px] text-[#2BEE34] font-semibold">Latency: 14ms</span>
                    </div>
                  </div>

                  {/* Interrupted Journey Cards (7 cols) */}
                  <div className="col-span-12 sm:col-span-7 flex flex-col gap-2.5">
                    {/* Card 1 */}
                    <div className="bg-[#141414] border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-[#2BEE34]/40 transition-colors">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-label-mono text-[8px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/10">
                            arxiv.org
                          </span>
                          <span className="font-label-mono text-[8px] text-[#2BEE34]">Learning</span>
                        </div>
                        <h4 className="font-headline text-xs font-semibold text-white truncate">Attention Mechanisms in Neural Networks</h4>
                        <div className="w-full bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
                          <div className="bg-[#2BEE34] h-full w-[76%]"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" className="px-2.5 py-1.5 rounded-lg bg-[#2BEE34] text-[#141414] font-label-mono text-[10px] font-bold flex items-center gap-1 hover:brightness-110">
                          <span className="material-symbols-outlined text-xs">play_arrow</span>
                          RESUME
                        </button>
                      </div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-[#141414] border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-[#2BEE34]/40 transition-colors">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-label-mono text-[8px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/10">
                            tailwindcss.com
                          </span>
                          <span className="font-label-mono text-[8px] text-[#2BEE34]">Documentation</span>
                        </div>
                        <h4 className="font-headline text-xs font-semibold text-white truncate">Custom Variant & Color Architecture</h4>
                        <div className="w-full bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
                          <div className="bg-[#2BEE34] h-full w-[92%]"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" className="px-2.5 py-1.5 rounded-lg bg-[#2BEE34] text-[#141414] font-label-mono text-[10px] font-bold flex items-center gap-1 hover:brightness-110">
                          <span className="material-symbols-outlined text-xs">play_arrow</span>
                          RESUME
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating telemetry indicators */}
                <div className="absolute top-1/4 -right-2 md:-right-6 w-52 p-3.5 glass-panel rounded-lg hidden md:block transform rotate-2 hover:rotate-0 transition-transform cursor-pointer border border-white/10">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="material-symbols-outlined text-[#2BEE34] text-base">insights</span>
                    <span className="font-label-mono text-[10px] text-white font-semibold">Momentum Index</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-[85%] bg-[#2BEE34]"></div>
                  </div>
                  <p className="text-[9px] mt-1.5 text-white/75 font-label-mono">85% Optimization Achieved</p>
                </div>

                <div className="absolute bottom-6 -left-2 md:-left-6 w-44 p-3.5 glass-panel rounded-lg hidden md:block transform -rotate-2 hover:rotate-0 transition-transform cursor-pointer border border-white/10">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="material-symbols-outlined text-[#2BEE34] text-base">rocket_launch</span>
                    <span className="font-label-mono text-[10px] text-white font-semibold">Sync uplink</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-7 h-7 rounded bg-[#141414] flex items-center justify-center border border-white/15 text-white/80">
                      <span className="material-symbols-outlined text-xs">phone_iphone</span>
                    </div>
                    <div className="w-7 h-7 rounded bg-[#141414] flex items-center justify-center border border-white/15 text-white/80">
                      <span className="material-symbols-outlined text-xs">laptop_mac</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-20 px-6 max-w-7xl mx-auto w-full" id="features">
          <div className="mb-12">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-bold">Architected for Focus</h2>
            <p className="text-[rgba(255,255,255,0.75)] max-w-xl text-sm">Every detail is optimized to minimize digital distraction and restore interrupted workflows.</p>
          </div>
          
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-8 h-80 glass-panel rounded-xl p-8 relative overflow-hidden group">
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                  <span className="material-symbols-outlined text-[#25D162] text-4xl mb-4">grid_view</span>
                  <h3 className="font-headline-lg text-xl font-bold mb-2">Unified Dashboard</h3>
                  <p className="text-[rgba(255,255,255,0.75)] max-w-md text-sm leading-relaxed">
                    Track all active tabs, learning timelines, and comparative researches in one centralized glassmorphic control center.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-span-12 md:col-span-4 h-80 glass-panel rounded-xl p-8 flex flex-col justify-end">
              <span className="material-symbols-outlined text-[#25D162] text-4xl mb-4">lock</span>
              <h3 className="font-headline-lg text-lg font-bold mb-2">Vault Security</h3>
              <p className="text-[rgba(255,255,255,0.75)] text-xs leading-relaxed">
                Your browsing history remains localized. Encrypted storage backups ensure strict user privacy.
              </p>
            </div>

            <div className="col-span-12 md:col-span-4 h-80 glass-panel rounded-xl p-8 flex flex-col justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-[#25D162]/10 flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-[#25D162] text-3xl">hub</span>
              </div>
              <h3 className="font-headline-lg text-lg font-bold mb-2">Neural Timelines</h3>
              <p className="text-[rgba(255,255,255,0.75)] text-xs leading-relaxed">
                Chronological sessions map context progression, letting you resume tasks with minimal cognitive load.
              </p>
            </div>

            <div className="col-span-12 md:col-span-8 h-80 glass-panel rounded-xl p-8 relative overflow-hidden flex flex-col justify-between" id="flow">
              <div>
                <span className="material-symbols-outlined text-[#25D162] text-4xl mb-4">sync</span>
                <h3 className="font-headline-lg text-xl font-bold mb-2">MV3 Browser Extension</h3>
                <p className="text-[rgba(255,255,255,0.75)] max-w-md text-sm leading-relaxed">
                  Real-time activity telemetry detects interruptions automatically, triggering subtle sound alerts and native notification reminders.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-label-mono text-[#25D162] border border-white/10">Chrome MV3</span>
                <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-label-mono text-[#25D162] border border-white/10">Web Audio API</span>
                <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-label-mono text-[#25D162] border border-white/10">Supabase REST</span>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 px-6 max-w-7xl mx-auto w-full" id="pricing">
          <div className="text-center mb-16">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-bold">Predictable Plans</h2>
            <p className="text-[rgba(255,255,255,0.75)] max-w-xl mx-auto text-sm">Flexible tiers designed for solo creators, architects, and high-velocity engineering teams.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel rounded-xl p-8 border-white/5">
              <span className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] uppercase mb-2 block">Solo</span>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="font-display-lg text-4xl font-bold text-white">$0</span>
                <span className="text-[rgba(255,255,255,0.75)] text-xs">/mo</span>
              </div>
              <ul className="space-y-4 mb-8 text-xs text-[rgba(255,255,255,0.75)]">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Local Dashboard Tracking
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Extension Integration
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> 3 Saved Journeys limit
                </li>
              </ul>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-3 rounded border border-white/10 hover:bg-white/5 transition-all font-label-mono text-xs text-white cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Launch Free
              </button>
            </div>

            <div className="glass-panel rounded-xl p-8 border-[#25D162]/30 relative overflow-hidden shadow-[0_0_50px_rgba(37,209,98,0.15)]">
              <div className="absolute top-0 right-0 px-4 py-1 electric-flow text-[9px] font-label-mono font-bold uppercase text-[#1D1D1D]">Popular</div>
              <span className="font-label-mono text-xs text-[#25D162] uppercase mb-2 block">Architect</span>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="font-display-lg text-5xl font-bold text-[#25D162] glow-text">$19</span>
                <span className="text-[rgba(255,255,255,0.75)] text-xs">/mo</span>
              </div>
              <ul className="space-y-4 mb-8 text-xs text-[#FFFFFF]">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Unlimited Journeys
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Cross-Device Push Sync
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Real-time Network Graphs
                </li>
              </ul>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-4 electric-flow text-[#1D1D1D] rounded font-bold shadow-lg transition-all font-label-mono text-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Go Pro
              </button>
            </div>

            <div className="glass-panel rounded-xl p-8 border-white/5">
              <span className="font-label-mono text-xs text-[rgba(255,255,255,0.75)] uppercase mb-2 block">Enterprise</span>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="font-display-lg text-3xl font-bold text-white">Custom</span>
              </div>
              <ul className="space-y-4 mb-8 text-xs text-[rgba(255,255,255,0.75)]">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> Dedicated Clusters
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> SSO & Security Hardening
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#25D162]">done</span> 24/7 Priority Support
                </li>
              </ul>
              <button 
                type="button"
                onClick={handleLaunch} 
                className="w-full py-3 rounded border border-white/10 hover:bg-white/5 transition-all font-label-mono text-xs text-white cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 px-6 max-w-4xl mx-auto w-full" id="faq">
          <div className="text-center mb-12">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-white mb-2 font-bold">Frequently Asked Questions</h2>
            <p className="text-[rgba(255,255,255,0.75)] text-sm">Everything you need to know about ResumeFlow telemetry and intent recovery.</p>
          </div>

          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-xl border border-white/10">
              <h3 className="text-base font-bold text-white mb-2">How does ResumeFlow track my interrupted journeys?</h3>
              <p className="text-sm text-[rgba(255,255,255,0.75)] leading-relaxed">
                The Chrome extension monitors your active tab interactions, scroll depth, and idle intervals. When a workflow is abandoned, an intelligent reminder is scheduled to help you resume right where you left off.
              </p>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-white/10">
              <h3 className="text-base font-bold text-white mb-2">Does ResumeFlow work offline?</h3>
              <p className="text-sm text-[rgba(255,255,255,0.75)] leading-relaxed">
                Yes! ResumeFlow automatically falls back to local browser storage when disconnected, ensuring zero data loss and instant responsiveness even without an internet connection.
              </p>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-white/10">
              <h3 className="text-base font-bold text-white mb-2">Is my browsing data private and secure?</h3>
              <p className="text-sm text-[rgba(255,255,255,0.75)] leading-relaxed">
                All tracking rules support subdomain exclusions and domain blacklisting. You have full control over what is tracked, and you can export or delete your data at any time.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-6">
          <div className="glass-panel rounded-3xl p-12 text-center relative overflow-hidden border border-white/10">
            <div className="relative z-10 space-y-6">
              <h2 className="font-display-lg text-3xl font-bold text-white">Ready to recover focus?</h2>
              <p className="text-[rgba(255,255,255,0.75)] max-w-xl mx-auto text-sm leading-relaxed">
                Connect your browser extension with the SaaS telemetry and resume your digital journeys without friction.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email..." 
                  className="bg-[#2B2B2B] border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#25D162] text-sm w-full focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none text-[#FFFFFF]"
                />
                <button 
                  type="button"
                  onClick={handleLaunch} 
                  className="px-6 py-3 electric-flow text-[#1D1D1D] rounded font-bold shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Request Invitation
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
            <span className="font-headline text-base font-bold text-[#2BEE34] flex items-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded" onClick={() => navigate('/')}>
              <img src={logoImg} className="w-5 h-5 object-contain" alt="ResumeFlow Logo" />
              ResumeFlow
            </span>
            <p className="text-white/70 text-xs mt-1">Intent recovery for high-momentum teams.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <span className="font-label-mono text-[10px] text-white/60">
              Developed by : <a href="https://rayulumukku.com/" target="_blank" rel="noopener noreferrer" className="text-[#2BEE34] hover:underline font-semibold transition-colors">Rayulu Mukku</a>
            </span>
            <span className="font-label-mono text-[10px] text-white/60">© 2025 RESUMEFLOW. ALL RIGHTS RESERVED.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
