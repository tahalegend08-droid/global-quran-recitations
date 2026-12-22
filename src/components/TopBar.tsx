import React from 'react';
import { Download } from 'lucide-react';
import type { NavTab } from '../types/quran';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  hasResumeTarget: boolean;
  onPrimaryAction: () => void;
  isInstallAvailable: boolean;
  onInstall: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'reciters', label: 'Reciters' },
  { id: 'surahs', label: 'Surahs' },
  { id: 'learn', label: 'Learn' },
  { id: 'listening', label: 'Listening' },
  { id: 'favorites', label: 'Favorites' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  hasResumeTarget,
  onPrimaryAction,
  isInstallAvailable,
  onInstall,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e4dfd4] bg-[#f8f6f1]/95 backdrop-blur-md dark:border-[#252a28] dark:bg-[#0e1010]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single wordmark element */}
        <button
          type="button"
          onClick={() => onSelectTab('reciters')}
          className="font-display text-2xl font-semibold tracking-tight text-[#181615] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f5132] dark:text-[#f2efe9] dark:focus-visible:outline-[#34a876] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Tilawah
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f5132] dark:focus-visible:outline-[#34a876] ${
                  isActive
                    ? 'text-[#0f5132] dark:text-[#34a876]'
                    : 'text-[#645e56] hover:text-[#181615] dark:text-[#9a958c] dark:hover:text-[#f2efe9]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#0f5132] transition-opacity duration-150 dark:bg-[#34a876] ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onInstall}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#d6d0c5] px-3 py-2 text-xs font-semibold text-[#0f5132] transition-colors hover:border-[#0f5132] hover:bg-[#eeebe4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5132] dark:border-[#39403c] dark:text-[#58bf91] dark:hover:border-[#34a876] dark:hover:bg-[#1b211e] dark:focus-visible:outline-[#34a876] cursor-pointer"
            title={isInstallAvailable ? 'Install Tilawah on this device' : 'View app installation instructions'}
          >
            <Download size={15} aria-hidden="true" />
            <span className="hidden sm:inline">
              {isInstallAvailable ? 'Install App' : 'Get App'}
            </span>
          </button>
          <button
            type="button"
            onClick={onPrimaryAction}
            className="rounded-lg bg-[#0f5132] px-4 py-2 text-xs font-semibold tracking-wide text-[#f8f6f1] transition-colors duration-150 hover:bg-[#0a3b24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5132] dark:bg-[#34a876] dark:text-[#0e1010] dark:hover:bg-[#2a8f63] dark:focus-visible:outline-[#34a876] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasResumeTarget ? 'Resume' : 'Listen Now'}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center justify-between border-t border-[#e4dfd4]/70 px-4 py-2 dark:border-[#252a28]/70 overflow-x-auto gap-4"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[36px] px-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0f5132] underline decoration-[1.5px] underline-offset-4 dark:text-[#34a876]'
                  : 'text-[#645e56] dark:text-[#9a958c]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
