import {
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  Database,
  FilePlus2,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n.tsx';
import type {
  AppView,
  DashboardSummary,
  UserProfile,
} from '../types/medquest.ts';

interface DashboardViewProps {
  user: UserProfile;
  summary: DashboardSummary | null;
  loading: boolean;
  onNavigate: (view: AppView) => void;
}

export function DashboardView({
  user,
  summary,
  loading,
  onNavigate,
}: DashboardViewProps) {
  const { t } = useLanguage();
  const myTotal = Object.values(summary?.myCounts ?? {}).reduce(
    (acc, n) => acc + n,
    0,
  );
  const myApproved = summary?.myCounts['approved'] ?? 0;
  const myPending = summary?.myCounts['pending_review'] ?? 0;
  const myRevision = summary?.myCounts['needs_revision'] ?? 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {t.dashboard.workspace} · {user.role.toUpperCase()}
            {user.doctorVerified ? ` · ${t.dashboard.verifiedPhysician}` : ''}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.dashboard.welcome} {user.displayName || user.email}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.dashboard.newExpression}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.myTotal}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {loading ? '—' : myTotal}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {myApproved} {t.dashboard.approvedCount} · {myPending}{' '}
            {t.dashboard.pendingCount}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.revisionsRequested}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {loading ? '—' : myRevision}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t.dashboard.editableNote}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.approvedCorpus}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {loading ? '—' : summary?.approvedCorpusTotal ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {t.dashboard.acrossWilayas} {summary?.coveredWilayasCount ?? 0}{' '}
            {t.dashboard.wilayasUnit}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.reviewQueue}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {loading
              ? '—'
              : user.doctorVerified
                ? summary?.reviewQueueAvailable ?? 0
                : t.dashboard.locked}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {user.doctorVerified
              ? t.dashboard.eligibleReview
              : t.dashboard.requiresVerified}
          </p>
        </div>
      </div>

      {/* Action Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="text-start p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-500 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <FilePlus2
              className="w-5 h-5 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <ArrowUpRight
              className="w-4 h-4 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors rtl:-scale-x-100"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.cardStudioTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.dashboard.cardStudioDesc}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('research-explorer')}
          className="text-start p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-500 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <Database
              className="w-5 h-5 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
            <ArrowUpRight
              className="w-4 h-4 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors rtl:-scale-x-100"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.cardExplorerTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.dashboard.cardExplorerDesc}
          </p>
        </button>

        {user.doctorVerified ? (
          <button
            type="button"
            onClick={() => onNavigate('review-center')}
            className="text-start p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-500 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <ClipboardCheck
                className="w-5 h-5 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors rtl:-scale-x-100"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {t.dashboard.cardReviewTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.dashboard.cardReviewDesc}
            </p>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-start p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-500 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <BookOpen
                className="w-5 h-5 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors rtl:-scale-x-100"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {t.dashboard.cardVerifyTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {user.verificationStatus === 'pending'
                ? t.dashboard.cardVerifyPending
                : t.dashboard.cardVerifyPrompt}
            </p>
          </button>
        )}
      </div>

      {/* Research Integrity Boundary */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 flex items-start gap-3.5">
        <ShieldAlert
          className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white">
            {t.dashboard.protocolTitle}
          </p>
          <p className="mt-1">{t.dashboard.protocolDesc}</p>
        </div>
      </div>
    </div>
  );
}
