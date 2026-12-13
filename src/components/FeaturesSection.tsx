import React from 'react';
import { Cpu, Layers, Network, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const BENTO_FEATURES = [
  {
    id: '01',
    title: '01. Guarded, Reversible Windows Controls',
    description:
      'Provides guarded, reversible controls for selected Windows network settings via a one-click optimization workflow—without modifying unsupported adapter hardware.',
    tag: 'AI Network Optimizer · Adapter-Aware',
    icon: Network,
    span: 'lg:col-span-2',
  },
  {
    id: '02',
    title: '02. Live Diagnostics & AI Insights',
    description:
      'Measures latency, packet loss, DNS response, adapter status, and traffic in real time, with optional AI and account integrations.',
    tag: 'AI Network Optimizer · Diagnostics',
    icon: Layers,
    span: 'lg:col-span-1',
  },
  {
    id: '03',
    title: '03. Stripped Chromium Core',
    description:
      'Compiled without background telemetry services, crash-report daemons, shopping assistants, or startup bloat.',
    tag: 'Nexus Browser · Instant Cold Startup',
    icon: ShieldCheck,
    span: 'lg:col-span-1',
  },
  {
    id: '04',
    title: '04. Adaptive Tab Memory Reclamation',
    description:
      'Suspends idle tab JavaScript heaps and trims GPU texture caches automatically to reduce background RAM overhead—varying from build to build and across workloads.',
    tag: 'Nexus Browser · Hardware-Accelerated UI',
    icon: Cpu,
    span: 'lg:col-span-2',
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative py-20 sm:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00e5ff]">
            Under The Hood
          </p>
          <h2
            id="features-heading"
            className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]"
          >
            Built for Milliseconds and Megabytes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9ca3af]">
            Tested on Windows 11 26H2 with transparent adapter diagnostics, reversible
            network settings, and a low-overhead browser core.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {BENTO_FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`glass-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between ${feature.span}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#1e1e26] bg-[#050507] text-[#00e5ff]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs text-[#6b7280] font-medium">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9ca3af]">
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
