import {
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { authDownload, authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import type {
  AdminUserRow,
  AuditLogEntry,
  UserProfile,
  UserRole,
} from '../types/medquest.ts';

interface AdminPortalViewProps {
  currentUser: UserProfile;
  onUserUpdated: () => void;
}

export function AdminPortalView({
  currentUser,
  onUserUpdated,
}: AdminPortalViewProps) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'users' | 'export' | 'audit'>('users');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);

  const [exportSplit, setExportSplit] = useState<'all' | 'train' | 'test'>('all');
  const [testWilayas, setTestWilayas] = useState('');
  const [includeDemoExport, setIncludeDemoExport] = useState(false);
  const [exportBusy, setExportBusy] = useState<'jsonl' | 'csv' | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, logsRes] = await Promise.all([
        authFetch('/api/admin/users'),
        authFetch('/api/admin/audit-logs'),
      ]);
      const [usersJson, logsJson] = await Promise.all([
        usersRes.json(),
        logsRes.json(),
      ]);

      if (!usersRes.ok) {
        throw new Error(usersJson.error || 'Failed to load user directory.');
      }
      if (!logsRes.ok) {
        throw new Error(logsJson.error || 'Failed to load audit logs.');
      }

      setUsers(usersJson.users ?? []);
      setLogs(logsJson.logs ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load admin data.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifyDoctor = async (
    targetId: number,
    decision: 'verified' | 'rejected',
  ) => {
    setBusyId(targetId);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/users/${targetId}/verify`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          notes:
            decision === 'verified'
              ? 'Credentials verified by platform administrator.'
              : 'Physician verification declined by administrator.',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Verification update failed.');
      }
      setStatusMsg(
        decision === 'verified'
          ? t.admin.verifiedPhysician
          : t.admin.declined,
      );
      await loadData();
      onUserUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (targetId: number, role: UserRole) => {
    setBusyId(targetId);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/users/${targetId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Role update failed.');
      }
      setStatusMsg(`#${targetId} → ${role}`);
      await loadData();
      onUserUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDemo = async () => {
    setDemoBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/demo/seed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to seed demo data.');
      setStatusMsg(
        data.alreadyPresent
          ? t.admin.loadDemo
          : `${data.seededCount} · ${t.explorer.demoTag}`,
      );
      await loadData();
      onUserUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load samples.');
    } finally {
      setDemoBusy(false);
    }
  };

  const handleClearDemo = async () => {
    setDemoBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/demo', { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to clear demo data.');
      setStatusMsg(`${data.deletedCount} · ${t.admin.clearDemo}`);
      await loadData();
      onUserUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear samples.');
    } finally {
      setDemoBusy(false);
    }
  };

  const handleAdminExport = async (format: 'jsonl' | 'csv') => {
    setExportBusy(format);
    setError(null);
    setStatusMsg(null);
    try {
      const params = new URLSearchParams();
      params.set('format', format);
      params.set('split', exportSplit);
      params.set('includeDemo', String(includeDemoExport));
      if (testWilayas.trim()) {
        params.set('testWilayas', testWilayas.trim());
      }
      const ext = format === 'csv' ? 'csv' : 'jsonl';
      const prefix = format === 'csv' ? 'medquest-verified' : 'medquest-finetune';
      await authDownload(
        `/api/admin/export?${params.toString()}`,
        `${prefix}-${exportSplit}.${ext}`,
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExportBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.admin.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={demoBusy}
            onClick={handleSeedDemo}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Database
              className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <span>{t.admin.loadDemo}</span>
          </button>

          <button
            type="button"
            disabled={demoBusy}
            onClick={handleClearDemo}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.admin.clearDemo}</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.admin.refresh}</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tab === 'users'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.admin.usersTab} ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('export')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tab === 'export'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.admin.exportTab}
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            tab === 'audit'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.admin.auditTab} ({logs.length})
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50 dark:bg-teal-950/40 text-sm text-teal-900 dark:text-teal-200"
        >
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="h-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
      ) : tab === 'export' ? (
        <div className="max-w-3xl p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t.admin.exportTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.admin.exportDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="exportSplit"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.admin.splitLabel}
              </label>
              <select
                id="exportSplit"
                value={exportSplit}
                onChange={(e) =>
                  setExportSplit(e.target.value as 'all' | 'train' | 'test')
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="all">{t.admin.splitAll}</option>
                <option value="train">{t.admin.splitTrain}</option>
                <option value="test">{t.admin.splitTest}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="testWilayas"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.admin.testWilayasLabel}
              </label>
              <input
                id="testWilayas"
                type="text"
                dir="ltr"
                value={testWilayas}
                onChange={(e) => setTestWilayas(e.target.value)}
                placeholder={t.admin.testWilayasPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeDemoExport}
              onChange={(e) => setIncludeDemoExport(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{t.explorer.includeDemo}</span>
          </label>

          <pre
            dir="ltr"
            className="p-4 rounded-lg bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed"
          >
            {
              '{"messages":[{"role":"user","content":"<example_sentence>"},{"role":"assistant","content":"Symptom: <medical_term>. MSA: <msa>."}],"meta":{"wilaya":"16 - Algiers","region":"Center","code":"ICD-10: R42"}}'
            }
          </pre>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => handleAdminExport('jsonl')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.exportJsonlBtn}</span>
            </button>

            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => handleAdminExport('csv')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.exportCsvBtn}</span>
            </button>
          </div>
        </div>
      ) : tab === 'users' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">{t.admin.colUser}</th>
                <th className="py-3 px-4">{t.admin.colRole}</th>
                <th className="py-3 px-4">{t.admin.colVerification}</th>
                <th className="py-3 px-4">{t.admin.colCreds}</th>
                <th className="py-3 px-4 text-end">{t.admin.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {u.displayName || 'Unnamed User'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {u.email}
                    </p>
                  </td>

                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      disabled={busyId === u.id || u.id === currentUser.id}
                      onChange={(e) =>
                        handleRoleChange(u.id, e.target.value as UserRole)
                      }
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white disabled:opacity-60"
                    >
                      <option value="student">student</option>
                      <option value="doctor">doctor</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>

                  <td className="py-3.5 px-4 text-xs font-medium">
                    {u.doctorVerified ? (
                      <span className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-400">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>{t.admin.verifiedPhysician}</span>
                      </span>
                    ) : u.verificationStatus === 'pending' ? (
                      <span className="text-amber-700 dark:text-amber-400">
                        {t.admin.pendingVerification}
                      </span>
                    ) : u.verificationStatus === 'rejected' ? (
                      <span className="text-rose-700 dark:text-rose-400">
                        {t.admin.declined}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        {t.admin.unverified}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {u.medicalSpecialty || u.institution || u.licenseReference ? (
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {u.medicalSpecialty || '—'} · {u.institution || '—'}
                        </p>
                        <p className="font-mono text-slate-500 dark:text-slate-400">
                          Ref: {u.licenseReference || '—'}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-400">{t.admin.noneSubmitted}</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-end">
                    <div className="inline-flex items-center gap-2">
                      {!u.doctorVerified && (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleVerifyDoctor(u.id, 'verified')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md disabled:opacity-60 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.admin.verifyDoctor}</span>
                        </button>
                      )}
                      {(u.doctorVerified || u.verificationStatus === 'pending') && (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleVerifyDoctor(u.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md disabled:opacity-60 whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {u.doctorVerified ? t.admin.revoke : t.admin.decline}
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">{t.admin.colTime}</th>
                <th className="py-3 px-4">{t.admin.colActor}</th>
                <th className="py-3 px-4">{t.admin.colAction}</th>
                <th className="py-3 px-4">{t.admin.colTarget}</th>
                <th className="py-3 px-4">{t.admin.colMeta}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="text-xs">
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-slate-900 dark:text-white">
                      {log.actorName || log.actorEmail}
                    </span>{' '}
                    <span className="text-slate-500 dark:text-slate-400">
                      ({log.actorRole})
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-teal-700 dark:text-teal-400">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {log.targetType}
                    {log.targetId ? ` #${log.targetId}` : ''}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {log.metadataJson}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
