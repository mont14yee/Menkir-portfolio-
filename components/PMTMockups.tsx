import React from 'react';

export interface PMTScreenshotMeta {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  render: (compact?: boolean) => React.ReactNode;
}

export const PMTScreenDashboard: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="w-full h-full bg-[#070B12] text-slate-100 flex flex-col p-3.5 sm:p-5 overflow-y-auto scrollbar-hide font-sans select-none">
    {/* Top Bar */}
    <div className="flex items-center justify-between pb-3 border-b border-white/10">
      <div className="flex items-center gap-2.5">
        <img
          src="/images/pmt_icon.jpg"
          alt="PMT Icon"
          className="w-6 h-6 rounded-md object-cover border border-blue-500/40"
        />
        <div>
          <div className="text-xs font-semibold text-white tracking-tight">PMT · Portfolio Command</div>
          <div className="text-[10px] text-slate-400 font-mono">4 Active Developments</div>
        </div>
      </div>
      <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded">
        Autopilot On
      </span>
    </div>

    {/* Executive Metrics */}
    <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-3'} gap-2.5 mt-3.5`}>
      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
        <div className="text-[10px] text-slate-400">Portfolio CAPEX</div>
        <div className="text-sm sm:text-base font-bold text-white font-mono tabular-nums mt-0.5">$482.6M</div>
        <div className="text-[10px] text-blue-400 font-mono mt-0.5">CPI 1.04</div>
      </div>
      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
        <div className="text-[10px] text-slate-400">Schedule Health</div>
        <div className="text-sm sm:text-base font-bold text-white font-mono tabular-nums mt-0.5">94.2%</div>
        <div className="text-[10px] text-emerald-400 font-mono mt-0.5">On Critical Path</div>
      </div>
      {!compact && (
        <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
          <div className="text-[10px] text-slate-400">Monitored Rules</div>
          <div className="text-sm sm:text-base font-bold text-white font-mono tabular-nums mt-0.5">18 Active</div>
          <div className="text-[10px] text-amber-400 font-mono mt-0.5">2 Attention Req.</div>
        </div>
      )}
    </div>

    {/* Featured Infrastructure Developments */}
    <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5 mt-3.5`}>
      <div className="bg-[#0D1422] border border-white/10 rounded-xl overflow-hidden flex flex-col">
        <div className="relative h-20 w-full overflow-hidden">
          <img src="/images/pmt_highrise.jpg" alt="Meridian Highrise Tower" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1422] via-black/30 to-transparent" />
          <span className="absolute bottom-1.5 left-2.5 text-[10px] font-mono text-blue-300">Highrise · L42 Core</span>
        </div>
        <div className="p-2.5 pt-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white truncate">Meridian Financial Tower</span>
            <span className="text-[10px] font-mono text-emerald-400">76%</span>
          </div>
          <div className="w-full bg-white/10 h-1 rounded-full mt-1.5 overflow-hidden">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: '76%' }} />
          </div>
        </div>
      </div>

      <div className="bg-[#0D1422] border border-white/10 rounded-xl overflow-hidden flex flex-col">
        <div className="relative h-20 w-full overflow-hidden">
          <img src="/images/pmt_solar.jpg" alt="Koysha Floating Solar Plant" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1422] via-black/30 to-transparent" />
          <span className="absolute bottom-1.5 left-2.5 text-[10px] font-mono text-blue-300">Floating Solar · 48 MW</span>
        </div>
        <div className="p-2.5 pt-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white truncate">Reservoir FPV Array II</span>
            <span className="text-[10px] font-mono text-blue-400">62%</span>
          </div>
          <div className="w-full bg-white/10 h-1 rounded-full mt-1.5 overflow-hidden">
            <div className="bg-blue-400 h-full rounded-full" style={{ width: '62%' }} />
          </div>
        </div>
      </div>
    </div>

    {/* Additional Assets List */}
    <div className="mt-3 space-y-1.5">
      <div className="bg-[#0D1422] border border-white/5 rounded-lg px-3 py-2 flex items-center justify-between text-[11px]">
        <div className="min-w-0">
          <div className="font-medium text-slate-200 truncate">Addis Piezo Transit Corridor</div>
          <div className="text-[10px] text-slate-400 font-mono">Piezoelectric Harvesting · 1,240 Units</div>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 whitespace-nowrap ml-2">On Track</span>
      </div>
      <div className="bg-[#0D1422] border border-white/5 rounded-lg px-3 py-2 flex items-center justify-between text-[11px]">
        <div className="min-w-0">
          <div className="font-medium text-slate-200 truncate">Coastal Interchange Lot B</div>
          <div className="text-[10px] text-slate-400 font-mono">Civil Infrastructure · Pier Cap Erection</div>
        </div>
        <span className="text-[10px] font-mono text-amber-400 whitespace-nowrap ml-2">Due 24h</span>
      </div>
    </div>
  </div>
);

export const PMTScreenWorkspace: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="w-full h-full bg-[#070B12] text-slate-100 flex flex-col p-3.5 sm:p-5 overflow-y-auto scrollbar-hide font-sans select-none">
    {/* Workspace Header */}
    <div className="flex items-center justify-between pb-3 border-b border-white/10">
      <div>
        <div className="text-xs font-semibold text-white">Meridian Tower — Project Workspace</div>
        <div className="text-[10px] text-slate-400 font-mono">Package STR-04 · Structural Superstructure</div>
      </div>
      <span className="text-[10px] font-mono text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
        EL +184.5m
      </span>
    </div>

    {/* Site Photo Header */}
    <div className="mt-3 relative h-24 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
      <img src="/images/pmt_highrise.jpg" alt="Highrise structural steel site" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#070B12]/90 via-[#070B12]/50 to-transparent" />
      <div className="absolute inset-0 p-3 flex flex-col justify-between">
        <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Live Field Context</span>
        <div>
          <div className="text-xs font-semibold text-white">Core Slipform L42 Concrete Pour</div>
          <div className="text-[10px] text-slate-300 font-mono">14 Engineers · 2 Tower Cranes · Weather Clear</div>
        </div>
      </div>
    </div>

    {/* Navigation Tabs */}
    <div className="flex gap-1.5 mt-3 text-[10px] font-mono overflow-x-auto scrollbar-hide">
      <span className="bg-blue-600 text-white px-2.5 py-1 rounded-md font-semibold whitespace-nowrap">Site Diaries</span>
      <span className="bg-[#0D1422] border border-white/10 text-slate-300 px-2.5 py-1 rounded-md whitespace-nowrap">Drawings (48)</span>
      <span className="bg-[#0D1422] border border-white/10 text-slate-300 px-2.5 py-1 rounded-md whitespace-nowrap">RFIs (6)</span>
      {!compact && (
        <span className="bg-[#0D1422] border border-white/10 text-slate-300 px-2.5 py-1 rounded-md whitespace-nowrap">Accountability</span>
      )}
    </div>

    {/* Workspace Items */}
    <div className="mt-3 space-y-2 flex-1">
      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-white truncate">SD-412 · Daily Concrete &amp; Curing Log</div>
          <div className="text-[10px] text-slate-400 font-mono">Signed by Resident Structural Eng. · 17:40</div>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded whitespace-nowrap">
          Verified
        </span>
      </div>

      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-white truncate">BIM-STR-089 Rev C · Outrigger Node</div>
          <div className="text-[10px] text-slate-400 font-mono">Issued for Construction · Structural Team</div>
        </div>
        <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded whitespace-nowrap">
          IFC Rev C
        </span>
      </div>

      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-white truncate">RFI-104 · Post-Tension Tendon Duct</div>
          <div className="text-[10px] text-slate-400 font-mono">Owner: Lead MEP Coordinator · Due in 14h</div>
        </div>
        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded whitespace-nowrap">
          Open
        </span>
      </div>
    </div>
  </div>
);

export const PMTScreenSchedule: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const tasks = [
    { name: 'Core Wall Slipform L40–L48', owner: 'Civil Struct.', start: 8, width: 62, progress: '92%', status: 'Critical Path', color: 'bg-blue-500' },
    { name: 'FPV Pontoon Mooring & Anchors', owner: 'Marine Team', start: 22, width: 54, progress: '78%', status: '+2d Float', color: 'bg-sky-400' },
    { name: 'Unitized Curtain Wall Glazing', owner: 'Facade Lot', start: 35, width: 48, progress: '45%', status: 'On Schedule', color: 'bg-emerald-400' },
    { name: 'Piezo Tile Array Grid Tie-In', owner: 'MEP Power', start: 52, width: 40, progress: '31%', status: 'Risk Watch', color: 'bg-amber-400' },
  ];

  return (
    <div className="w-full h-full bg-[#070B12] text-slate-100 flex flex-col p-3.5 sm:p-5 overflow-y-auto scrollbar-hide font-sans select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div>
          <div className="text-xs font-semibold text-white">Engineering Schedule · CPM Master</div>
          <div className="text-[10px] text-slate-400 font-mono">Q4 Execution Window · Weeks 42–49</div>
        </div>
        <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded">
          SPI 0.98
        </span>
      </div>

      {/* Week Scale */}
      <div className="mt-3 grid grid-cols-8 text-[9px] font-mono text-slate-500 pb-1.5 border-b border-white/5 text-center">
        <span>W42</span><span>W43</span><span>W44</span><span>W45</span><span>W46</span><span>W47</span><span>W48</span><span>W49</span>
      </div>

      {/* Gantt Bars */}
      <div className="mt-3 space-y-3 flex-1">
        {tasks.map((t, idx) => (
          <div key={idx} className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-white truncate">{t.name}</span>
              <span className="text-[10px] font-mono text-slate-300 tabular-nums whitespace-nowrap">{t.progress}</span>
            </div>
            <div className="relative h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div
                className={`absolute top-0 bottom-0 rounded-full ${t.color}`}
                style={{ left: `${t.start}%`, width: `${t.width}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-1.5 text-[9px] font-mono text-slate-400">
              <span>{t.owner}</span>
              <span className={t.status === 'Risk Watch' ? 'text-amber-400' : t.status === 'Critical Path' ? 'text-blue-400' : 'text-emerald-400'}>
                {t.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {!compact && (
        <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>Next Milestone: L48 Topping Out</span>
          <span className="text-blue-400">Nov 28 · Verified</span>
        </div>
      )}
    </div>
  );
};

export const PMTScreenCostControl: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="w-full h-full bg-[#070B12] text-slate-100 flex flex-col p-3.5 sm:p-5 overflow-y-auto scrollbar-hide font-sans select-none">
    {/* Header */}
    <div className="flex items-center justify-between pb-3 border-b border-white/10">
      <div>
        <div className="text-xs font-semibold text-white">CAPEX Cost Control &amp; EVM</div>
        <div className="text-[10px] text-slate-400 font-mono">Infrastructure Ledger · Multi-Contract</div>
      </div>
      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
        CPI 1.04
      </span>
    </div>

    {/* Cost KPIs */}
    <div className="grid grid-cols-2 gap-2.5 mt-3">
      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
        <div className="text-[10px] text-slate-400">Approved Budget</div>
        <div className="text-base font-bold text-white font-mono tabular-nums">$142.50M</div>
      </div>
      <div className="bg-[#0D1422] border border-white/10 rounded-xl p-2.5">
        <div className="text-[10px] text-slate-400">Committed + Actual</div>
        <div className="text-base font-bold text-blue-400 font-mono tabular-nums">$96.84M</div>
      </div>
    </div>

    {/* Clean S-Curve Visualization */}
    <div className="mt-3 bg-[#0D1422] border border-white/10 rounded-xl p-3">
      <div className="flex items-center justify-between text-[10px] font-mono mb-2">
        <span className="text-slate-300">Cumulative S-Curve (PV vs EV)</span>
        <span className="text-blue-400">-2.4% Variance</span>
      </div>
      <svg viewBox="0 0 260 72" className="w-full h-16 overflow-visible">
        <line x1="0" y1="64" x2="260" y2="64" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="0" y1="32" x2="260" y2="32" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" strokeWidth="1" />
        {/* Planned Value */}
        <path d="M 4 62 C 60 58, 120 42, 180 22 T 256 8" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Earned Value */}
        <path d="M 4 62 C 60 54, 120 35, 180 18 T 220 12" fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="220" cy="12" r="3.5" fill="#60a5fa" />
      </svg>
    </div>

    {/* Variation Orders */}
    <div className="mt-3 space-y-1.5 flex-1">
      <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Recent Cost Events</div>
      <div className="bg-[#0D1422] border border-white/5 rounded-lg px-3 py-2 flex items-center justify-between text-[11px]">
        <div className="min-w-0">
          <div className="font-medium text-slate-200 truncate">VO-019 · High-Grade Steel Spec</div>
          <div className="text-[10px] text-slate-400 font-mono">Approved · Contingency Draw</div>
        </div>
        <span className="font-mono text-slate-200 tabular-nums ml-2">+$410K</span>
      </div>
      {!compact && (
        <div className="bg-[#0D1422] border border-white/5 rounded-lg px-3 py-2 flex items-center justify-between text-[11px]">
          <div className="min-w-0">
            <div className="font-medium text-slate-200 truncate">VO-022 · FPV HDPE Mooring Anchors</div>
            <div className="text-[10px] text-slate-400 font-mono">Under Review · Hydro Package</div>
          </div>
          <span className="font-mono text-amber-400 tabular-nums ml-2">+$185K</span>
        </div>
      )}
    </div>
  </div>
);

export const PMTScreenAutopilot: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const alerts = [
    {
      severity: 'Overdue Activity',
      title: 'Pier 07 Rebar Inspection Sign-off',
      detail: 'Overdue by 6h · Escalated to Resident Engineer',
      badge: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
      border: 'border-rose-500/30',
    },
    {
      severity: 'Missing Report',
      title: 'Floating Solar Daily Site Diary',
      detail: '18:00 cutoff missed · Automated reminder dispatched',
      badge: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
      border: 'border-amber-500/30',
    },
    {
      severity: 'Schedule Risk',
      title: 'Reservoir Mooring Wind Window',
      detail: '42 kt gusts forecast · Crane lift reschedule suggested',
      badge: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
      border: 'border-blue-500/30',
    },
    {
      severity: 'Upcoming Deadline',
      title: 'BIM-STR-094 Outrigger Submittal',
      detail: 'Due in 24h · Owner: Structural Lead',
      badge: 'text-slate-300 bg-white/10 border-white/15',
      border: 'border-white/10',
    },
  ];

  return (
    <div className="w-full h-full bg-[#070B12] text-slate-100 flex flex-col p-3.5 sm:p-5 overflow-y-auto scrollbar-hide font-sans select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div>
          <div className="text-xs font-semibold text-white">Project Manager Autopilot</div>
          <div className="text-[10px] text-slate-400 font-mono">Continuous Monitoring · 24/7 Watch</div>
        </div>
        <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded">
          Active
        </span>
      </div>

      {/* Autopilot Banner */}
      <div className="mt-3 bg-blue-500/10 border border-blue-500/25 rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div className="text-[10px] sm:text-[11px] text-blue-100 leading-snug">
          Monitoring 142 activities, 18 cost thresholds, and 4 site diary cutoffs while you are away.
        </div>
      </div>

      {/* Alert Stream */}
      <div className="mt-3 space-y-2 flex-1">
        {(compact ? alerts.slice(0, 3) : alerts).map((a, idx) => (
          <div key={idx} className={`bg-[#0D1422] border ${a.border} rounded-xl p-2.5`}>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${a.badge}`}>
                {a.severity}
              </span>
              <span className="text-[9px] font-mono text-slate-500">Auto-Evaluated</span>
            </div>
            <div className="text-[11px] font-semibold text-white">{a.title}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">{a.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PMT_SCREENSHOTS: PMTScreenshotMeta[] = [
  {
    id: 'dashboard',
    title: 'Portfolio Dashboard',
    subtitle: 'Executive Infrastructure Overview',
    caption: 'Unified portfolio telemetry across highrise towers, floating solar power plants, piezoelectric corridors, and civil works.',
    render: (compact) => <PMTScreenDashboard compact={compact} />,
  },
  {
    id: 'workspace',
    title: 'Project Workspace',
    subtitle: 'Site Diaries, BIM Drawings & RFIs',
    caption: 'Coordinate engineering documents, daily site diaries, structural inspections, and team accountability in one hub.',
    render: (compact) => <PMTScreenWorkspace compact={compact} />,
  },
  {
    id: 'schedule',
    title: 'Engineering Schedule',
    subtitle: 'Critical Path & Milestones',
    caption: 'Track critical-path construction sequencing, float days, and phase milestones with automated slippage detection.',
    render: (compact) => <PMTScreenSchedule compact={compact} />,
  },
  {
    id: 'cost-control',
    title: 'Cost Control',
    subtitle: 'CAPEX, Earned Value & Variation Orders',
    caption: 'Monitor approved budgets, CPI/SPI performance curves, committed spend, and variation orders in real time.',
    render: (compact) => <PMTScreenCostControl compact={compact} />,
  },
  {
    id: 'autopilot',
    title: 'Autopilot Alerts',
    subtitle: '24/7 Autonomous Risk Monitoring',
    caption: 'Continuous condition monitoring notifies your team of overdue activities, upcoming deadlines, schedule risks, and missing reports.',
    render: (compact) => <PMTScreenAutopilot compact={compact} />,
  },
];
