import React from 'react';
import { Lock } from 'lucide-react';
import { BrandLogoIcon } from './ProductIcons';
import { LegalTab } from './LegalModal';

interface FooterProps {
  onOpenAdminPortal: () => void;
  onOpenLegalModal: (tab: LegalTab) => void;
}

export function Footer({ onOpenAdminPortal, onOpenLegalModal }: FooterProps) {
  return (
    <footer className="border-t border-[#1e1e26] bg-[#050507] py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-white"
            >
              <BrandLogoIcon className="w-5 h-5" />
              <span>Nexus</span>
            </a>
            <p className="text-xs text-[#6b7280]">
              Windows 10 &amp; 11 (64-bit) Performance Suite · Nexus AI Network Optimizer &amp; Web Browser
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#9ca3af]"
          >
            <a href="#download" className="hover:text-white transition-colors">
              Products
            </a>
            <a href="#speedtest" className="hover:text-white transition-colors">
              Speed Test
            </a>
            <a href="#benchmarks" className="hover:text-white transition-colors">
              Benchmarks
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <button
              type="button"
              onClick={() => onOpenLegalModal('security')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Security
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={onOpenAdminPortal}
              className="inline-flex items-center gap-1.5 text-[#9ca3af] hover:text-[#00e5ff] transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Admin Upload</span>
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-[#1e1e26]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6b7280]">
          <p>© {new Date().getFullYear()} Nexus. All rights reserved.</p>
          <p>Tested on Windows 11 26H2 (x64) · SHA-256 verified installers</p>
        </div>
      </div>
    </footer>
  );
}
