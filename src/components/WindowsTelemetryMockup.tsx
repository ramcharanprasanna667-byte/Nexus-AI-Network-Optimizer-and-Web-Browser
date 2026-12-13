import React, { useEffect, useState } from 'react';
import { Activity, Cpu, Globe, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BenchmarkMode,
  buildSparklinePath,
  getTelemetrySnapshot,
} from '../utils/telemetry';
import { BrowserAppIcon, OptimizerAppIcon } from './ProductIcons';

type MockupTab = 'network' | 'browser';

export function WindowsTelemetryMockup() {
  const [mode, setMode] = useState<BenchmarkMode>('optimized');
  const [activeTab, setActiveTab] = useState<MockupTab>('network');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 12);
    }, 1600);
    return () => window.clearInterval(timer);
  }, []);

  const snapshot = getTelemetrySnapshot(mode, tick);
  const sparkPath = buildSparklinePath(snapshot.pingSeries, 420, 96, 12, 74);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto mt-9 sm:mt-10 max-w-5xl text-left"
    >
      {/* Subtle electric-cyan ambient aura behind window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-8 bottom-0 rounded-3xl bg-[radial-gradient(ellipse_at_top,rgba(0,229,255,0.16),transparent_65%)] blur-2xl"
      />

      {/* Simulated Dark-Mode Windows 11 Utility Frame */}
      <div
        data-testid="telemetry-mockup"
        data-mode={mode}
        className="relative overflow-hidden rounded-2xl border border-[#1e1e26] bg-[#08080b]/95 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl"
      >
        {/* Windows Title Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e1e26] bg-[#0c0c10] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#262630]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#262630]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#262630]" />
            </div>
            <span className="text-xs font-medium text-[#9ca3af]">
              Nexus Control Center · Simulated UI Preview (Windows 11 26H2)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switcher */}
            <div
              role="group"
              aria-label="Simulation profile mode"
              className="inline-flex items-center rounded-lg border border-[#1e1e26] bg-[#050507] p-0.5"
            >
              <button
                type="button"
                onClick={() => setMode('stock')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'stock'
                    ? 'bg-[#1e1e26] text-white'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                Stock Windows
              </button>
              <button
                type="button"
                onClick={() => setMode('optimized')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'optimized'
                    ? 'bg-[#00e5ff]/15 text-[#00e5ff] border border-[#00e5ff]/35'
                    : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                Optimized Suite
              </button>
            </div>
          </div>
        </div>

        {/* Utility Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left App Sidebar */}
          <div className="border-b lg:border-b-0 lg:border-r border-[#1e1e26] bg-[#0a0a0e] p-4 lg:col-span-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="px-2 text-[11px] font-medium tracking-wider uppercase text-[#6b7280]">
                Active Modules
              </p>

              <button
                type="button"
                onClick={() => setActiveTab('network')}
                className={`w-full flex items-center gap-3 rounded-xl p-3 text-left transition-all cursor-pointer border ${
                  activeTab === 'network'
                    ? 'bg-[#0c0c10] border-[#00e5ff]/40 shadow-[0_0_20px_-8px_rgba(0,229,255,0.3)]'
                    : 'bg-transparent border-transparent hover:bg-white/[0.03]'
                }`}
              >
                <OptimizerAppIcon className="w-9 h-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white truncate">
                    AI Network Optimizer
                  </div>
                  <div className="font-mono-tabular text-xs text-[#00e5ff]">
                    {mode === 'optimized' ? '58ms -> 19ms active' : 'Baseline 58ms'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('browser')}
                className={`w-full flex items-center gap-3 rounded-xl p-3 text-left transition-all cursor-pointer border ${
                  activeTab === 'browser'
                    ? 'bg-[#0c0c10] border-[#00e5ff]/40 shadow-[0_0_20px_-8px_rgba(0,229,255,0.3)]'
                    : 'bg-transparent border-transparent hover:bg-white/[0.03]'
                }`}
              >
                <BrowserAppIcon className="w-9 h-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white truncate">
                    Nexus Browser
                  </div>
                  <div className="font-mono-tabular text-xs text-[#9ca3af]">
                    RAM: <span className="text-white">{snapshot.browserRamMb} MB</span>
                  </div>
                </div>
              </button>
            </div>

            <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9ca3af]">Adapter &amp; DNS</span>
                <span className="font-mono-tabular text-[#00e5ff]">
                  {mode === 'optimized' ? 'Active · 1 Gbps' : 'Default'}
                </span>
              </div>
              <div className="text-xs font-medium text-white truncate">
                {snapshot.activeRoute}
              </div>
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'optimized' ? 'stock' : 'optimized'))}
                className="w-full mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1e1e26] bg-[#050507] px-3 py-1.5 text-xs font-medium text-[#d1d5db] hover:border-[#00e5ff]/50 hover:text-white transition-colors cursor-pointer"
              >
                {mode === 'optimized' ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Revert to Stock Baseline</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-[#00e5ff]" aria-hidden="true" />
                    <span>Run 1-Click Optimization</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Live Telemetry Readout */}
          <div className="p-5 sm:p-6 lg:col-span-8 space-y-5">
            {/* Top 3 Telemetry Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-4">
                <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                  <span>Server Ping</span>
                  <Activity className="w-3.5 h-3.5 text-[#00e5ff]" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono-tabular text-2xl font-bold text-white">
                    {snapshot.pingMs}ms
                  </span>
                  {mode === 'optimized' && (
                    <span className="font-mono-tabular text-xs font-medium text-[#00e5ff]">
                      58ms → 19ms
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[11px] text-[#9ca3af]">
                  {mode === 'optimized' ? 'Simulated preview · Varies by build' : 'Simulated baseline preview'}
                </div>
              </div>

              <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-4">
                <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                  <span>Packet Jitter</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff]" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono-tabular text-2xl font-bold text-white">
                    {snapshot.jitterMs.toFixed(1)}ms
                  </span>
                  <span className="font-mono-tabular text-xs text-[#9ca3af]">
                    Loss {snapshot.packetLossPct.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[#9ca3af]">
                  {mode === 'optimized' ? 'Simulated guarded profile' : 'Simulated stock baseline'}
                </div>
              </div>

              <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-4">
                <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                  <span>Nexus Browser RAM</span>
                  <Cpu className="w-3.5 h-3.5 text-[#00e5ff]" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono-tabular text-2xl font-bold text-white">
                    {snapshot.browserRamMb} MB
                  </span>
                  <span className="font-mono-tabular text-xs text-[#9ca3af]">
                    12 tabs
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[#9ca3af]">
                  {mode === 'optimized' ? 'Simulated preview · Varies by build' : 'Simulated stock session'}
                </div>
              </div>
            </div>

            {/* Interactive Tab Detail Panel */}
            {activeTab === 'network' ? (
              <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Real-Time Latency Stability Trace
                    </h3>
                    <p className="text-xs text-[#9ca3af]">
                      {mode === 'optimized'
                        ? 'Guarded Windows network settings active: 19ms latency with 0.4ms jitter.'
                        : 'Baseline Windows adapter & DNS telemetry prior to optimization.'}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#00e5ff]">
                    {mode === 'optimized' ? 'Stable · 19ms avg' : 'Spikes · 58ms avg'}
                  </span>
                </div>

                <div className="relative h-24 w-full overflow-hidden rounded-lg border border-[#1e1e26] bg-[#050507] px-3 py-2">
                  <svg
                    viewBox="0 0 420 96"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                    aria-label="Live ping telemetry waveform"
                  >
                    <defs>
                      <linearGradient id="pingArea" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={mode === 'optimized' ? '#00e5ff' : '#9ca3af'}
                          stopOpacity="0.28"
                        />
                        <stop
                          offset="100%"
                          stopColor={mode === 'optimized' ? '#00e5ff' : '#9ca3af'}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    {/* Reference horizontal grid lines */}
                    <line x1="0" y1="24" x2="420" y2="24" stroke="#1e1e26" strokeDasharray="4 4" />
                    <line x1="0" y1="54" x2="420" y2="54" stroke="#1e1e26" strokeDasharray="4 4" />
                    <line x1="0" y1="84" x2="420" y2="84" stroke="#1e1e26" strokeDasharray="4 4" />

                    {sparkPath && (
                      <>
                        <path
                          d={`${sparkPath} L 420 96 L 0 96 Z`}
                          fill="url(#pingArea)"
                        />
                        <path
                          d={sparkPath}
                          fill="none"
                          stroke={mode === 'optimized' ? '#00e5ff' : '#9ca3af'}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    )}
                  </svg>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">
                      Nexus Browser · Process Memory Allocation
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#00e5ff]">
                    {snapshot.browserRamMb} MB Total
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[#9ca3af]">
                      <span>Nexus Core & Hardware GPU Compositor</span>
                      <span className="font-mono-tabular text-white">
                        {mode === 'optimized' ? '64 MB' : '410 MB'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#050507] overflow-hidden border border-[#1e1e26]">
                      <div
                        className="h-full rounded-full bg-[#00e5ff] transition-all duration-300"
                        style={{ width: mode === 'optimized' ? '14%' : '68%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[#9ca3af]">
                      <span>12 Open Tabs (Suspended Idle Heaps)</span>
                      <span className="font-mono-tabular text-white">
                        {mode === 'optimized' ? '76 MB' : '770 MB'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#050507] overflow-hidden border border-[#1e1e26]">
                      <div
                        className="h-full rounded-full bg-[#00e5ff] transition-all duration-300"
                        style={{ width: mode === 'optimized' ? '16%' : '86%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
