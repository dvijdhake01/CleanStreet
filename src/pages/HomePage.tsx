import { ArrowRight, Check, Leaf, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { TranslationStrings } from '../i18n/translations';
import type { PageRoute, PublicStats } from '../types';

interface HomePageProps {
  stats: PublicStats | null;
  statsLoading: boolean;
  onNavigate: (page: PageRoute) => void;
  t: TranslationStrings;
}

function SafeEditorialImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100/70 dark:from-[#12261C] dark:to-[#0C1912] text-emerald-800 dark:text-emerald-300 p-6 ${className || ''}`}
      >
        <Leaf className="w-8 h-8 mb-2 opacity-75" />
        <span className="text-sm font-medium text-center">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HomePage({ stats, statsLoading, onNavigate, t }: HomePageProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const statItems = [
    {
      label: t.stats.total,
      value: stats?.totalComplaints ?? 0,
      note: 'All Pune citizen reports logged in SQLite',
    },
    {
      label: t.stats.forwarded,
      value: stats?.forwardedToPmc ?? 0,
      note: stats?.demoMode
        ? 'Live PMC forwards (Demo Mode active)'
        : 'Accepted by PMC mail server',
    },
    {
      label: t.stats.resolved,
      value: stats?.resolvedComplaints ?? 0,
      note: 'Verified cleanups by administrators',
    },
    {
      label: t.stats.active,
      value: stats?.activeLocations ?? 0,
      note: 'Open waste sites currently tracked',
    },
  ];

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-400 tracking-tight">
              {t.hero.kicker}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE] leading-[1.08]">
              {t.hero.heading}
            </h1>

            <p className="text-base sm:text-lg text-[#43564B] dark:text-[#A3B8AB] leading-relaxed max-w-xl">
              {t.hero.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => go('report')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => go('map')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-[#111D17] border border-[#D4DFD7] dark:border-[#24382D] text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] font-semibold text-sm sm:text-base transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                {t.hero.ctaSecondary}
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5E7266] dark:text-[#849B8D]">
              <span>No citizen account needed</span>
              <span aria-hidden="true">·</span>
              <span>Automatic GPS & OpenStreetMap</span>
              <span aria-hidden="true">·</span>
              <span>Automated PMC email dispatch</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#DCE4DE] dark:border-[#23372C]">
              <SafeEditorialImage
                src="/src/assets/images/hero_clean_pune_1795530456642.jpg"
                alt="Clean sunlit tree-lined avenue in Pune, Maharashtra"
                fallbackTitle="Clean Streets of Pune"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-200">
                    Pune Municipal Corporation Region
                  </p>
                  <p className="text-sm sm:text-base font-semibold mt-0.5">
                    Report Waste. Build a Cleaner Pune.
                  </p>
                </div>
                <span className="font-mono text-xs text-white/85 whitespace-nowrap">
                  18.5204° N, 73.8567° E
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Real-time Database KPI Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DCE4DE] dark:border-[#23372C] rounded-2xl bg-white dark:bg-[#111D17] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8E4] dark:divide-[#1E3127]">
          {statItems.map((item) => (
            <div key={item.label} className="p-6 space-y-1.5">
              <p className="text-xs font-medium text-[#54685C] dark:text-[#92A89A]">
                {item.label}
              </p>
              {statsLoading ? (
                <div className="h-9 w-20 rounded bg-[#EDF2EE] dark:bg-[#1A2D23]" />
              ) : (
                <p className="font-mono text-3xl font-semibold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
                  {item.value.toLocaleString('en-IN')}
                </p>
              )}
              <p className="text-xs text-[#677A6E] dark:text-[#7E9687]">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
            {t.howItWorks.title}
          </h2>
          <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-6">
          {t.howItWorks.steps.map((step) => (
            <div
              key={step.num}
              className="p-5 rounded-xl bg-white dark:bg-[#111D17] border border-[#E2E8E4] dark:border-[#1E3127] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {step.num}.
                </span>
                <h3 className="font-display text-base font-semibold text-[#0F1F16] dark:text-[#ECF3EE] leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Waste Management Awareness & Cleanliness Education */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
              {t.awareness.title}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
              {t.awareness.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => go('impact')}
            className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4 whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            View Pune Impact Analytics →
          </button>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <article className="lg:col-span-6 rounded-2xl overflow-hidden bg-white dark:bg-[#111D17] border border-[#E2E8E4] dark:border-[#1E3127] flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1F5F2] dark:bg-[#17261E]">
              <SafeEditorialImage
                src="/src/assets/images/awareness_segregation_1795530457482.jpg"
                alt="Illustration of wet and dry waste segregation into green and blue bins"
                fallbackTitle="Wet & Dry Waste Segregation"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-2.5 flex-1">
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                Source Segregation · Green & Blue Bins
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                {t.awareness.segregationTitle}
              </h3>
              <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
                {t.awareness.segregationBody}
              </p>
            </div>
          </article>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <article className="rounded-2xl overflow-hidden bg-white dark:bg-[#111D17] border border-[#E2E8E4] dark:border-[#1E3127] flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5F2] dark:bg-[#17261E]">
                <SafeEditorialImage
                  src="/src/assets/images/awareness_composting_1795530457451.jpg"
                  alt="Illustration of neighbourhood urban composting garden"
                  fallbackTitle="Urban Composting"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2 flex-1">
                <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                  Organic Recovery · 30–45 Days
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                  {t.awareness.compostingTitle}
                </h3>
                <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
                  {t.awareness.compostingBody}
                </p>
              </div>
            </article>

            <article className="rounded-2xl overflow-hidden bg-white dark:bg-[#111D17] border border-[#E2E8E4] dark:border-[#1E3127] flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5F2] dark:bg-[#17261E]">
                <SafeEditorialImage
                  src="/src/assets/images/awareness_plastic_free_1795530457011.jpg"
                  alt="Illustration of plastic-free reusable bags and clean park pathway"
                  fallbackTitle="Plastic-Free Pune"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2 flex-1">
                <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                  Plastic Reduction · River Protection
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                  {t.awareness.plasticTitle}
                </h3>
                <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
                  {t.awareness.plasticBody}
                </p>
              </div>
            </article>
          </div>
        </div>

        {/* Swachh Bharat & Practical Recycling Checklist */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-[#113120] dark:bg-[#13291D] text-white flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-emerald-300">
                Swachh Bharat Abhiyan · Clean Pune
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                {t.awareness.swachhTitle}
              </h3>
              <p className="text-sm text-emerald-100/85 leading-relaxed">
                {t.awareness.swachhBody}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => go('report')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0F1F16] hover:bg-emerald-50 font-semibold text-sm transition-colors cursor-pointer"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#E2E8E4] dark:border-[#1E3127] space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              {t.awareness.tipsTitle}
            </h3>
            <ul className="space-y-3">
              {t.awareness.tips.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 text-sm text-[#3A4D42] dark:text-[#B4C8BC] leading-relaxed"
                >
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
