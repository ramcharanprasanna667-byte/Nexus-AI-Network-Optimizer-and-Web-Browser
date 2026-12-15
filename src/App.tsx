import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AdminPortalModal } from './components/AdminPortalModal';
import { BenchmarkSection } from './components/BenchmarkSection';
import { DownloadHub } from './components/DownloadHub';
import { DownloadModal } from './components/DownloadModal';
import { FaqSection } from './components/FaqSection';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LegalModal, LegalTab } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { SpeedTestSection } from './components/SpeedTestSection';
import {
  AppId,
  InstallerStatusMap,
  OoklaSpeedtestConfig,
  PRODUCTS,
} from './utils/telemetry';

const INITIAL_INSTALLERS: InstallerStatusMap = {
  optimizer: {
    uploaded: true,
    downloadUrl: "https://github.com/ramcharanprasanna667-byte/Nexus-AI-Network-Optimizer-and-Web-Browser/releases/download/v1.0.0/NexusAIOptimizerSetup.zip",
  },
  browser: {
    uploaded: true,
    downloadUrl: "https://github.com/ramcharanprasanna667-byte/Nexus-AI-Network-Optimizer-and-Web-Browser/releases/download/v1.0.0/NexusBrowserSetup.zip",
  },
};

const INITIAL_OOKLA_CONFIG: OoklaSpeedtestConfig = {
  embedUrl: null,
  source: 'none',
};

export default function App() {
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('admin') === '1';
  });
  const [installers, setInstallers] = useState<InstallerStatusMap>(INITIAL_INSTALLERS);
  const [ooklaConfig, setOoklaConfig] = useState<OoklaSpeedtestConfig>(INITIAL_OOKLA_CONFIG);
  const [startedDownload, setStartedDownload] = useState<{
    name: string;
    fileName: string;
    sizeLabel: string;
  } | null>(null);

  const fetchInstallers = useCallback(async () => {
  try {
    const res = await fetch('/api/installers', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as Partial<InstallerStatusMap>;
    setInstallers((prev) => {
      const optimizerUrl =
        data.optimizer?.downloadUrl ||
        prev.optimizer?.downloadUrl ||
        INITIAL_INSTALLERS.optimizer.downloadUrl;
      const browserUrl =
        data.browser?.downloadUrl ||
        prev.browser?.downloadUrl ||
        INITIAL_INSTALLERS.browser.downloadUrl;

      return {
        optimizer: {
          ...INITIAL_INSTALLERS.optimizer,
          ...prev.optimizer,
          ...data.optimizer,
          uploaded:
            INITIAL_INSTALLERS.optimizer.uploaded ||
            Boolean(data.optimizer?.uploaded) ||
            Boolean(optimizerUrl),
          downloadUrl: optimizerUrl,
        },
        browser: {
          ...INITIAL_INSTALLERS.browser,
          ...prev.browser,
          ...data.browser,
          uploaded:
            INITIAL_INSTALLERS.browser.uploaded ||
            Boolean(data.browser?.uploaded) ||
            Boolean(browserUrl),
          downloadUrl: browserUrl,
        },
      };
    });
  } catch {
    // keep existing status on transient network failure
  }
}, []);
  const fetchOoklaConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/speedtest-config', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as OoklaSpeedtestConfig;
      setOoklaConfig(data);
    } catch {
      // keep existing config on transient network failure
    }
  }, []);

  useEffect(() => {
    fetchInstallers();
    fetchOoklaConfig();
  }, [fetchInstallers, fetchOoklaConfig]);

  useEffect(() => {
    const canonicalUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;
  }, []);

  const handleDownloadApp = (
    appId: AppId,
    event?: React.MouseEvent<HTMLAnchorElement>
  ) => {
    const product = PRODUCTS[appId];
    const remote = installers[appId];
    if (!remote?.uploaded || !remote.downloadUrl) {
      event?.preventDefault();
      return;
    }
    setStartedDownload({
      name: product.name,
      fileName: remote.fileName || product.fileName,
      sizeLabel: remote.sizeLabel || product.sizeLabel,
    });
  };

  return (
    <div className="min-h-screen bg-[#050507] text-[#f9fafb] flex flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#00e5ff] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#050507]"
      >
        Skip to main content
      </a>

      <Navbar onOpenDownloadModal={() => setDownloadModalOpen(true)} />

      <main id="main-content" className="flex-1">
        <HeroSection installers={installers} onDownloadApp={handleDownloadApp} />
        <DownloadHub installers={installers} onDownloadApp={handleDownloadApp} />
        <SpeedTestSection
          ooklaConfig={ooklaConfig}
          onOpenAdminPortal={() => setAdminModalOpen(true)}
        />
        <BenchmarkSection />
        <FeaturesSection />
        <FaqSection />
      </main>

      <Footer
        onOpenAdminPortal={() => setAdminModalOpen(true)}
        onOpenLegalModal={(tab) => setLegalTab(tab)}
      />

      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        installers={installers}
        onDownloadApp={handleDownloadApp}
      />

      <LegalModal
        activeTab={legalTab}
        onSelectTab={(tab) => setLegalTab(tab)}
        onClose={() => setLegalTab(null)}
      />

      <AdminPortalModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        installers={installers}
        onInstallersChanged={fetchInstallers}
        ooklaConfig={ooklaConfig}
        onOoklaConfigChanged={fetchOoklaConfig}
      />

      {/* Non-blocking Download Confirmation Toast */}
      <AnimatePresence>
        {startedDownload && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[#00e5ff]/45 bg-[#0c0c10]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#00e5ff] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  Downloading {startedDownload.name}
                </p>
                <p className="mt-1 font-mono-tabular text-xs text-[#9ca3af] truncate">
                  {startedDownload.fileName} · {startedDownload.sizeLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStartedDownload(null)}
                aria-label="Dismiss download notification"
                className="text-[#9ca3af] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
