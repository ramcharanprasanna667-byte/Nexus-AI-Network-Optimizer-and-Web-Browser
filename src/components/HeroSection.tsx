import React from 'react';
import { Clock, Download, Monitor } from 'lucide-react';
import { motion } from 'motion/react';
import { AppId, InstallerStatusMap, PRODUCTS } from '../utils/telemetry';
import { WindowsTelemetryMockup } from './WindowsTelemetryMockup';

interface HeroSectionProps {
  installers: InstallerStatusMap;
  onDownloadApp: (appId: AppId, event?: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function HeroSection({ installers, onDownloadApp }: HeroSectionProps) {
  const optReady = installers.optimizer.uploaded && installers.optimizer.downloadUrl;
  const browserReady = installers.browser.uploaded && installers.browser.downloadUrl;

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-18 px-4 sm:px-6 obsidian-grid-bg"
    >
      {/* Radial ambient cyan/blue spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-full max-w-[960px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.14)_0%,rgba(14,116,144,0.06)_45%,transparent_72%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl text-center">
        {/* Top Release Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2 rounded-full border border-[#1e1e26] bg-[#0c0c10]/90 px-4 py-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.12em] text-[#00e5ff] shadow-[0_0_24px_-6px_rgba(0,229,255,0.25)]"
        >
          <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">NEW RELEASE • WINDOWS 10 &amp; 11 (64-BIT)</span>
        </motion.div>

        {/* Hero Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-5 max-w-4xl font-display text-4xl sm:text-5xl lg:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white [text-wrap:balance]"
        >
          Lower Ping. Faster Web. Zero Bloat.
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-4 max-w-2xl text-sm sm:text-lg leading-relaxed text-[#9ca3af]"
        >
          Our dual-utility Windows suite built for competitive gamers and power users.
          Monitor latency, DNS, and adapter health with reversible network controls,
          paired with a stripped, low-memory browser.
        </motion.p>

        {/* Primary Dual Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5"
        >
          {optReady ? (
            <a
              href={installers.optimizer.downloadUrl}
              download={installers.optimizer.fileName || PRODUCTS.optimizer.fileName}
              onClick={(e) => onDownloadApp('optimizer', e)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#00e5ff] px-6 py-3.5 text-sm font-bold text-[#050507] shadow-[0_0_28px_rgba(0,229,255,0.4)] hover:bg-[#33ebff] hover:shadow-[0_0_38px_rgba(0,229,255,0.62)] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff]"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download AI Network Optimizer</span>
            </a>
          ) : (
            <a
              href="#download"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#00e5ff] px-6 py-3.5 text-sm font-bold text-[#050507] shadow-[0_0_28px_rgba(0,229,255,0.4)] hover:bg-[#33ebff] hover:shadow-[0_0_38px_rgba(0,229,255,0.62)] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff]"
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>AI Network Optimizer (Pending Upload)</span>
            </a>
          )}

          {browserReady ? (
            <a
              href={installers.browser.downloadUrl}
              download={installers.browser.fileName || PRODUCTS.browser.fileName}
              onClick={(e) => onDownloadApp('browser', e)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#00e5ff]/45 bg-[#0c0c10]/90 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(0,229,255,0.28)] hover:border-[#00e5ff] hover:bg-[#11131a] hover:shadow-[0_0_28px_rgba(0,229,255,0.35)] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff]"
            >
              <Download className="w-4 h-4 text-[#00e5ff] shrink-0" aria-hidden="true" />
              <span>Download Nexus Browser</span>
            </a>
          ) : (
            <a
              href="#download"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#1e1e26] bg-[#0c0c10]/90 px-6 py-3.5 text-sm font-semibold text-[#d1d5db] hover:border-[#00e5ff]/45 hover:text-white transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff]"
            >
              <Clock className="w-4 h-4 text-[#00e5ff] shrink-0" aria-hidden="true" />
              <span>Nexus Browser (Pending Upload)</span>
            </a>
          )}
        </motion.div>

        {/* Live Simulated Windows Telemetry Dashboard */}
        <WindowsTelemetryMockup />
      </div>
    </section>
  );
}
