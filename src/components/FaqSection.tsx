import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'anti-cheat',
    question: 'Is it safe for anti-cheat?',
    answer:
      'Yes. AI Network Optimizer only reads network diagnostics and applies guarded, reversible changes to selected Windows network settings. It never injects into game memory, modifies protected kernel drivers, or hooks DirectX/Vulkan rendering.',
  },
  {
    id: 'extensions',
    question: 'Does Nexus Browser support extensions?',
    answer:
      'Yes. Nexus Browser is built on a stripped Chromium core and supports standard Manifest V3 extensions from the Chrome Web Store, while keeping its built-in native ad and tracker shield enabled by default with near-zero RAM overhead.',
  },
  {
    id: 'uninstall',
    question: 'How do I uninstall?',
    answer:
      'Both applications include a clean one-click uninstaller in Windows Apps & Features. AI Network Optimizer also lets you revert any adjusted Windows network settings back to baseline inside the app before uninstalling.',
  },
  {
    id: 'telemetry',
    question: 'How do optional AI and account features work?',
    answer:
      'Core network monitoring, diagnostics, and one-click optimization run locally without an account. Optional account sign-in (which requires publisher configuration) and AI diagnostic integrations are strictly opt-in, and not every optimization applies to every network adapter.',
  },
  {
    id: 'windows-support',
    question: 'Which Windows versions are supported?',
    answer:
      'Both AI Network Optimizer and Nexus Browser support Windows 10 (21H2 or newer) and Windows 11 on 64-bit (x64) architectures. No .NET runtime download or third-party dependencies are required.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>('anti-cheat');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-20 sm:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00e5ff]">
            Questions
          </p>
          <h2
            id="faq-heading"
            className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#1e1e26] bg-[#0c0c10]/85 transition-colors hover:border-[#00e5ff]/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#00e5ff]"
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#9ca3af] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#00e5ff]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 pt-0 text-sm leading-relaxed text-[#9ca3af] border-t border-[#1e1e26]/60">
                        <p className="pt-4">{item.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
