import { ExternalLink, Flame, Loader2, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { LeafletMap } from '../components/LeafletMap';
import { ComplaintStatusLabel } from '../components/StatusText';
import type { TranslationStrings } from '../i18n/translations';
import { WASTE_CATEGORIES, type PublicMapComplaint } from '../types';

interface LiveMapPageProps {
  onSelectTrack: (complaintId: string) => void;
  t: TranslationStrings;
}

export function LiveMapPage({ onSelectTrack, t }: LiveMapPageProps) {
  const [complaints, setComplaints] = useState<PublicMapComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (status !== 'all') params.set('status', status);
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);

      const res = await fetch(`/api/public/map?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { complaints: PublicMapComplaint[] };
        setComplaints(data.complaints);
      }
    } finally {
      setLoading(false);
    }
  }, [category, status, dateFrom, dateTo]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const resetFilters = () => {
    setCategory('all');
    setStatus('all');
    setDateFrom('');
    setDateTo('');
    setSelectedId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
            {t.map.title}
          </h1>
          <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2]">
            {t.map.subtitle}
          </p>
        </div>

        {/* Marker Legend */}
        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#3A4D42] dark:text-[#B4C8BC]">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
            {t.map.reported}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-600 inline-block" />
            {t.map.inProgress}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-700 inline-block" />
            {t.map.resolved}
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            aria-label="Filter by waste category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
          >
            <option value="all">{t.map.allCategories}</option>
            {WASTE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by complaint status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
          >
            <option value="all">{t.map.allStatuses}</option>
            <option value="reported">{t.map.reported}</option>
            <option value="in_progress">{t.map.inProgress}</option>
            <option value="resolved">{t.map.resolved}</option>
          </select>

          <input
            type="date"
            aria-label="From date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
          />

          <input
            type="date"
            aria-label="To date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHotspots((prev) => !prev)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                showHotspots
                  ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-800 text-orange-800 dark:text-orange-300'
                  : 'bg-[#F8FAF8] dark:bg-[#0D1712] border-[#D4DFD7] dark:border-[#24382D] text-[#3A4D42] dark:text-[#B4C8BC]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              Hotspots {showHotspots ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={resetFilters}
              aria-label="Reset filters"
              className="p-2.5 rounded-lg border border-[#D4DFD7] dark:border-[#24382D] text-[#4A5D52] dark:text-[#9AB0A2] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">{t.map.privacyNotice}</p>
      </div>

      {/* Interactive Map + Synchronized Report Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <LeafletMap
            mode="public"
            complaints={complaints}
            showHotspots={showHotspots}
            selectedId={selectedId}
            onSelectComplaint={(c) => setSelectedId(c.complaintId)}
            heightClass="h-[540px]"
          />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] overflow-hidden flex flex-col max-h-[540px]">
          <div className="px-4 py-3.5 border-b border-[#E2E8E4] dark:border-[#1E3127] flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              Reported Locations
            </h2>
            <span className="font-mono text-xs text-[#5E7266] dark:text-[#849B8D] tabular-nums">
              {complaints.length} shown
            </span>
          </div>

          <div className="overflow-y-auto divide-y divide-[#E2E8E4] dark:divide-[#1E3127]">
            {loading ? (
              <div className="p-8 flex items-center justify-center text-sm text-[#5E7266]">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Loading Pune map data...
              </div>
            ) : complaints.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5E7266] dark:text-[#849B8D]">
                No complaints match the current filters.
              </div>
            ) : (
              complaints.map((c) => {
                const active = selectedId === c.complaintId;
                return (
                  <div
                    key={c.complaintId}
                    onClick={() => setSelectedId(c.complaintId)}
                    className={`p-4 space-y-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                        : 'hover:bg-[#F8FAF8] dark:hover:bg-[#15241C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
                        {c.complaintId}
                      </span>
                      <ComplaintStatusLabel status={c.status} />
                    </div>
                    <p className="text-sm font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
                      {t.categories[c.wasteCategory]} · {c.area}
                    </p>
                    <p className="text-xs text-[#4A5D52] dark:text-[#9AB0A2] line-clamp-2">
                      {c.description}
                    </p>
                    <div className="pt-1 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTrack(c.complaintId);
                        }}
                        className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        Track Details
                      </button>
                      <a
                        href={c.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[#5E7266] dark:text-[#849B8D] hover:text-emerald-700 dark:hover:text-emerald-400"
                      >
                        Google Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
