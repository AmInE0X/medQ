import { Edit3, FilePlus2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import type { ContributionRecord, ContributionStatus } from '../types/medquest.ts';
import { StatusText } from './StatusText.tsx';

interface MyContributionsViewProps {
  onNewContribution: () => void;
  onEditContribution: (record: ContributionRecord) => void;
}

export function MyContributionsView({
  onNewContribution,
  onEditContribution,
}: MyContributionsViewProps) {
  const { t } = useLanguage();
  const [items, setItems] = useState<ContributionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ContributionStatus>('all');

  const filterTabs: { key: 'all' | ContributionStatus; label: string }[] = [
    { key: 'all', label: t.status.all },
    { key: 'pending_review', label: t.status.pending_review },
    { key: 'needs_revision', label: t.status.needs_revision },
    { key: 'approved', label: t.status.approved },
    { key: 'draft', label: t.status.drafts },
    { key: 'rejected', label: t.status.rejected },
  ];

  const loadMine = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/contributions/mine');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load submissions.');
      }
      setItems(data.contributions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load submissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const filtered =
    statusFilter === 'all'
      ? items
      : items.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.mine.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.mine.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadMine}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.mine.refresh}</span>
          </button>

          <button
            type="button"
            onClick={onNewContribution}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.mine.addExpression}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === tab.key
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.mine.emptyTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.mine.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onNewContribution}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.mine.openStudio}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const canEdit =
              item.status === 'draft' || item.status === 'needs_revision';

            return (
              <article
                key={item.id}
                className="p-5 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono">#{item.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.medicalDomain}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.wilayaCode} - {item.wilayaName}
                        {item.commune ? ` (${item.commune})` : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.languageVariety}</span>
                    </div>

                    <h2
                      className="text-lg font-semibold text-slate-900 dark:text-white font-arabic"
                      dir="auto"
                    >
                      {item.darijaExpression}
                    </h2>
                    <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
                      {t.mine.mappedSymptom} {item.standardSymptom}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusText status={item.status} />
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onEditContribution(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.mine.edit}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.mine.exampleSentence}
                    </p>
                    <p
                      className="mt-1 font-arabic text-slate-800 dark:text-slate-200"
                      dir="auto"
                    >
                      {item.exampleSentence}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.mine.usageContext}
                    </p>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">
                      {item.usageContext}
                    </p>
                  </div>
                </div>

                {item.lastReviewerComment && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {t.mine.reviewerNote}{' '}
                    </span>
                    {item.lastReviewerComment}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
