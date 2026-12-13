import React, { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogoIcon } from './ProductIcons';

interface NavbarProps {
  onOpenDownloadModal: () => void;
}

const NAV_LINKS = [
  { label: 'Products', href: '#download' },
  { label: 'Speed Test', href: '#speedtest' },
  { label: 'Benchmarks', href: '#benchmarks' },
  { label: 'Features', href: '#features' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar({ onOpenDownloadModal }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-3 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-6xl pointer-events-auto">
        <div className="flex items-center justify-between gap-8 rounded-full border border-[#1e1e26] bg-[#0c0c10]/80 px-4 sm:px-6 py-2.5 backdrop-blur-xl shadow-[0_12px_40px_-12px_rgba(0,0,0,0.85)]">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00e5ff] rounded-md"
          >
            <BrandLogoIcon className="w-6 h-6 shrink-0" />
            <span>Nexus</span>
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#9ca3af] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline decoration-[#00e5ff]/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00e5ff] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single glowing cyan Download pill CTA + mobile toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDownloadModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#00e5ff] px-4 py-2 text-xs sm:text-sm font-semibold text-[#050507] shadow-[0_0_24px_rgba(0,229,255,0.38)] hover:bg-[#33ebff] hover:shadow-[0_0_32px_rgba(0,229,255,0.6)] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff]"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#1e1e26] bg-[#050507]/70 text-[#9ca3af] hover:text-white hover:border-[#00e5ff]/50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden mt-2 rounded-2xl border border-[#1e1e26] bg-[#0c0c10]/95 backdrop-blur-xl p-3 shadow-2xl"
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#d1d5db] hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
