import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { TRANSLATIONS } from './i18n/translations';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CommunityImpactPage } from './pages/CommunityImpactPage';
import { HomePage } from './pages/HomePage';
import { LiveMapPage } from './pages/LiveMapPage';
import { ReportWastePage } from './pages/ReportWastePage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import type { Language, PageRoute, PublicConfig, PublicStats } from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [trackedComplaintId, setTrackedComplaintId] = useState<string>('');

  const [stats, setStats] = useState<PublicStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [config, setConfig] = useState<PublicConfig>({
    demoMode: true,
    municipalEmail: 'feedback@punecorporation.org',
    generalContactEmail: 'info@punecorporation.org',
    smtpConfigured: false,
    testEmailConfigured: false,
  });

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const loadPublicData = useCallback(async () => {
    try {
      const [statsRes, cfgRes] = await Promise.all([
        fetch('/api/public/stats'),
        fetch('/api/public/config'),
      ]);
      if (statsRes.ok) {
        setStats((await statsRes.json()) as PublicStats);
      }
      if (cfgRes.ok) {
        setConfig((await cfgRes.json()) as PublicConfig);
      }
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const t = TRANSLATIONS[language];

  const handleComplaintCreated = (complaintId: string) => {
    setTrackedComplaintId(complaintId);
    loadPublicData();
  };

  const handleOpenTrack = (complaintId: string) => {
    setTrackedComplaintId(complaintId);
    setCurrentPage('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#0F1F16] dark:bg-[#0A120E] dark:text-[#ECF3EE] transition-colors duration-150">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        language={language}
        onLanguageChange={setLanguage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        demoMode={config.demoMode}
        t={t}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            stats={stats}
            statsLoading={statsLoading}
            onNavigate={setCurrentPage}
            t={t}
          />
        )}

        {currentPage === 'report' && (
          <ReportWastePage
            demoMode={config.demoMode}
            municipalEmail={config.municipalEmail}
            onComplaintCreated={handleComplaintCreated}
            onNavigate={setCurrentPage}
            t={t}
          />
        )}

        {currentPage === 'track' && (
          <TrackComplaintPage initialComplaintId={trackedComplaintId} t={t} />
        )}

        {currentPage === 'map' && (
          <LiveMapPage onSelectTrack={handleOpenTrack} t={t} />
        )}

        {currentPage === 'impact' && <CommunityImpactPage t={t} />}

        {currentPage === 'about' && (
          <AboutPage
            municipalEmail={config.municipalEmail}
            generalContactEmail={config.generalContactEmail}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage === 'admin' && <AdminPage onDataMutated={loadPublicData} />}
      </main>

      <Footer
        onNavigate={setCurrentPage}
        municipalEmail={config.municipalEmail}
        generalContactEmail={config.generalContactEmail}
        t={t}
      />
    </div>
  );
}
