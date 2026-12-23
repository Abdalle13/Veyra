import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { apiClient } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import { Button } from '../components/Button';
import { Dialog } from '../components/Dialog';
import { EmptyState } from '../components/EmptyState';
import { Skeleton } from '../components/Skeleton';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
  Search,
  FileWarning,
  ClipboardList,
  Clock,
  Shield,
} from 'lucide-react';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);

  const [reports, setReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'audit'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'open' | 'resolved' | 'dismissed'
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Direct action modal state
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState('suspend_user');
  const [targetType, setTargetType] = useState('user');
  const [targetId, setTargetId] = useState('');
  const [actionReason, setActionReason] = useState('');
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  // 1. Verify admin privilege
  useEffect(() => {
    async function checkAdmin() {
      if (!user || !isSupabaseConfigured()) {
        setIsCheckingAdmin(false);
        return;
      }

      try {
        const { data, error: adminErr } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', user.id)
          .maybeSingle();

        setIsAdmin(Boolean(data && !adminErr));
      } catch {
        setIsAdmin(false);
      } finally {
        setIsCheckingAdmin(false);
      }
    }

    checkAdmin();
  }, [user]);

  // 2. Fetch reports and audit logs
  const fetchReports = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    setError(null);

    try {
      // First try via server endpoint
      const response = await apiClient('/moderation/reports').catch(() => null);
      if (response?.reports) {
        setReports(response.reports);
      } else {
        // Fallback to direct Supabase query
        const { data, error: repErr } = await supabase
          .from('reports')
          .select(`
            id,
            reporter_id,
            target_type,
            target_id,
            reason,
            details,
            status,
            created_at,
            reporter:profiles!reporter_id (
              id,
              username,
              display_name,
              avatar_url
            )
          `)
          .order('created_at', { ascending: false })
          .limit(50);

        if (repErr) throw repErr;
        setReports(data || []);
      }

      // Fetch audit logs
      const { data: logs } = await supabase
        .from('moderation_actions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);

      setAuditLogs(logs || []);
    } catch (err) {
      setError(err.message || 'Could not load moderation reports.');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      fetchReports();
    }
  }, [isAdmin, fetchReports]);

  // 3. Resolve / dismiss report
  const handleUpdateReportStatus = async (reportId, newStatus) => {
    try {
      await apiClient(`/moderation/reports/${reportId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: newStatus }),
      }).catch(async () => {
        // Fallback to direct Supabase update
        await supabase
          .from('reports')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', reportId);
      });

      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      setError(err.message || 'Failed to update report status.');
    }
  };

  // 4. Execute moderation action
  const handleExecuteAction = async (e) => {
    e.preventDefault();
    if (!targetId.trim() || !actionReason.trim()) return;

    setIsExecutingAction(true);
    setError(null);
    setActionSuccess(null);

    try {
      await apiClient('/moderation/action', {
        method: 'POST',
        body: JSON.stringify({
          action: actionType,
          targetType,
          targetId: targetId.trim(),
          reason: actionReason.trim(),
        }),
      });

      setActionSuccess(`Action '${actionType}' applied to ${targetType} successfully.`);
      setActionModalOpen(false);
      setTargetId('');
      setActionReason('');
      fetchReports();
    } catch (err) {
      setError(err.message || 'Could not execute moderation action.');
    } finally {
      setIsExecutingAction(false);
    }
  };

  if (isCheckingAdmin) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-xs text-secondary">
        Verifying administrator credentials...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <EmptyState
          icon={ShieldAlert}
          title="Access Restricted"
          description="This section is restricted exclusively to authorized platform administrators."
        />
      </div>
    );
  }

  const openReports = reports.filter((r) => r.status === 'open');
  const resolvedReports = reports.filter((r) => r.status === 'resolved');
  const dismissedReports = reports.filter((r) => r.status === 'dismissed');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredReports = reports.filter((report) => {
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    const reason = (report.reason || '').toLowerCase();
    const details = (report.details || '').toLowerCase();
    const target = (report.target_id || '').toLowerCase();
    const reporter = (report.reporter?.username || '').toLowerCase();
    return (
      reason.includes(normalizedQuery) ||
      details.includes(normalizedQuery) ||
      target.includes(normalizedQuery) ||
      reporter.includes(normalizedQuery)
    );
  });

  const filteredAuditLogs = auditLogs.filter((log) => {
    if (!normalizedQuery) return true;
    const action = (log.action || '').toLowerCase();
    const reason = (log.reason || '').toLowerCase();
    const target = (log.target_id || '').toLowerCase();
    const targetT = (log.target_type || '').toLowerCase();
    return (
      action.includes(normalizedQuery) ||
      reason.includes(normalizedQuery) ||
      target.includes(normalizedQuery) ||
      targetT.includes(normalizedQuery)
    );
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
      {/* Top Dashboard Bar */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Link
                to="/feed"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-page px-2.5 py-1 text-xs font-medium text-secondary hover:text-primary hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Feed</span>
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                <Shield className="w-3 h-3" />
                Admin
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-primary pt-1">
              Veyra Admin Dashboard
            </h1>
            <p className="text-xs text-secondary">
              Monitor user reports, moderate content or accounts, and review platform audit logs.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchReports}
              className="gap-1.5 text-xs"
              disabled={isLoading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setActionModalOpen(true)}
              className="text-xs"
            >
              New Moderation Action
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      {actionSuccess && (
        <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-600 dark:text-emerald-400">
          {actionSuccess}
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="rounded-2xl border border-border bg-surface p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-secondary">Open Reports</p>
            <p className="text-2xl font-bold text-primary mt-1">{openReports.length}</p>
            <p className="text-[11px] text-secondary mt-1">Needs review</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-secondary">Resolved Cases</p>
            <p className="text-2xl font-bold text-primary mt-1">{resolvedReports.length}</p>
            <p className="text-[11px] text-secondary mt-1">{dismissedReports.length} dismissed</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-secondary">Total Reports</p>
            <p className="text-2xl font-bold text-primary mt-1">{reports.length}</p>
            <p className="text-[11px] text-secondary mt-1">All time queue</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
            <FileWarning className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-secondary">Audit Actions</p>
            <p className="text-2xl font-bold text-primary mt-1">{auditLogs.length}</p>
            <p className="text-[11px] text-secondary mt-1">Logged operations</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-neutral-500/10 text-primary flex items-center justify-center shrink-0">
            <ClipboardList className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Dashboard Workspace */}
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {/* Tabs + Search Bar */}
        <div className="border-b border-border px-4 sm:px-5 pt-3 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <nav className="flex items-center gap-2" aria-label="Moderation sections">
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'reports'
                  ? 'bg-accent text-white'
                  : 'text-secondary hover:text-primary hover:bg-page'
              }`}
            >
              Reports Queue ({openReports.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'audit'
                  ? 'bg-accent text-white'
                  : 'text-secondary hover:text-primary hover:bg-page'
              }`}
            >
              Audit Trail ({auditLogs.length})
            </button>
          </nav>

          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'reports'
                  ? 'Search reason, target ID, @user...'
                  : 'Search action, target ID, reason...'
              }
              className="w-full rounded-lg border border-border bg-page pl-8 pr-3 py-1.5 text-xs text-primary placeholder:text-secondary focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Status Filter Pills for Reports */}
        {activeTab === 'reports' && (
          <div className="border-b border-border bg-page/50 px-4 sm:px-5 py-2.5 flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All (${reports.length})` },
              { id: 'open', label: `Open (${openReports.length})` },
              { id: 'resolved', label: `Resolved (${resolvedReports.length})` },
              { id: 'dismissed', label: `Dismissed (${dismissedReports.length})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                  statusFilter === pill.id
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border bg-surface text-secondary hover:text-primary'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        )}

        {/* Content Area */}
        <div className="p-4 sm:p-5">
          {isLoading && reports.length === 0 && auditLogs.length === 0 ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : activeTab === 'reports' ? (
            <div className="space-y-3">
              {filteredReports.length === 0 ? (
                <EmptyState
                  icon={CheckCircle}
                  title={reports.length === 0 ? 'Reports queue clear' : 'No matching reports'}
                  description={
                    reports.length === 0
                      ? 'No user reports currently pending moderation review.'
                      : 'Try clearing your search or selecting a different status filter.'
                  }
                />
              ) : (
                filteredReports.map((report) => {
                  const isResolved = report.status === 'resolved';

                  return (
                    <div
                      key={report.id}
                      className="rounded-xl border border-border bg-page/40 p-4 space-y-3 text-xs hover:border-border/80 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded-md bg-surface border border-border px-2 py-0.5 text-[11px] font-semibold text-primary capitalize">
                              {report.target_type}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                report.status === 'open'
                                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                  : isResolved
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-surface text-secondary border border-border'
                              }`}
                            >
                              {report.status}
                            </span>
                            <span className="text-[11px] text-secondary">
                              {new Date(report.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-secondary text-[11px]">
                            Target ID:{' '}
                            <code className="font-mono text-primary bg-surface px-1.5 py-0.5 rounded border border-border/60">
                              {report.target_id}
                            </code>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {report.status === 'open' && (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                className="text-xs h-7 px-2.5"
                                onClick={() => {
                                  setActionType(
                                    report.target_type === 'user' ? 'suspend_user' : 'hide_post'
                                  );
                                  setTargetType(report.target_type);
                                  setTargetId(report.target_id);
                                  setActionReason(`Violation: ${report.reason}`);
                                  setActionModalOpen(true);
                                }}
                              >
                                Take Action
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs h-7 px-2.5"
                                onClick={() => handleUpdateReportStatus(report.id, 'resolved')}
                              >
                                Resolve
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs h-7 px-2.5 text-secondary"
                                onClick={() => handleUpdateReportStatus(report.id, 'dismissed')}
                              >
                                Dismiss
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="rounded-lg bg-surface p-3 border border-border/70">
                        <p className="font-semibold text-primary">Reason: {report.reason}</p>
                        {report.details && (
                          <p className="text-secondary mt-1 whitespace-pre-wrap leading-relaxed">
                            {report.details}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-secondary">
                        <span>
                          Reported by:{' '}
                          <span className="font-medium text-primary">
                            @{report.reporter?.username || 'member'}
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Audit Trail */
            <div className="space-y-2.5">
              {filteredAuditLogs.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title={auditLogs.length === 0 ? 'No audit actions recorded' : 'No matching audit logs'}
                  description={
                    auditLogs.length === 0
                      ? 'All moderation actions executed by administrators will be tracked here.'
                      : 'Try adjusting your search query.'
                  }
                />
              ) : (
                filteredAuditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-border bg-page/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-surface border border-border px-2 py-0.5 font-semibold text-primary font-mono text-[11px]">
                          {log.action}
                        </span>
                        <span className="text-secondary capitalize text-[11px]">
                          {log.target_type}
                        </span>
                        <span className="text-secondary">&middot;</span>
                        <code className="font-mono text-[11px] text-secondary">{log.target_id}</code>
                      </div>
                      <p className="text-primary text-xs">Reason: {log.reason}</p>
                    </div>

                    <div className="sm:text-right text-[11px] text-secondary shrink-0">
                      <p>{new Date(log.created_at).toLocaleDateString()}</p>
                      <p>{new Date(log.created_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Modal */}
      <Dialog
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title="Execute Moderation Action"
        description="Enforce platform policies. All operations are logged to the audit trail."
      >
        <form onSubmit={handleExecuteAction} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-secondary mb-1">Action</label>
            <select
              value={actionType}
              onChange={(e) => {
                const val = e.target.value;
                setActionType(val);
                if (val.includes('user')) setTargetType('user');
                if (val.includes('post')) setTargetType('post');
              }}
              className="w-full rounded-lg border border-border bg-page px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none"
            >
              <option value="suspend_user">Suspend User Account</option>
              <option value="reactivate_user">Reactivate User Account</option>
              <option value="hide_post">Hide Post</option>
              <option value="restore_post">Restore Post</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1">Target ID (UUID)</label>
            <input
              type="text"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
              required
              className="w-full rounded-lg border border-border bg-page px-3 py-2 text-xs font-mono text-primary focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1">
              Reason (Required for audit log)
            </label>
            <input
              type="text"
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              placeholder="e.g. Terms violation - repeated spam"
              required
              className="w-full rounded-lg border border-border bg-page px-3 py-2 text-xs text-primary focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActionModalOpen(false)}
              disabled={isExecutingAction}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              disabled={isExecutingAction}
              isLoading={isExecutingAction}
            >
              Confirm and apply
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

