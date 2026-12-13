import React, { useEffect, useState } from 'react';
import { Check, Clock, Copy, Download, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AppId, InstallerStatusMap, PRODUCTS } from '../utils/telemetry';
import { BrowserAppIcon, OptimizerAppIcon } from './ProductIcons';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  installers: InstallerStatusMap;
  onDownloadApp: (appId: AppId, event?: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DownloadModal({
  isOpen,
  onClose,
  installers,
  onDownloadApp,
}: DownloadModalProps) {
  const [copiedId, setCopiedId] = useState<AppId | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopySha = async (appId: AppId, sha256: string) => {
    try {
      await navigator.clipboard.writeText(sha256);
      setCopiedId(appId);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(appId);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const apps = [PRODUCTS.optimizer, PRODUCTS.browser];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#1e1e26] bg-[#0c0c10] p-6 sm:p-7 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#00e5ff]">
                  Windows 10 &amp; 11 · 64-Bit
                </p>
                <h2
                  id="download-modal-title"
                  className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white"
                >
                  Select Your Installer
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close download modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#1e1e26] bg-[#050507] text-[#9ca3af] hover:text-white hover:border-[#00e5ff]/50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {apps.map((app) => {
                const isOptimizer = app.id === 'optimizer';
                const remote = installers[app.id];
                const isReady = Boolean(remote?.uploaded && remote.downloadUrl);
                const activeSha = remote?.sha256;

                return (
                  <div
                    key={app.id}
                    className="rounded-xl border border-[#1e1e26] bg-[#050507] p-5 flex flex-col justify-between hover:border-[#00e5ff]/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        {isOptimizer ? (
                          <OptimizerAppIcon className="w-10 h-10 shrink-0" />
                        ) : (
                          <BrowserAppIcon className="w-10 h-10 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-bold text-white truncate">
                            {app.name}
                          </h3>
                          <p className="font-mono-tabular text-xs text-[#9ca3af]">
                            {isReady
                              ? `${remote.version || app.version} • ${remote.sizeLabel || app.sizeLabel}`
                              : 'Pending Upload'}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-[#9ca3af]">
                        {app.tagline}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      {isReady ? (
                        <>
                          <a
                            href={remote.downloadUrl}
                            download={remote.fileName || app.fileName}
                            onClick={(e) => {
                              onDownloadApp(app.id, e);
                              onClose();
                            }}
                            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                              isOptimizer
                                ? 'bg-[#00e5ff] text-[#050507] hover:bg-[#33ebff]'
                                : 'border border-[#00e5ff]/45 bg-[#0c0c10] text-white hover:border-[#00e5ff]'
                            }`}
                          >
                            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Download ({remote.fileName})</span>
                          </a>

                          {activeSha && (
                            <button
                              type="button"
                              onClick={() => handleCopySha(app.id, activeSha)}
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1e1e26] px-3 py-1.5 font-mono-tabular text-[11px] text-[#9ca3af] hover:text-white hover:border-[#2c2c38] transition-colors cursor-pointer"
                            >
                              {copiedId === app.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[#00e5ff]" aria-hidden="true" />
                                  <span className="text-[#00e5ff]">SHA-256 Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" aria-hidden="true" />
                                  <span>Copy SHA-256 ({activeSha.slice(0, 8)}…)</span>
                                </>
                              )}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#1e1e26] bg-[#0c0c10] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#6b7280] cursor-not-allowed whitespace-nowrap"
                        >
                          <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Awaiting Admin Upload</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#1e1e26] pt-4 text-xs text-[#9ca3af]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00e5ff] shrink-0" aria-hidden="true" />
                <span>Public downloads unlocked as soon as the admin uploads each installer</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
