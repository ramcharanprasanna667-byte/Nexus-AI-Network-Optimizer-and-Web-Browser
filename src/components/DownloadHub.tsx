import React from 'react';
import { Check, Clock, Download, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { AppId, InstallerStatusMap, PRODUCTS } from '../utils/telemetry';
import { BrowserAppIcon, OptimizerAppIcon } from './ProductIcons';

interface DownloadHubProps {
  installers: InstallerStatusMap;
  onDownloadApp: (appId: AppId, event?: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DownloadHub({ installers, onDownloadApp }: DownloadHubProps) {
  const apps = [PRODUCTS.optimizer, PRODUCTS.browser];

  return (
    <section
      id="download"
      aria-labelledby="download-hub-heading"
      className="relative overflow-hidden py-20 sm:py-24 px-4 sm:px-6"
    >
      {/* Subtle radial spotlight behind cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-full max-w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.08),transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00e5ff]">
            Direct Installers
          </p>
          <h2
            id="download-hub-heading"
            className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]"
          >
            Choose Your Performance Utility
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9ca3af]">
            Download either standalone Windows x64 executable independently or run both
            together for minimum latency and reduced memory overhead.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {apps.map((app, index) => {
            const isOptimizer = app.id === 'optimizer';
            const remote = installers[app.id];
            const isReady = Boolean(remote?.uploaded && remote.downloadUrl);

            return (
              <motion.article
                key={app.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {isOptimizer ? (
                        <OptimizerAppIcon className="w-12 h-12 shrink-0" />
                      ) : (
                        <BrowserAppIcon className="w-12 h-12 shrink-0" />
                      )}
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                          {app.name}
                        </h3>
                        <p className="mt-1 font-mono-tabular text-xs text-[#9ca3af]">
                          <span>{isReady ? remote.version || app.version : 'Pending'}</span>
                          <span className="mx-1.5 text-[#4b5563]" aria-hidden="true">
                            •
                          </span>
                          <span>{isReady ? remote.sizeLabel || app.sizeLabel : 'Not uploaded yet'}</span>
                          <span className="mx-1.5 text-[#4b5563]" aria-hidden="true">
                            •
                          </span>
                          <span>x64 Installer</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#9ca3af]">
                    {app.tagline}
                  </p>

                  <div className="my-6 h-px bg-[#1e1e26]" />

                  <ul className="space-y-3" aria-label={`${app.name} features`}>
                    {app.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-3 text-sm text-[#e5e7eb]">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#00e5ff]/12 text-[#00e5ff] shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-3">
                  {isReady ? (
                    <a
                      href={remote.downloadUrl}
                      download={remote.fileName || app.fileName}
                      onClick={(e) => onDownloadApp(app.id, e)}
                      className={`w-full inline-flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff] ${
                        isOptimizer
                          ? 'bg-[#00e5ff] text-[#050507] shadow-[0_0_24px_rgba(0,229,255,0.32)] hover:bg-[#33ebff] hover:shadow-[0_0_32px_rgba(0,229,255,0.5)]'
                          : 'border border-[#00e5ff]/45 bg-[#050507] text-white hover:border-[#00e5ff] hover:bg-[#0f1318] hover:shadow-[0_0_24px_rgba(0,229,255,0.28)]'
                      }`}
                    >
                      <Download
                        className={`w-4 h-4 shrink-0 ${isOptimizer ? 'text-[#050507]' : 'text-[#00e5ff]'}`}
                        aria-hidden="true"
                      />
                      <span>Download {app.name}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#1e1e26] bg-[#050507] px-5 py-3.5 text-sm font-semibold text-[#6b7280] cursor-not-allowed whitespace-nowrap"
                    >
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Awaiting Admin Upload</span>
                    </button>
                  )}

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6b7280]">
                    <Shield className="w-3 h-3 text-[#9ca3af]" aria-hidden="true" />
                    <span>
                      {isReady && remote.sha256
                        ? `${app.osRequirement} · SHA-256 ${remote.sha256.slice(0, 10)}…`
                        : `${app.osRequirement} · Public download unlocks once uploaded`}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
