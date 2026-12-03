import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TranslationStrings } from '../i18n/translations';
import type { ImpactAnalytics } from '../types';

interface CommunityImpactPageProps {
  t: TranslationStrings;
}

export function CommunityImpactPage({ t }: CommunityImpactPageProps) {
  const [data, setData] = useState<ImpactAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/public/impact')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload: ImpactAnalytics | null) => {
        if (payload) setData(payload);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex items-center justify-center text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-emerald-700" />
        Loading live Pune impact analytics...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
        Unable to load community impact statistics right now.
      </div>
    );
  }

  const participationRate =
    data.totalComplaints > 0
      ? Math.round((data.namedCitizensCount / data.totalComplaints) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
          {t.impact.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
          {t.impact.subtitle}
        </p>
      </div>

      {/* Live KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#DCE4DE] dark:border-[#23372C] rounded-2xl bg-white dark:bg-[#111D17] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8E4] dark:divide-[#1E3127]">
        <div className="p-6 space-y-1">
          <p className="text-xs font-medium text-[#5E7266] dark:text-[#849B8D]">
            Total Waste Reports
          </p>
          <p className="font-mono text-3xl font-bold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
            {data.totalComplaints}
          </p>
          <p className="text-xs text-[#677A6E] dark:text-[#7E9687]">
            {data.activeLocations} active · {data.inProgressComplaints} in progress
          </p>
        </div>

        <div className="p-6 space-y-1">
          <p className="text-xs font-medium text-[#5E7266] dark:text-[#849B8D]">
            Resolved Complaints
          </p>
          <p className="font-mono text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {data.resolvedComplaints}
          </p>
          <p className="text-xs text-[#677A6E] dark:text-[#7E9687]">
            {data.resolutionRate}% verified resolution rate
          </p>
        </div>

        <div className="p-6 space-y-1">
          <p className="text-xs font-medium text-[#5E7266] dark:text-[#849B8D]">
            {t.impact.areasCovered}
          </p>
          <p className="font-mono text-3xl font-bold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
            {data.uniqueAreasCovered}
          </p>
          <p className="text-xs text-[#677A6E] dark:text-[#7E9687]">
            Distinct Pune neighbourhoods mapped
          </p>
        </div>

        <div className="p-6 space-y-1">
          <p className="text-xs font-medium text-[#5E7266] dark:text-[#849B8D]">
            Community Participation
          </p>
          <p className="font-mono text-3xl font-bold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
            {participationRate}%
          </p>
          <p className="text-xs text-[#677A6E] dark:text-[#7E9687]">
            Named citizen contributors ({data.namedCitizensCount} reports)
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              {t.impact.monthlyChartTitle}
            </h2>
            <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
              Monthly reported waste sites compared with verified cleanups
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.monthlyProgress}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #d4dfd7',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="reported"
                  name="Reported"
                  stroke="#EA580C"
                  fill="#EA580C"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#15803D"
                  fill="#15803D"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              {t.impact.categoryChartTitle}
            </h2>
            <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
              Live count across all 9 municipal waste categories
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.byCategory}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={130}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #d4dfd7',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Reports" fill="#15803D" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Areas with Frequent Waste Complaints */}
      <section className="rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] overflow-hidden">
        <div className="p-6 border-b border-[#E2E8E4] dark:border-[#1E3127]">
          <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
            {t.impact.hotspotsTitle}
          </h2>
          <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-0.5">
            Pune neighbourhoods ranked by report volume in the live database
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8E4] dark:border-[#1E3127] text-xs text-[#5E7266] dark:text-[#849B8D]">
                <th className="py-3 px-6 font-semibold">Pune Area / Locality</th>
                <th className="py-3 px-4 font-semibold text-right">Total Reports</th>
                <th className="py-3 px-4 font-semibold text-right">Resolved</th>
                <th className="py-3 px-6 font-semibold text-right">Resolution Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E4] dark:divide-[#1E3127]">
              {data.byArea.map((row) => {
                const pct = row.count > 0 ? Math.round((row.resolved / row.count) * 100) : 0;
                return (
                  <tr
                    key={row.area}
                    className="hover:bg-[#F8FAF8] dark:hover:bg-[#15241C] transition-colors"
                  >
                    <td className="py-3.5 px-6 font-medium text-[#0F1F16] dark:text-[#ECF3EE]">
                      {row.area}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F1F16] dark:text-[#ECF3EE]">
                      {row.count}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {row.resolved}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center justify-end gap-3">
                        <div className="w-28 h-2 rounded-full bg-[#E8EFEA] dark:bg-[#1C2F24] overflow-hidden">
                          <div
                            className="h-full bg-emerald-700 dark:bg-emerald-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#4A5D52] dark:text-[#9AB0A2] w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
