import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BenchmarkMode,
  COMPARISON_SCOPES,
  ComparisonScopeId,
} from '../utils/telemetry';

const SCOPE_LIST: ComparisonScopeId[] = ['network', 'browser', 'safety'];

export function BenchmarkSection() {
  const [mode, setMode] = useState<BenchmarkMode>('optimized');
  const [scopeId, setScopeId] = useState<ComparisonScopeId>('network');

  const scope = COMPARISON_SCOPES[scopeId];

  return (
    <section
      id="benchmarks"
      aria-labelledby="benchmarks-heading"
      className="relative overflow-hidden py-20 sm:py-24 px-4 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-full max-w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.07),transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00e5ff]">
              Architecture &amp; Controls
            </p>
            <h2
              id="benchmarks-heading"
              className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]"
            >
              Stock Windows vs. Our Suite
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#9ca3af]">
              Compare default Windows behavior against Nexus diagnostics, guarded network
              controls, and browser architecture—tested on Windows 11 26H2.
            </p>
          </div>

          {/* Primary Stock vs Optimized Toggle */}
          <div
            role="group"
            aria-label="Comparison profile mode"
            className="inline-flex self-start lg:self-auto items-center rounded-xl border border-[#1e1e26] bg-[#0c0c10] p-1"
          >
            <button
              type="button"
              onClick={() => setMode('stock')}
              aria-pressed={mode === 'stock'}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'stock'
                  ? 'bg-[#1e1e26] text-white'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              Default Windows
            </button>
            <button
              type="button"
              onClick={() => setMode('optimized')}
              aria-pressed={mode === 'optimized'}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'optimized'
                  ? 'bg-[#00e5ff] text-[#050507] shadow-[0_0_20px_rgba(0,229,255,0.35)]'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              Nexus Suite
            </button>
          </div>
        </div>

        {/* Comparison Container */}
        <div
          data-testid="benchmark-panel"
          data-benchmark-mode={mode}
          className="mt-8 glass-card rounded-2xl p-6 sm:p-8"
        >
          {/* Scope Tabs & Context */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#1e1e26]">
            <div role="tablist" aria-label="Comparison categories" className="flex flex-wrap gap-2">
              {SCOPE_LIST.map((id) => {
                const item = COMPARISON_SCOPES[id];
                const isActive = scopeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setScopeId(id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-[#00e5ff]/60 bg-[#00e5ff]/10 text-[#00e5ff]'
                        : 'border-[#1e1e26] bg-[#050507] text-[#9ca3af] hover:text-white hover:border-[#2c2c38]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#9ca3af] font-mono-tabular">
              {scope.context}
            </p>
          </div>

          {/* Animated Capability Comparison Bars */}
          <div className="mt-7 space-y-7">
            {scope.rows.map((row) => {
              const activeLabel =
                mode === 'optimized' ? row.optimizedLabel : row.stockLabel;
              const activePercent =
                mode === 'optimized' ? row.optimizedLevel : row.stockLevel;

              return (
                <div key={row.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {row.label}
                      </h3>
                      <p className="text-xs text-[#9ca3af]">{row.description}</p>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span
                        data-testid={`comparison-${row.id}-status`}
                        className={`font-mono-tabular text-sm sm:text-base font-semibold ${
                          mode === 'optimized' ? 'text-[#00e5ff]' : 'text-[#e5e7eb]'
                        }`}
                      >
                        {activeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Animated Cyan Bar Track */}
                  <div className="relative h-3.5 w-full overflow-hidden rounded-full border border-[#1e1e26] bg-[#050507]">
                    {mode === 'optimized' && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-white/[0.06] border-r border-white/20"
                        style={{ width: `${row.stockLevel}%` }}
                      />
                    )}

                    <motion.div
                      initial={false}
                      animate={{ scaleX: activePercent / 100 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left center' }}
                      className={`relative h-full w-full rounded-full ${
                        mode === 'optimized'
                          ? 'bg-gradient-to-r from-[#0099b8] to-[#00e5ff] shadow-[0_0_16px_rgba(0,229,255,0.5)]'
                          : 'bg-[#4b5563]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 pt-5 border-t border-[#1e1e26] flex flex-wrap items-center justify-between gap-3 text-xs text-[#9ca3af]">
            <span>
              Tested on Windows 11 26H2 (x64) · Latency, frame-time &amp; memory vary by build and adapter
            </span>
            <span className="font-mono-tabular text-[#00e5ff]">
              {mode === 'optimized'
                ? 'Active Profile: Nexus Suite'
                : 'Baseline Profile: Default Windows'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
