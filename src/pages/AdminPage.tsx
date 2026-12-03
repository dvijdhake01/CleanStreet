import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
import { LeafletMap } from '../components/LeafletMap';
import { ComplaintStatusLabel, EmailStatusLabel } from '../components/StatusText';
import {
  WASTE_CATEGORIES,
  type AdminComplaint,
  type AdminSummary,
  type ComplaintStatus,
  type EmailLogEntry,
  type ImpactAnalytics,
} from '../types';

interface AdminPageProps {
  onDataMutated: () => void;
}

type AdminTab = 'complaints' | 'emails' | 'analytics' | 'settings';

interface AdminConfigState {
  demoMode: boolean;
  municipalEmail: string;
  generalContactEmail: string;
  smtpConfigured: boolean;
  smtpHost: string;
  smtpPort: string;
  smtpSecure?: boolean;
  starttls?: boolean;
  testEmail: string;
}

interface SmtpTestResult {
  ok: boolean;
  host?: string;
  port?: number;
  secure?: boolean;
  starttls?: boolean;
  message: string;
  varsToCheck?: string[];
}

function AdminPhotoPreview({
  complaintId,
  token,
}: {
  complaintId: string;
  token: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setLoading(true);
    setError(false);

    fetch(`/api/admin/complaints/${encodeURIComponent(complaintId)}/photo`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [complaintId, token]);

  if (loading) {
    return (
      <div className="h-48 rounded-xl bg-[#F1F5F2] dark:bg-[#15241C] flex items-center justify-center text-xs text-[#5E7266]">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        Loading photograph...
      </div>
    );
  }
  if (error || !src) {
    return (
      <div className="h-28 rounded-xl bg-[#F1F5F2] dark:bg-[#15241C] flex items-center justify-center text-xs text-[#5E7266]">
        No uploaded photograph attached to this record.
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`Waste complaint ${complaintId}`}
      className="w-full max-h-64 object-contain rounded-xl border border-[#DCE4DE] dark:border-[#23372C] bg-black/5 dark:bg-black/30"
    />
  );
}

export function AdminPage({ onDataMutated }: AdminPageProps) {
  // Keep admin token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);

  // Auth form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('complaints');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [impact, setImpact] = useState<ImpactAnalytics | null>(null);
  const [config, setConfig] = useState<AdminConfigState | null>(null);
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogEntry[]>([]);
  const [dashLoading, setDashLoading] = useState(false);

  // Filters & selection
  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selected, setSelected] = useState<AdminComplaint | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>('submitted');
  const [editPhotoApproved, setEditPhotoApproved] = useState(false);
  const [editNotes, setEditNotes] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Config editor
  const [cfgMunicipalEmail, setCfgMunicipalEmail] = useState('');
  const [cfgDemoMode, setCfgDemoMode] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<SmtpTestResult | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { needsSetup: boolean; configuredViaEnv: boolean } | null) => {
        if (data) {
          setNeedsSetup(data.needsSetup);
          setConfiguredViaEnv(data.configuredViaEnv);
        }
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const authHeaders = useCallback(
    (authToken: string) => ({
      Authorization: `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    }),
    []
  );

  const loadDashboard = useCallback(
    async (authToken: string) => {
      setDashLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQ.trim()) params.set('q', searchQ.trim());
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (categoryFilter !== 'all') params.set('category', categoryFilter);

        const [overviewRes, complaintsRes, logsRes] = await Promise.all([
          fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${authToken}` } }),
          fetch(`/api/admin/complaints?${params.toString()}`, {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
          fetch('/api/admin/email-logs', { headers: { Authorization: `Bearer ${authToken}` } }),
        ]);

        if (overviewRes.status === 401 || complaintsRes.status === 401) {
          setToken(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }

        if (overviewRes.ok) {
          const ov = await overviewRes.json();
          setSummary(ov.summary);
          setImpact(ov.impact);
          setConfig(ov.config);
          setCfgMunicipalEmail(ov.config.municipalEmail);
          setCfgDemoMode(ov.config.demoMode);
        }

        if (complaintsRes.ok) {
          const cData = (await complaintsRes.json()) as { complaints: AdminComplaint[] };
          setComplaints(cData.complaints);
          setSelected((prev) => {
            if (!prev) return cData.complaints[0] || null;
            return (
              cData.complaints.find((c) => c.complaintId === prev.complaintId) ||
              cData.complaints[0] ||
              null
            );
          });
        }

        if (logsRes.ok) {
          const lData = (await logsRes.json()) as { logs: EmailLogEntry[] };
          setEmailLogs(lData.logs);
        }
      } finally {
        setDashLoading(false);
      }
    },
    [searchQ, statusFilter, categoryFilter]
  );

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token, loadDashboard]);

  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status);
      setEditPhotoApproved(selected.photoApproved);
      setEditNotes(selected.adminNotes || '');
    }
  }, [selected]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to initialize admin password.');
        return;
      }
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Login failed.');
        if (data.needsSetup) setNeedsSetup(true);
        return;
      }
      setPassword('');
      setToken(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setSelected(null);
    setActionBanner(null);
  };

  const handleSaveComplaintUpdate = async () => {
    if (!token || !selected) return;
    setSavingEdit(true);
    setActionBanner(null);
    try {
      const res = await fetch(
        `/api/admin/complaints/${encodeURIComponent(selected.complaintId)}`,
        {
          method: 'PATCH',
          headers: authHeaders(token),
          body: JSON.stringify({
            status: editStatus,
            photoApproved: editPhotoApproved,
            adminNotes: editNotes,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setActionBanner(data.error || 'Update failed.');
        return;
      }
      setSelected(data.complaint);
      setActionBanner(`Updated ${selected.complaintId} successfully.`);
      loadDashboard(token);
      onDataMutated();
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRetryEmail = async (complaintId: string) => {
    if (!token) return;
    setRetryingEmail(true);
    setActionBanner(null);
    try {
      const res = await fetch(
        `/api/admin/complaints/${encodeURIComponent(complaintId)}/retry-email`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setActionBanner(data.error || 'Retry failed.');
        return;
      }
      setSelected(data.complaint);
      const r = data.result;
      setActionBanner(
        r.status === 'sent'
          ? `Email delivered to ${r.recipient} (Message ID: ${r.messageId}).`
          : r.status === 'demo_sandbox'
            ? `Demo Mode active: Email captured in Demo Sandbox (${r.recipient}).`
            : r.status === 'demo_sent'
              ? `Demo email sent to test inbox (${r.recipient}).`
              : `Email delivery failed: ${r.error}`
      );
      loadDashboard(token);
      onDataMutated();
    } finally {
      setRetryingEmail(false);
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/export-csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleanstreet-pune-complaints-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingConfig(true);
    setActionBanner(null);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify({
          municipalEmail: cfgMunicipalEmail.trim(),
          demoMode: cfgDemoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionBanner(data.error || 'Failed to save configuration.');
        return;
      }
      setActionBanner(
        `Saved configuration: Municipal Email = ${data.municipalEmail}, Demo Mode = ${data.demoMode ? 'ON' : 'OFF'}.`
      );
      loadDashboard(token);
      onDataMutated();
    } finally {
      setSavingConfig(false);
    }
  };

  const handleTestSmtpConnection = async () => {
    if (!token) return;
    setTestingSmtp(true);
    setSmtpTestResult(null);
    try {
      const res = await fetch('/api/admin/test-smtp', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as SmtpTestResult;
      setSmtpTestResult(data);
    } catch {
      setSmtpTestResult({
        ok: false,
        message: 'Network error while verifying SMTP connection.',
      });
    } finally {
      setTestingSmtp(false);
    }
  };

  // ---------------- AUTHENTICATION GATE ----------------
  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 flex items-center justify-center text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-emerald-700" />
        Checking administrator authentication...
      </div>
    );
  }

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              {needsSetup ? 'First-Run Admin Setup' : 'Administrator Login'}
            </h1>
            <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
              {needsSetup
                ? 'No ADMIN_PASSWORD environment secret is set yet. Create a secure administrator password now to claim the dashboard (hashed with scrypt on the server).'
                : configuredViaEnv
                  ? 'Sign in using the server-configured ADMIN_PASSWORD secret.'
                  : 'Sign in with your CleanStreet administrator password to manage complaints, moderate photographs, and inspect email logs.'}
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-900 dark:text-red-200 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={needsSetup ? handleBootstrap : handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                {needsSetup ? 'Create Administrator Password (min 8 chars)' : 'Administrator Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {needsSetup ? 'Save Password & Enter Dashboard' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------- AUTHENTICATED ADMIN DASHBOARD ----------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
            CleanStreet Operations · Authenticated Session
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
            Administrator Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#111D17] border border-[#D4DFD7] dark:border-[#24382D] text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => loadDashboard(token)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#111D17] border border-[#D4DFD7] dark:border-[#24382D] text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${dashLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900/70 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border border-[#DCE4DE] dark:border-[#23372C] rounded-2xl bg-white dark:bg-[#111D17] divide-y md:divide-y-0 md:divide-x divide-[#E2E8E4] dark:divide-[#1E3127]">
          {[
            { label: 'Total Complaints', value: summary.total, tone: '' },
            { label: "Today's Reports", value: summary.today, tone: '' },
            { label: 'Forwarded to PMC', value: summary.forwarded, tone: 'text-emerald-700 dark:text-emerald-400' },
            { label: 'Failed Emails', value: summary.failedEmails, tone: 'text-red-700 dark:text-red-400' },
            { label: 'Pending / Open', value: summary.pending, tone: 'text-amber-700 dark:text-amber-400' },
            { label: 'Resolved', value: summary.resolved, tone: 'text-emerald-800 dark:text-emerald-300' },
          ].map((kpi) => (
            <div key={kpi.label} className="p-4 space-y-1">
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">{kpi.label}</p>
              <p
                className={`font-mono text-2xl font-bold tabular-nums ${
                  kpi.tone || 'text-[#0F1F16] dark:text-[#ECF3EE]'
                }`}
              >
                {kpi.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {actionBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs sm:text-sm text-emerald-950 dark:text-emerald-200 flex items-center justify-between gap-3">
          <span>{actionBanner}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EDF2EE] dark:bg-[#15241C] border border-[#DCE4DE] dark:border-[#23372C] w-fit">
        {(
          [
            { id: 'complaints', label: 'Complaints Queue' },
            { id: 'emails', label: 'Email History' },
            { id: 'analytics', label: 'Analytics & Charts' },
            { id: 'settings', label: 'Municipal Config' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white dark:bg-[#0D1712] text-[#0F1F16] dark:text-[#ECF3EE] shadow-xs'
                : 'text-[#4A5D52] dark:text-[#9AB0A2] hover:text-[#0F1F16] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: COMPLAINTS QUEUE */}
      {activeTab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Table & Filters */}
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] overflow-hidden">
            <div className="p-4 border-b border-[#E2E8E4] dark:border-[#1E3127] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#5E7266] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search ID, area, address..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-xs text-[#0F1F16] dark:text-[#ECF3EE]"
                />
              </div>

              <select
                aria-label="Filter complaints by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-xs text-[#0F1F16] dark:text-[#ECF3EE]"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="forwarded">Forwarded to PMC</option>
                <option value="email_failed">Email Failed</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                aria-label="Filter complaints by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-xs text-[#0F1F16] dark:text-[#ECF3EE]"
              >
                <option value="all">All Categories</option>
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[#F8FAF8] dark:bg-[#0D1712] border-b border-[#E2E8E4] dark:border-[#1E3127] text-[#5E7266] dark:text-[#849B8D]">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Complaint ID</th>
                    <th className="py-2.5 px-3 font-semibold">Category & Area</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E4] dark:divide-[#1E3127]">
                  {complaints.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-[#5E7266]">
                        No complaints found for this filter.
                      </td>
                    </tr>
                  ) : (
                    complaints.map((c) => {
                      const isSel = selected?.complaintId === c.complaintId;
                      return (
                        <tr
                          key={c.complaintId}
                          onClick={() => setSelected(c)}
                          className={`cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                              : 'hover:bg-[#F8FAF8] dark:hover:bg-[#15241C]'
                          }`}
                        >
                          <td className="py-3 px-4 font-mono font-semibold text-[#0F1F16] dark:text-[#ECF3EE] whitespace-nowrap tabular-nums">
                            {c.complaintId}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-medium text-[#0F1F16] dark:text-[#ECF3EE]">
                              {c.wasteCategory}
                            </p>
                            <p className="text-[11px] text-[#5E7266] dark:text-[#849B8D]">
                              {c.area} · {c.reportedAtIst.split(',')[0]}
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            <ComplaintStatusLabel status={c.status} />
                          </td>
                          <td className="py-3 px-3">
                            <EmailStatusLabel status={c.emailStatus} />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Complaint Detail & Moderation Panel */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] p-5 sm:p-6 space-y-5">
            {!selected ? (
              <p className="text-sm text-[#5E7266] dark:text-[#849B8D] py-8 text-center">
                Select a complaint from the queue to inspect photographs, location, and status.
              </p>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#E2E8E4] dark:border-[#1E3127]">
                  <div>
                    <p className="font-mono text-base font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                      {selected.complaintId}
                    </p>
                    <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-0.5">
                      {selected.wasteCategory} · {selected.reportedAtIst}
                    </p>
                  </div>
                  <ComplaintStatusLabel status={selected.status} />
                </div>

                {/* Photo Preview + Moderation */}
                {selected.photoFilename ? (
                  <div className="space-y-2.5">
                    <AdminPhotoPreview complaintId={selected.complaintId} token={token} />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5E7266] dark:text-[#849B8D]">
                        Public Map Visibility:
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditPhotoApproved((p) => !p)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border cursor-pointer ${
                          editPhotoApproved
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                            : 'bg-[#F8FAF8] dark:bg-[#0D1712] border-[#D4DFD7] dark:border-[#24382D] text-[#4A5D52] dark:text-[#9AB0A2]'
                        }`}
                      >
                        {editPhotoApproved ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Approved Publicly
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hidden (Pending Review)
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                    Sample seed record (no citizen photograph uploaded).
                  </p>
                )}

                <div className="space-y-2 text-xs">
                  <p className="text-[#0F1F16] dark:text-[#ECF3EE] text-sm leading-relaxed">
                    {selected.description}
                  </p>
                  <p className="text-[#4A5D52] dark:text-[#9AB0A2]">
                    <strong>Address:</strong> {selected.address}
                  </p>
                  <p className="text-[#4A5D52] dark:text-[#9AB0A2]">
                    <strong>Citizen (Private):</strong> {selected.citizenName || 'Anonymous'}
                    {selected.citizenEmail ? ` · ${selected.citizenEmail}` : ''}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-[#5E7266] dark:text-[#849B8D]">
                      {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}
                    </span>
                    <a
                      href={selected.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      Google Maps
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <LeafletMap
                  mode="readonly"
                  latitude={selected.latitude}
                  longitude={selected.longitude}
                  status={selected.status}
                  heightClass="h-[190px]"
                />

                {/* Email Delivery Box + Retry */}
                <div className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
                      Email Delivery ({selected.emailAttempts} attempt
                      {selected.emailAttempts === 1 ? '' : 's'})
                    </span>
                    <EmailStatusLabel status={selected.emailStatus} />
                  </div>
                  {selected.emailError && (
                    <p className="text-red-700 dark:text-red-400 font-mono text-[11px] break-all">
                      Error: {selected.emailError}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={retryingEmail}
                    onClick={() => handleRetryEmail(selected.complaintId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#15241C] border border-[#D4DFD7] dark:border-[#24382D] font-semibold text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#1C2F24] disabled:opacity-60 cursor-pointer"
                  >
                    {retryingEmail ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    {selected.emailStatus === 'failed' ? 'Retry Failed Email' : 'Dispatch / Test Email'}
                  </button>
                </div>

                {/* Status Update Controls */}
                <div className="space-y-3 pt-2 border-t border-[#E2E8E4] dark:border-[#1E3127]">
                  <div>
                    <label
                      htmlFor="admin-status-select"
                      className="block text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] mb-1"
                    >
                      Verified Complaint Status
                    </label>
                    <select
                      id="admin-status-select"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
                    >
                      <option value="submitted">Complaint Submitted</option>
                      {selected.emailStatus === 'sent' && (
                        <option value="forwarded">Forwarded to PMC</option>
                      )}
                      <option value="in_progress">In Progress (Verified)</option>
                      <option value="resolved">Resolved (Verified)</option>
                      {selected.emailStatus === 'failed' && (
                        <option value="email_failed">Email Failed</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-notes"
                      className="block text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] mb-1"
                    >
                      Public Verification Note (visible on Tracker)
                    </label>
                    <textarea
                      id="admin-notes"
                      rows={2}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="e.g. Cleared by ward sanitation crew on morning round."
                      className="w-full px-3 py-2 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-xs text-[#0F1F16] dark:text-[#ECF3EE]"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={handleSaveComplaintUpdate}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {savingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Changes & Moderation
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EMAIL HISTORY */}
      {activeTab === 'emails' && (
        <div className="rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] overflow-hidden">
          <div className="p-5 border-b border-[#E2E8E4] dark:border-[#1E3127] flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                Automated Email History & Audit Log
              </h2>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                Every SMTP dispatch attempt, Demo Sandbox record, and provider error logged by SQLite
              </p>
            </div>
            <span className="font-mono text-xs text-[#5E7266] tabular-nums">
              {emailLogs.length} entries
            </span>
          </div>

          <div className="divide-y divide-[#E2E8E4] dark:divide-[#1E3127]">
            {emailLogs.map((log) => (
              <div key={log.id} className="p-5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span className="font-mono font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                      {log.complaintId}
                    </span>
                    <span className="text-[#5E7266] dark:text-[#849B8D]">→</span>
                    <span className="font-mono text-[#0F1F16] dark:text-[#ECF3EE]">
                      {log.recipient}
                    </span>
                    <span className="text-[#5E7266] dark:text-[#849B8D]">
                      · Attempt #{log.attemptNumber} ·{' '}
                      {log.hasAttachment ? 'Photo attached' : 'No attachment'}
                    </span>
                  </div>
                  <EmailStatusLabel status={log.status} />
                </div>

                <p className="font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">{log.subject}</p>

                {log.providerMessageId && (
                  <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    SMTP Message ID: {log.providerMessageId}
                  </p>
                )}

                {log.errorMessage && (
                  <p className="font-mono text-[11px] text-red-700 dark:text-red-400">
                    Error: {log.errorMessage}
                  </p>
                )}

                <details className="pt-1">
                  <summary className="cursor-pointer text-emerald-700 dark:text-emerald-400 font-medium">
                    Inspect generated email body
                  </summary>
                  <pre className="mt-2 p-3 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127] whitespace-pre-wrap font-mono text-[11px] text-[#35493E] dark:text-[#B4C8BC] overflow-x-auto">
                    {log.bodyPreview}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ANALYTICS & CHARTS */}
      {activeTab === 'analytics' && impact && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              Waste Category Analytics
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={impact.byCategory} layout="vertical" margin={{ left: 12, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="category" width={135} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Complaints" fill="#15803D" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              Monthly Complaint Volume
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={impact.monthlyProgress} margin={{ left: -12, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="reported"
                    name="Reported"
                    stroke="#EA580C"
                    fill="#EA580C"
                    fillOpacity={0.14}
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#15803D"
                    fill="#15803D"
                    fillOpacity={0.22}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MUNICIPAL EMAIL & DEMO MODE SETTINGS */}
      {activeTab === 'settings' && config && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveConfig}
            className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                Secure Municipal Email Configuration
              </h2>
            </div>

            <div>
              <label
                htmlFor="cfg-municipal-email"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                Municipal Complaint Recipient Email
              </label>
              <input
                id="cfg-municipal-email"
                type="email"
                required
                value={cfgMunicipalEmail}
                onChange={(e) => setCfgMunicipalEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] font-mono text-sm text-[#0F1F16] dark:text-[#ECF3EE]"
              />
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-1">
                Default PMC complaint recipient: feedback@punecorporation.org. Citizens cannot
                override this address.
              </p>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127] cursor-pointer">
              <input
                type="checkbox"
                checked={cfgDemoMode}
                onChange={(e) => setCfgDemoMode(e.target.checked)}
                className="mt-1 w-4 h-4 accent-emerald-700 shrink-0"
              />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
                  Enable Demo Mode (Recommended during College Presentations)
                </p>
                <p className="text-xs text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
                  When checked, CleanStreet never emails Pune Municipal Corporation. Uncheck only
                  after configuring valid SMTP credentials in server environment variables.
                </p>
              </div>
            </label>

            {!cfgDemoMode && !config.smtpConfigured && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-950 dark:text-amber-200">
                Warning: Live Mode is selected, but SMTP_USER / SMTP_PASS are not configured on the
                server yet. Outgoing emails will honestly record as &ldquo;Email Failed&rdquo; until
                valid SMTP credentials are added to server environment variables.
              </div>
            )}

            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {savingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Configuration
            </button>
          </form>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4 text-xs">
            <h3 className="font-display text-base font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
              Backend SMTP Environment Status
            </h3>
            <dl className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8E4] dark:border-[#1E3127]">
                <dt className="text-[#5E7266] dark:text-[#849B8D]">SMTP Credentials</dt>
                <dd className="font-semibold flex items-center gap-1.5">
                  {config.smtpConfigured ? (
                    <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Configured
                    </span>
                  ) : (
                    <span className="text-amber-700 dark:text-amber-400">Not Configured</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8E4] dark:border-[#1E3127]">
                <dt className="text-[#5E7266] dark:text-[#849B8D]">SMTP Host / Port</dt>
                <dd className="font-mono text-[#0F1F16] dark:text-[#ECF3EE]">
                  {config.smtpHost}:{config.smtpPort} ({config.starttls ? 'STARTTLS' : 'TLS'})
                </dd>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8E4] dark:border-[#1E3127]">
                <dt className="text-[#5E7266] dark:text-[#849B8D]">Demo Test Inbox</dt>
                <dd className="font-mono text-[#0F1F16] dark:text-[#ECF3EE]">
                  {config.testEmail || 'Demo Sandbox (SQLite)'}
                </dd>
              </div>
            </dl>

            <div className="pt-1 space-y-3">
              <button
                type="button"
                disabled={testingSmtp}
                onClick={handleTestSmtpConnection}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1F5F2] hover:bg-[#E4ECE6] dark:bg-[#17261E] dark:hover:bg-[#1F3429] border border-[#D4DFD7] dark:border-[#24382D] text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {testingSmtp ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Mail className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                )}
                {testingSmtp ? 'Verifying SMTP Connection...' : 'Test SMTP Connection'}
              </button>

              {smtpTestResult && (
                <div
                  role="status"
                  className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                    smtpTestResult.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-950 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-950 dark:text-red-200'
                  }`}
                >
                  <p className="font-semibold flex items-center gap-1.5">
                    {smtpTestResult.ok ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        SMTP Authentication Succeeded
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                        SMTP Verification Failed
                      </>
                    )}
                  </p>
                  <p className="leading-relaxed">{smtpTestResult.message}</p>
                  {!smtpTestResult.ok &&
                    smtpTestResult.varsToCheck &&
                    smtpTestResult.varsToCheck.length > 0 && (
                      <p className="font-mono text-[11px] pt-1">
                        Environment variables to check:{' '}
                        <strong>{smtpTestResult.varsToCheck.join(', ')}</strong>
                      </p>
                    )}
                </div>
              )}
            </div>

            <p className="text-[#5E7266] dark:text-[#849B8D] leading-relaxed">
              For security, SMTP passwords and Google App Passwords are stored exclusively in
              server-side environment variables (<span className="font-mono">.env</span> or Secrets
              panel) and are never displayed or edited in the browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
