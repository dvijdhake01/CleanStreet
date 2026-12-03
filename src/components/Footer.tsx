import type { TranslationStrings } from '../i18n/translations';
import type { PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  municipalEmail: string;
  generalContactEmail: string;
  t: TranslationStrings;
}

export function Footer({
  onNavigate,
  municipalEmail,
  generalContactEmail,
  t,
}: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[#E2E8E4] dark:border-[#1E3127] bg-white dark:bg-[#0D1712]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="w-7 h-7" />
              <span className="font-display text-lg font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
                CleanStreet
              </span>
            </div>
            <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] max-w-md leading-relaxed">
              Report Waste. Build a Cleaner Pune. Built as a college Community Engagement
              Project (CEP) to bridge Pune residents and the Pune Municipal Corporation
              with transparent, automated cleanliness reporting.
            </p>
            <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
              Pune, Maharashtra, India · Waste Management & Cleanliness Initiative
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
              <li>
                <button
                  type="button"
                  onClick={() => go('report')}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {t.nav.report}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('track')}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {t.nav.track}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('map')}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {t.nav.map}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('impact')}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {t.nav.impact}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('admin')}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {t.nav.admin}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
              Pune Municipal Corporation Contacts
            </h3>
            <dl className="space-y-2 text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
              <div>
                <dt className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                  Automated Complaint Recipient
                </dt>
                <dd className="font-mono text-xs text-[#0F1F16] dark:text-[#ECF3EE] mt-0.5">
                  {municipalEmail}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                  General PMC Contact
                </dt>
                <dd className="font-mono text-xs text-[#0F1F16] dark:text-[#ECF3EE] mt-0.5">
                  {generalContactEmail}
                </dd>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-2 cursor-pointer"
                >
                  Privacy Policy & Terms of Use
                </button>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2E8E4] dark:border-[#1E3127] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5E7266] dark:text-[#849B8D]">
          <p>© {new Date().getFullYear()} CleanStreet Pune · Community Engagement Project</p>
          <p>
            Independent citizen reporting portal. CleanStreet forwards reports to PMC and does not claim official municipal resolution without verification.
          </p>
        </div>
      </div>
    </footer>
  );
}
