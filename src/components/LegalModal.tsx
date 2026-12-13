import React, { useEffect } from 'react';
import { FileCheck2, Shield, Terminal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type LegalTab = 'privacy' | 'terms' | 'security';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onSelectTab: (tab: LegalTab) => void;
  onClose: () => void;
}

const TABS: { id: LegalTab; label: string }[] = [
  { id: 'security', label: 'Security & Checksums' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Use' },
];

export function LegalModal({ activeTab, onSelectTab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, onClose]);

  return (
    <AnimatePresence>
      {activeTab && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#1e1e26] bg-[#0c0c10] p-6 sm:p-8 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#00e5ff]">
                  Nexus Documentation &amp; Trust
                </p>
                <h2
                  id="legal-modal-title"
                  className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white"
                >
                  {TABS.find((t) => t.id === activeTab)?.label}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close documentation modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#1e1e26] bg-[#050507] text-[#9ca3af] hover:text-white hover:border-[#00e5ff]/50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-b border-[#1e1e26] pb-4">
              {TABS.map((tab) => {
                const selected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#00e5ff] text-[#050507]'
                        : 'border border-[#1e1e26] bg-[#050507] text-[#9ca3af] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#9ca3af]">
              {activeTab === 'security' && (
                <>
                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-4 flex items-start gap-3">
                    <FileCheck2 className="w-5 h-5 text-[#00e5ff] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-white">SHA-256 Installer Verification</h3>
                      <p className="mt-1 text-xs">
                        Every Windows installer published through Nexus displays its exact SHA-256 hash on the download card so you can verify file integrity before executing.
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white mb-2">
                      <Terminal className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
                      <span>Verify on Windows PowerShell / Command Prompt</span>
                    </div>
                    <code className="block rounded-lg bg-[#0c0c10] border border-[#1e1e26] px-3 py-2 font-mono-tabular text-xs text-[#00e5ff]">
                      certutil -hashfile &lt;downloaded-installer.exe&gt; SHA256
                    </code>
                  </div>
                  <p>
                    AI Network Optimizer executes only guarded, reversible Windows network configuration steps and never loads unsigned kernel drivers or injects into third-party game processes.
                  </p>
                </>
              )}

              {activeTab === 'privacy' && (
                <>
                  <div className="rounded-xl border border-[#1e1e26] bg-[#050507] p-4 flex items-start gap-3">
                    <Shield className="w-5 h-5 text-[#00e5ff] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-white">Local-First Diagnostics</h3>
                      <p className="mt-1 text-xs">
                        This website does not sell personal data or require user accounts to download installers or run the connection speed test.
                      </p>
                    </div>
                  </div>
                  <p>
                    <strong className="text-white">Speed Test Traffic:</strong> When you start the in-page Speed Test, your browser sends measurement payloads directly to global Cloudflare edge endpoints (or your configured Ookla Speedtest Custom endpoint) solely to calculate ping, jitter, download, and upload throughput.
                  </p>
                  <p>
                    <strong className="text-white">Desktop Apps:</strong> Nexus AI Network Optimizer processes latency, DNS, and adapter metrics locally on your Windows machine. Optional AI or account features remain opt-in.
                  </p>
                </>
              )}

              {activeTab === 'terms' && (
                <>
                  <p>
                    <strong className="text-white">Software Scope &amp; Adapter Limitations:</strong> Nexus AI Network Optimizer applies guarded, reversible Windows network settings where supported by your specific network adapter and Windows 10/11 build (tested on Windows 11 26H2). Not all controls are supported on every adapter.
                  </p>
                  <p>
                    <strong className="text-white">No Guaranteed Bandwidth Increase:</strong> Nexus monitors network health and tunes supported OS settings; it does not promise faster ISP internet speeds, automatic game/call detection, or external route switching.
                  </p>
                  <p>
                    <strong className="text-white">Reversibility:</strong> You may revert adjusted Windows network settings back to baseline inside AI Network Optimizer or uninstall both applications at any time via Windows Apps &amp; Features.
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
