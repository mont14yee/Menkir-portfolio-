import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Layers, Activity } from './ExtractedIcons';
import { usePortfolioData } from './PortfolioDataProvider';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PMT_SCREENSHOTS } from './PMTMockups';
import type { Design, PortfolioData } from '../types';

export const PMTAppDetails: React.FC = () => {
  const navigate = useNavigate();
  const portfolioData = usePortfolioData() as PortfolioData | null;
  const pmtData: Design | undefined = portfolioData?.designs?.find(
    (d) => d.id === 'pmt' || d.name.toLowerCase().includes('pmt')
  );

  const {
    canNativePrompt,
    isInstalled,
    installStatus,
    platform,
    inIframe,
    triggerInstall,
  } = usePwaInstall();

  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const workspacePreviewRef = useRef<HTMLElement>(null);
  const installGuideRef = useRef<HTMLDivElement>(null);

  const appName = pmtData?.name || 'PMT — Project Manager Autopilot';
  const appCategory = pmtData?.style || 'Business · Engineering · Project Management';
  const headline = pmtData?.headline || "Take Control of Every Project. Even When You're Away.";
  const supportingMessage =
    pmtData?.supportingMessage ||
    'One intelligent workspace for your entire infrastructure portfolio. Monitor construction progress, manage engineering activities, control project costs, coordinate teams, and receive important project alerts wherever you are.';
  const description =
    pmtData?.description ||
    'PMT is an expert-grade engineering infrastructure portfolio management platform designed to help project owners, engineers, construction managers, consultants, and infrastructure teams plan, coordinate, monitor, and control complex projects from one intelligent workspace.';
  const developer = pmtData?.developer || 'Menkir Wolde';
  const version = pmtData?.version || '2.4.0';
  const updatedAt = pmtData?.updatedAt || 'Nov 2026';
  const rating = pmtData?.rating || '4.9';
  const reviews = pmtData?.reviews || '(2.8k)';

  const infrastructureDevelopments = [
    {
      title: 'Complex Highrise Buildings',
      detail: 'Core slipform tracking, structural steel erection, unitized facade sequencing, and MEP handoffs.',
      image: '/images/pmt_highrise.jpg',
      alt: 'Architectural twilight view of a modern highrise tower under construction',
    },
    {
      title: 'Floating Solar Power Plants',
      detail: 'HDPE pontoon deployment, reservoir mooring anchors, inverter cabling, and wind-window telemetry.',
      image: '/images/pmt_solar.jpg',
      alt: 'Aerial view of a floating solar photovoltaic array on a hydroelectric reservoir',
    },
    {
      title: 'Piezoelectric Energy-Harvesting Projects',
      detail: 'Kinetic tile array installation, conditioning electronics milestones, and grid-tie commissioning.',
      image: null,
      alt: 'Piezoelectric infrastructure monitoring',
    },
    {
      title: 'Civil Engineering & Infrastructure Developments',
      detail: 'Bridges, interchanges, hydro works, site diaries, and multi-contractor accountability.',
      image: null,
      alt: 'Civil engineering infrastructure portfolio control',
    },
  ];

  const autopilotCapabilities = [
    {
      label: 'Overdue Activities',
      desc: 'Flags slipped milestones and overdue inspections automatically with owner escalation.',
    },
    {
      label: 'Upcoming Deadlines',
      desc: 'Proactive lookahead windows for BIM submittals, concrete pours, and tender approvals.',
    },
    {
      label: 'Schedule Risks',
      desc: 'Detects critical-path compression, float erosion, and weather-window conflicts early.',
    },
    {
      label: 'Missing Site Reports',
      desc: 'Verifies daily site diary submissions and triggers reminders when field logs are absent.',
    },
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleInstallClick = async () => {
    const result = await triggerInstall();
    if (result === 'manual-guide' || result === 'dismissed') {
      setTimeout(() => {
        installGuideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } else if (result === 'installed') {
      workspacePreviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeShot = PMT_SCREENSHOTS[activeShotIdx] || PMT_SCREENSHOTS[0];

  const installButtonText = isInstalled
    ? 'Installed · Inspect Workspace'
    : installStatus === 'prompting'
    ? 'Opening Browser Installer...'
    : canNativePrompt
    ? 'Install Web App (PWA)'
    : 'Install PMT';

  return (
    <div className="min-h-screen bg-[#060911] text-slate-200 font-sans pt-20 pb-20 selection:bg-blue-500/30">
      {/* Top Marketplace Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#060911]/90 backdrop-blur-md sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3.5 py-2 rounded-lg transition-colors cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
            <span>Back to Digital Product Marketplace</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-blue-400">v{version}</span>
            <span aria-hidden="true">·</span>
            <span>{appCategory}</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* 1. App Header & Primary Install Action */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pb-10 border-b border-white/10">
          {/* Left Identity & Advertising Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#090E1A] border border-blue-500/40 p-1 flex-shrink-0 shadow-2xl overflow-hidden">
                <img
                  src="/images/pmt_icon.jpg"
                  alt="PMT — Project Manager Autopilot application icon"
                  className="w-full h-full rounded-xl object-cover"
                />
              </div>

              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">
                  {appCategory}
                </p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight mt-1">
                  {appName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-2 font-mono">
                  <span className="text-slate-200 font-semibold">{developer}</span>
                  <span aria-hidden="true">·</span>
                  <span>Version {version}</span>
                  <span aria-hidden="true">·</span>
                  <span>Updated {updatedAt}</span>
                </div>
              </div>
            </div>

            {/* Advertising Headline & Supporting Message */}
            <div className="bg-[#0B111E] border border-blue-500/20 rounded-2xl p-5 sm:p-6 space-y-3">
              <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight text-balance">
                {headline}
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                &ldquo;{supportingMessage}&rdquo;
              </p>
            </div>

            {/* Primary Install & Secondary Scroll Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleInstallClick}
                className="min-h-[48px] px-7 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-lg shadow-blue-950/50 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3" />
                </svg>
                <span>{installButtonText}</span>
              </button>

              <button
                type="button"
                onClick={() => workspacePreviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="min-h-[48px] px-6 py-3 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/10 hover:border-white/20 font-medium text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Inspect Live Screens</span>
              </button>
            </div>

            {/* Genuine Platform-Aware Installation Panel (only shown when native prompt isn't directly available or user dismissed) */}
            {(installStatus === 'manual-guide' || installStatus === 'dismissed' || installStatus === 'installed') && (
              <div
                ref={installGuideRef}
                className="bg-[#0B111E] border border-blue-500/30 rounded-2xl p-4 sm:p-5 text-xs sm:text-sm space-y-3"
                role="region"
                aria-label="Web App and PWA Installation Status"
              >
                {installStatus === 'installed' ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-white">PMT Web App is Installed</p>
                      <p className="text-slate-400 text-xs mt-1">
                        Running in standalone app mode on your device. Launch directly from your desktop dock or mobile home screen.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-white">
                            {installStatus === 'dismissed'
                              ? 'Installation Cancelled — Install Anytime via Browser'
                              : 'Install PMT as a Progressive Web App (PWA)'}
                          </p>
                          <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                            {inIframe
                              ? 'Your browser suppresses automatic PWA install dialogs inside embedded preview frames. Open in a standalone tab to trigger the native browser installer.'
                              : platform === 'ios'
                              ? 'On iOS Safari: Tap the Share icon at the bottom of your screen, then choose "Add to Home Screen" to install PMT.'
                              : platform === 'android'
                              ? 'On Android Chrome / Edge: Open the browser menu (⋮) and select "Install app" or "Add to Home screen" for the native standalone web experience.'
                              : 'On Desktop Chrome or Edge: Click the Install icon in the right edge of your address bar, or open the browser menu and select "Install MenkiR / PMT".'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
                      <span className="text-slate-400 font-mono">
                        Distribution: Web App / PWA · Standalone Android APK &amp; Google Play listing not yet published
                      </span>
                      {inIframe && typeof window !== 'undefined' && (
                        <a
                          href={window.location.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4"
                        >
                          Open Standalone Tab to Install
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Fact Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-[#0B111E] border border-white/10 rounded-xl px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Rating</div>
                <div className="text-sm font-bold text-white font-mono mt-0.5">
                  {rating} <span className="text-xs font-normal text-slate-400">{reviews}</span>
                </div>
              </div>
              <div className="bg-[#0B111E] border border-white/10 rounded-xl px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Version</div>
                <div className="text-sm font-bold text-white font-mono tabular-nums mt-0.5">v{version}</div>
              </div>
              <div className="bg-[#0B111E] border border-white/10 rounded-xl px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Platform</div>
                <div className="text-sm font-bold text-blue-400 font-mono mt-0.5">Web · PWA</div>
              </div>
              <div className="bg-[#0B111E] border border-white/10 rounded-xl px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Autopilot</div>
                <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">24/7 Active</div>
              </div>
            </div>
          </div>

          {/* Right Promotional Engineering Artwork */}
          <div className="lg:col-span-5">
            <div className="bg-[#0B111E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/pmt_poster.jpg"
                  alt="PMT engineering infrastructure portfolio preview combining highrise architecture and floating solar array"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B111E] via-transparent to-transparent" />
              </div>
              <div className="p-4 sm:p-5 border-t border-white/5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-blue-400 uppercase tracking-wider">Core Promise</div>
                  <p className="text-sm font-medium text-white mt-0.5">
                    Your projects stay under control, even when you&apos;re away.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive 5-Screenshot Showcase */}
        <section ref={workspacePreviewRef} className="py-12 border-b border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-blue-400">Application Screenshots</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
                Inside the PMT Engineering Workspace
              </h2>
            </div>

            {/* Segmented Screen Selector */}
            <div className="flex flex-wrap gap-1.5 bg-[#0B111E] p-1.5 rounded-xl border border-white/10">
              {PMT_SCREENSHOTS.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShotIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeShotIdx === idx
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {shot.title}
                </button>
              ))}
            </div>
          </div>

          {/* Active Large Screenshot Viewport + Filmstrip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-[#0B111E] border border-white/10 rounded-2xl p-3 sm:p-4 shadow-2xl">
              {/* Mock Browser / App Chrome */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">{activeShot.title}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-xs text-slate-400 font-mono">{activeShot.subtitle}</span>
                </div>
                <span className="text-[11px] font-mono text-blue-400">
                  Screen {activeShotIdx + 1} / {PMT_SCREENSHOTS.length}
                </span>
              </div>

              <div className="rounded-xl overflow-hidden border border-white/10 h-[400px] sm:h-[440px]">
                {activeShot.render(false)}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 mt-3 px-1">
                {activeShot.caption}
              </p>
            </div>

            {/* Thumbnail Selector Column */}
            <div className="lg:col-span-4 space-y-2.5">
              {PMT_SCREENSHOTS.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShotIdx(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    activeShotIdx === idx
                      ? 'bg-blue-500/10 border-blue-500/50 text-white'
                      : 'bg-[#0B111E] border-white/10 text-slate-300 hover:border-white/20 hover:bg-[#0E1626]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      0{idx + 1}. {shot.title}
                    </span>
                    <span className="text-[11px] font-mono text-blue-400">
                      {activeShotIdx === idx ? 'Viewing' : 'Select'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{shot.caption}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Purpose, Infrastructure Verticals & Autopilot Monitoring */}
        <section className="py-12 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-blue-400">Platform Overview</p>
              <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
                Built for Complex Infrastructure Teams
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              {description}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              PMT brings project portfolios, construction schedules, tasks, milestones, engineering documents, site diaries, cost control, risks, team accountability, and intelligent project monitoring into one unified command system.
            </p>

            {/* Infrastructure Verticals Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {infrastructureDevelopments.map((item) => (
                <div
                  key={item.title}
                  className="bg-[#0B111E] border border-white/10 rounded-xl overflow-hidden flex flex-col"
                >
                  {item.image && (
                    <div className="h-28 w-full overflow-hidden relative">
                      <img src={item.image} alt={item.alt} className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B111E] via-transparent to-transparent" />
                    </div>
                  )}
                  <div className="p-3.5 flex-1">
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-blue-400">Autonomous Intelligence</p>
              <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
                Project Manager Autopilot
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              Its Project Manager Autopilot continuously monitors configured project conditions and notifies owners, engineers, and consultants before small field slips escalate into costly delays.
            </p>

            <div className="space-y-3">
              {autopilotCapabilities.map((cap) => (
                <div
                  key={cap.label}
                  className="bg-[#0B111E] border border-white/10 rounded-xl p-4 flex items-start gap-3.5"
                >
                  <Activity className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">{cap.label}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. App Information, Supported Platforms & Developer Specs */}
        <section className="pt-12">
          <div className="mb-6">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-400">Specifications</p>
            <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
              App Information &amp; Supported Platforms
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#0B111E] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Layers className="w-4 h-4 text-blue-400" />
                <span>Supported Platforms</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {(pmtData?.platforms || [
                  'Web App (Desktop & Mobile)',
                  'Progressive Web App (PWA)',
                  'Android (Chrome / Edge PWA)',
                  'iOS (Safari Home Screen)',
                ]).map((plat) => (
                  <li key={plat} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                    <span>{plat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#0B111E] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Release &amp; Developer</span>
              </div>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-white/5 pb-1.5">
                  <dt className="text-slate-400">Developer</dt>
                  <dd className="text-white font-medium">{developer}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/5 pb-1.5">
                  <dt className="text-slate-400">Category</dt>
                  <dd className="text-white font-medium text-right">{appCategory}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/5 pb-1.5">
                  <dt className="text-slate-400">Version</dt>
                  <dd className="text-white font-mono tabular-nums">v{version}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Release Date</dt>
                  <dd className="text-white font-mono">{updatedAt}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-[#0B111E] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-sm font-semibold text-white">Installation Method</div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  PMT installs directly as a modern Web App / PWA across desktop, Android, and iOS browsers. No standalone APK or Google Play listing is published separately.
                </p>
              </div>
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full min-h-[44px] bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {installButtonText}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
