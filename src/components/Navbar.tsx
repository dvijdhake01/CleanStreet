import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { TranslationStrings } from '../i18n/translations';
import type { Language, PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  demoMode: boolean;
  t: TranslationStrings;
}

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिन्दी' },
];

export function Navbar({
  currentPage,
  onNavigate,
  language,
  onLanguageChange,
  darkMode,
  onToggleDarkMode,
  demoMode,
  t,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: PageRoute; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'track', label: t.nav.track },
    { id: 'map', label: t.nav.map },
    { id: 'impact', label: t.nav.impact },
    { id: 'about', label: t.nav.about },
    { id: 'admin', label: t.nav.admin },
  ];

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40">
      <header className="bg-white/95 dark:bg-[#0D1712]/95 backdrop-blur-md border-b border-[#E2E8E4] dark:border-[#1E3127]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 rounded-md cursor-pointer"
          >
            <BrandLogo className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE] whitespace-nowrap">
              CleanStreet
            </span>
          </button>

          {/* Zone 2: Primary Text Navigation */}
          <nav
            aria-label="Primary"
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#4A5D52] dark:text-[#9AB0A2]"
          >
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 cursor-pointer ${
                    active
                      ? 'text-emerald-800 dark:text-emerald-400 border-emerald-700 dark:border-emerald-400 font-semibold'
                      : 'border-transparent hover:text-[#0F1F16] dark:hover:text-[#ECF3EE] hover:border-[#C5D3C9] dark:hover:border-[#2E4739]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA + Compact Utilities */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="hidden sm:flex items-center bg-[#F1F5F2] dark:bg-[#15241C] p-0.5 rounded-lg border border-[#E2E8E4] dark:border-[#23372C]"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    language === lang.code
                      ? 'bg-white dark:bg-[#0D1712] text-[#0F1F16] dark:text-[#ECF3EE] shadow-xs'
                      : 'text-[#4A5D52] dark:text-[#9AB0A2] hover:text-[#0F1F16] dark:hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E2E8E4] dark:border-[#23372C] text-[#4A5D52] dark:text-[#9AB0A2] hover:bg-[#F1F5F2] dark:hover:bg-[#15241C] hover:text-[#0F1F16] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav('report')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'report'
                  ? 'bg-emerald-900 dark:bg-emerald-500 text-white dark:text-[#07150D]'
                  : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
              }`}
            >
              {t.nav.report}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="xl:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E2E8E4] dark:border-[#23372C] text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#15241C] cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-[#E2E8E4] dark:border-[#1E3127] bg-white dark:bg-[#0D1712] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {navItems.map((item) => {
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : 'text-[#35493E] dark:text-[#B4C8BC] hover:bg-[#F1F5F2] dark:hover:bg-[#15241C]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="sm:hidden pt-2 border-t border-[#E2E8E4] dark:border-[#1E3127] flex items-center justify-between">
              <span className="text-xs font-medium text-[#4A5D52] dark:text-[#9AB0A2]">
                Language / भाषा
              </span>
              <div className="flex items-center gap-1">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      language === lang.code
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#F1F5F2] dark:bg-[#15241C] text-[#35493E] dark:text-[#B4C8BC]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Transparent Demo Mode Notice */}
      {demoMode && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-200">
            <p className="leading-snug">
              <strong className="font-semibold">{t.demoBanner.label}:</strong>{' '}
              <span className="text-amber-900/90 dark:text-amber-200/85">
                {t.demoBanner.desc}
              </span>
            </p>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="font-semibold underline underline-offset-2 hover:text-amber-800 dark:hover:text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Configure in Admin
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
