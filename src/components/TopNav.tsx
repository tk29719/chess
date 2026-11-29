import React from 'react';
import type { AppScreen } from '../types/chess';

interface TopNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onQuickBlitz: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeScreen,
  onNavigate,
  onQuickBlitz,
  isDark,
  onToggleTheme,
}) => {
  const navItems: { id: AppScreen; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'play', label: 'Active Board', icon: 'chess' },
    { id: 'leaderboard', label: 'Leaderboards', icon: 'leaderboard' },
    { id: 'profile', label: 'Profile', icon: 'person' },
  ];

  return (
    <>
      {/* Desktop 3-Zone Top Bar */}
      <header className="hidden lg:flex sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="w-full max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary rounded-sm"
          >
            Kingline
          </button>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-100 cursor-pointer ${
                    active
                      ? 'text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={onQuickBlitz}
              className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-transform duration-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play 3-min Blitz
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (hidden during Active Gameplay so gameplay matches Stitch full-screen HUD) */}
      {activeScreen !== 'play' && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <div className="max-w-md mx-auto grid grid-cols-4 h-16">
            {navItems.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors duration-100 cursor-pointer ${
                    active
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] ${active ? 'material-fill' : ''}`}
                    aria-hidden="true"
                  >
                    {item.icon === 'chess' ? 'sports_esports' : item.icon}
                  </span>
                  <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                    {item.id === 'play' ? 'Board' : item.id === 'leaderboard' ? 'Ranks' : item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
