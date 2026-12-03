import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MailCheck,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { LeafletMap } from '../components/LeafletMap';
import { ComplaintStatusLabel, EmailStatusLabel } from '../components/StatusText';
import type { TranslationStrings } from '../i18n/translations';
import type { PublicMapComplaint, TrackedComplaint } from '../types';

interface TrackComplaintPageProps {
  initialComplaintId: string;
  t: TranslationStrings;
}

export function TrackComplaintPage({ initialComplaintId, t }: TrackComplaintPageProps) {
  const [queryId, setQueryId] = useState(initialComplaintId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complaint, setComplaint] = useState<TrackedComplaint | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const searchComplaint = useCallback(async (rawId: string) => {
    const cleanId = rawId.trim().toUpperCase();
    if (!cleanId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/complaints/track/${encodeURIComponent(cleanId)}`);
      const data = await res.json();
      if (!res.ok) {
        setComplaint(null);
        setError(data.error || 'Complaint not found.');
        return;
      }
      setComplaint(data as TrackedComplaint);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialComplaintId) {
      setQueryId(initialComplaintId);
      searchComplaint(initialComplaintId);
    }
  }, [initialComplaintId, searchComplaint]);

  useEffect(() => {
    fetch('/api/public/map')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { complaints?: PublicMapComplaint[] } | null) => {
        if (data?.complaints) {
          setRecentIds(data.complaints.slice(0, 4).map((c) => c.complaintId));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchComplaint(queryId);
  };

  // Build transparent 6-status timeline
  const buildTimeline = (c: TrackedComplaint) => {
    const isForwarded = c.emailStatus === 'sent' || c.status === 'forwarded';
    const isFailed = c.emailStatus === 'failed' || c.status === 'email_failed';
    const isPending = c.emailStatus === 'pending' || c.status === 'email_pending';
    const isDemo = c.emailStatus === 'demo_sandbox' || c.emailStatus === 'demo_sent';
    const isInProgress = c.status === 'in_progress' || c.status === 'resolved';
    const isResolved = c.status === 'resolved';

    return [
      {
        key: 'submitted',
        label: t.track.statuses.submitted,
        state: 'done' as const,
        detail: `Recorded in database on ${c.reportedAtIst}`,
        icon: CheckCircle2,
      },
      {
        key: 'email_pending',
        label: t.track.statuses.email_pending,
        state: isPending ? ('current' as const) : ('done' as const),
        detail: isPending
          ? 'Preparing automated email with photograph and location.'
          : isDemo
            ? 'Processed under Demo Mode (not dispatched to PMC).'
            : 'Automated email payload prepared by backend.',
        icon: Clock,
      },
      {
        key: 'forwarded',
        label: t.track.statuses.forwarded,
        state: isForwarded ? ('done' as const) : ('upcoming' as const),
        detail: isForwarded
          ? 'Accepted by Pune Municipal Corporation mail server.'
          : isDemo
            ? 'Paused in Demo Mode. Live forwarding activates when DEMO_MODE=false.'
            : 'Pending successful SMTP acceptance.',
        icon: MailCheck,
      },
      {
        key: 'email_failed',
        label: t.track.statuses.email_failed,
        state: isFailed ? ('error' as const) : ('skipped' as const),
        detail: isFailed
          ? 'Automatic email delivery failed. Saved for administrator retry.'
          : 'No delivery errors.',
        icon: ShieldAlert,
      },
      {
        key: 'in_progress',
        label: t.track.statuses.in_progress,
        state: isResolved ? ('done' as const) : isInProgress ? ('current' as const) : ('upcoming' as const),
        detail: isInProgress
          ? 'Marked In Progress by an authorized administrator based on verified update.'
          : 'Awaiting verified municipal field update.',
        icon: Wrench,
      },
      {
        key: 'resolved',
        label: t.track.statuses.resolved,
        state: isResolved ? ('done' as const) : ('upcoming' as const),
        detail: isResolved
          ? 'Marked Resolved by an authorized administrator.'
          : 'Not yet confirmed resolved.',
        icon: CheckCircle2,
      },
    ];
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
          {t.track.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
          {t.track.subtitle}
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5E7266] dark:text-[#849B8D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder={t.track.placeholder}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] font-mono text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {t.track.searchBtn}
          </button>
        </div>

        {recentIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E7266] dark:text-[#849B8D]">
            <span>Recent Pune IDs:</span>
            {recentIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setQueryId(id);
                  searchComplaint(id);
                }}
                className="font-mono text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {id}
              </button>
            ))}
          </div>
        )}
      </form>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-900 dark:text-red-200 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {complaint && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Details & Map */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E2E8E4] dark:border-[#1E3127]">
                <div>
                  <p className="font-mono text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums">
                    {complaint.complaintId}
                  </p>
                  <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-0.5">
                    {complaint.wasteCategory} · {complaint.area} · {complaint.reportedAtIst}
                  </p>
                </div>
                <ComplaintStatusLabel status={complaint.status} />
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#5E7266] dark:text-[#849B8D]">
                  Description
                </h3>
                <p className="text-sm text-[#1F3127] dark:text-[#D1E0D6] leading-relaxed">
                  {complaint.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Location Address</p>
                  <p className="text-[#0F1F16] dark:text-[#ECF3EE] mt-0.5">{complaint.address}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Email Status</p>
                  <div className="mt-1">
                    <EmailStatusLabel status={complaint.emailStatus} />
                  </div>
                  <a
                    href={complaint.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline mt-2"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {complaint.adminNotes && (
                <div className="p-4 rounded-xl bg-[#F4F8F5] dark:bg-[#15241C] border border-[#DCE4DE] dark:border-[#23372C] space-y-1">
                  <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                    Verified Administrator Update
                  </p>
                  <p className="text-sm text-[#1F3127] dark:text-[#D1E0D6]">
                    {complaint.adminNotes}
                  </p>
                </div>
              )}

              {complaint.photoUrl ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#5E7266] dark:text-[#849B8D]">
                    Submitted Photograph (Moderator Approved)
                  </p>
                  <img
                    src={complaint.photoUrl}
                    alt={complaint.wasteCategory}
                    className="w-full max-h-72 object-cover rounded-xl border border-[#DCE4DE] dark:border-[#23372C]"
                  />
                </div>
              ) : complaint.hasPhoto ? (
                <p className="text-xs text-[#5E7266] dark:text-[#849B8D] italic">
                  An uploaded photograph is attached to this complaint and is awaiting administrator
                  moderation before appearing publicly.
                </p>
              ) : null}

              <LeafletMap
                mode="readonly"
                latitude={complaint.latitude}
                longitude={complaint.longitude}
                status={complaint.status}
                heightClass="h-[240px]"
              />
            </div>
          </div>

          {/* Right: 6-Status Visual Progress Timeline */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              {t.track.timelineTitle}
            </h2>

            <ol className="space-y-4">
              {buildTimeline(complaint).map((step, idx, arr) => {
                const Icon = step.icon;
                const isLast = idx === arr.length - 1;
                const circleStyle =
                  step.state === 'done'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : step.state === 'current'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : step.state === 'error'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-[#F1F5F2] dark:bg-[#15241C] text-[#7D9185] border-[#D4DFD7] dark:border-[#24382D]';

                return (
                  <li key={step.key} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-4 top-8 -bottom-4 w-px bg-[#DCE4DE] dark:bg-[#23372C]"
                      />
                    )}
                    <div
                      className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10 ${circleStyle}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="pb-2 space-y-0.5">
                      <p
                        className={`text-sm font-semibold ${
                          step.state === 'upcoming' || step.state === 'skipped'
                            ? 'text-[#6A7E72] dark:text-[#7F9788]'
                            : 'text-[#0F1F16] dark:text-[#ECF3EE]'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-[#5E7266] dark:text-[#849B8D] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
