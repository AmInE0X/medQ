import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  ALGERIA_WILAYAS,
  BODY_PARTS,
  DURATION_OPTIONS,
  SEVERITY_OPTIONS,
  USAGE_TYPES,
} from '../shared/algeria-data.ts';
import type { ReviewQueueItem, UserProfile } from '../types/medquest.ts';
import { StatusText } from './StatusText.tsx';

interface DoctorReviewCenterProps {
  user: UserProfile;
  onReviewCompleted: () => void;
  onGoToProfile: () => void;
}

export function DoctorReviewCenter({
  user,
  onReviewCompleted,
  onGoToProfile,
}: DoctorReviewCenterProps) {
  const { lang, t } = useLanguage();
  const [queue, setQueue] = useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [statusFilter, setStatusFilter] = useState('pending');
  const [wilayaFilter, setWilayaFilter] = useState('all');
  const [symptomFilter, setSymptomFilter] = useState('');

  const [standardCode, setStandardCode] = useState('');
  const [correctedMsa, setCorrectedMsa] = useState('');
  const [standardizedMapping, setStandardizedMapping] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    if (!user.doctorVerified) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('status', statusFilter);
      if (wilayaFilter !== 'all') params.set('wilayaCode', wilayaFilter);
      if (symptomFilter.trim()) params.set('symptom', symptomFilter.trim());

      const res = await authFetch(`/api/reviews/queue?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load review queue.');
      }
      const items: ReviewQueueItem[] = data.queue ?? [];
      setQueue(items);
      if (items.length > 0) {
        setSelectedId((prev) =>
          prev && items.some((i) => i.id === prev) ? prev : items[0].id,
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load queue.');
    } finally {
      setLoading(false);
    }
  }, [user.doctorVerified, statusFilter, wilayaFilter, symptomFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadQueue();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadQueue]);

  const selectedItem = queue.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedItem) {
      setStandardCode(selectedItem.standardCode || '');
      setCorrectedMsa(selectedItem.msa || '');
      setStandardizedMapping(selectedItem.standardSymptom || '');
      setClinicalNotes('');
    }
  }, [selectedItem]);

  const submitDecision = async (
    decision: 'verified' | 'rejected' | 'needs_edit',
  ) => {
    if (!selectedItem) return;
    setError(null);
    setActionMsg(null);
    setSubmitting(true);
    try {
      const res = await authFetch(`/api/reviews/${selectedItem.id}/decision`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          standardCode,
          correctedMsa,
          standardizedMapping,
          clinicalNotes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review decision.');
      }

      setActionMsg(
        `#${selectedItem.id} · ${
          t.review.agreementLabels[
            data.agreementStatus as keyof typeof t.review.agreementLabels
          ] ?? t.status[decision]
        }`,
      );
      setClinicalNotes('');
      await loadQueue();
      onReviewCompleted();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to record clinical review.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelBodyPart = (val: string) => {
    const found = BODY_PARTS.find((b) => b.value === val);
    return found ? (lang === 'ar' ? found.labelAr : found.labelEn) : val;
  };

  const labelSeverity = (val: string) => {
    const found = SEVERITY_OPTIONS.find((s) => s.value === val);
    return found ? (lang === 'ar' ? found.labelAr : found.labelEn) : val;
  };

  const labelDuration = (val: string) => {
    const found = DURATION_OPTIONS.find((d) => d.value === val);
    return found ? (lang === 'ar' ? found.labelAr : found.labelEn) : val;
  };

  const labelUsage = (val: string) => {
    const found = USAGE_TYPES.find((u) => u.value === val);
    return found ? (lang === 'ar' ? found.labelAr : found.labelEn) : val;
  };

  if (!user.doctorVerified) {
    return (
      <div className="max-w-2xl p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-3 text-slate-900 dark:text-white">
          <Lock
            className="w-5 h-5 text-teal-700 dark:text-teal-400"
            aria-hidden="true"
          />
          <h1 className="text-xl font-bold">{t.review.lockedTitle}</h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.review.lockedDesc}
        </p>
        <button
          type="button"
          onClick={onGoToProfile}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
        >
          {t.review.submitCreds}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.review.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.review.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={loadQueue}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {t.review.refreshQueue} ({queue.length})
          </span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-3">
          <select
            aria-label={t.review.filterStatus}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="pending">{t.status.pending}</option>
            <option value="verified">{t.status.verified}</option>
            <option value="needs_edit">{t.status.needs_edit}</option>
            <option value="rejected">{t.status.rejected}</option>
            <option value="all">{t.status.all}</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <select
            aria-label={t.review.filterWilaya}
            value={wilayaFilter}
            onChange={(e) => setWilayaFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="all">{t.explorer.allWilayas}</option>
            {ALGERIA_WILAYAS.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} - {w.name} ({w.arName})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-5 relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={symptomFilter}
            onChange={(e) => setSymptomFilter(e.target.value)}
            placeholder={t.review.filterSymptom}
            aria-label={t.review.filterSymptom}
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {actionMsg && (
        <div
          role="status"
          className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50 dark:bg-teal-950/40 text-sm text-teal-900 dark:text-teal-200 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
      ) : queue.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.review.emptyTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.review.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue List */}
          <div className="lg:col-span-5 space-y-2.5">
            {queue.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-start p-4 rounded-xl border transition-colors ${
                    active
                      ? 'border-teal-700 dark:border-teal-500 bg-teal-50/50 dark:bg-teal-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      #{item.id} · {item.wilayaCode} - {item.wilayaName}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                  <p
                    className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white font-arabic truncate"
                    dir="rtl"
                  >
                    {item.darijaExpression}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 truncate">
                    {item.standardSymptom} ·{' '}
                    <span className="font-arabic">{item.msa}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                    <span className="text-teal-700 dark:text-teal-400 font-medium">
                      {item.reviewCount}/2
                    </span>
                    {item.isFlagged && (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">
                        · {t.review.flaggedBadge}
                      </span>
                    )}
                    {item.isOwnContribution && (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">
                        · {t.review.ownSubmission}
                      </span>
                    )}
                    {item.alreadyReviewedByMe && !item.isOwnContribution && (
                      <span className="text-slate-500 dark:text-slate-400">
                        · {t.review.alreadyReviewed}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Inspection & Decision Panel */}
          {selectedItem && (
            <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
              <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono">#{selectedItem.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedItem.wilayaCode} - {selectedItem.wilayaName}
                      {selectedItem.commune ? ` (${selectedItem.commune})` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedItem.region}</span>
                  </div>
                  <StatusText status={selectedItem.status} />
                </div>

                {/* Agreement Indicator */}
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center justify-between gap-2 tabular-nums">
                  <span>
                    {t.review.agreementLabels[selectedItem.agreementStatus]}
                  </span>
                  {selectedItem.standardCode && (
                    <span className="font-mono text-teal-700 dark:text-teal-400">
                      {selectedItem.standardCode}
                    </span>
                  )}
                </div>

                <h2
                  className="text-2xl font-bold text-slate-900 dark:text-white font-arabic"
                  dir="rtl"
                >
                  {selectedItem.darijaExpression}
                </h2>

                {selectedItem.darijaNormalized && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-arabic" dir="rtl">
                      {selectedItem.darijaNormalized}
                    </span>
                    {selectedItem.transliteration
                      ? ` · ${selectedItem.transliteration}`
                      : ''}
                  </p>
                )}
              </div>

              {selectedItem.isFlagged && (
                <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {t.review.flaggedBadge}:{' '}
                    <span className="font-mono">
                      {selectedItem.qualityFlags}
                    </span>
                  </span>
                </div>
              )}

              <div className="space-y-4 text-sm">
                <div>
                  <p
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-arabic text-slate-900 dark:text-slate-100"
                    dir="rtl"
                  >
                    {selectedItem.exampleSentence}
                  </p>
                </div>

                {selectedItem.audioDataUrl && (
                  <audio
                    controls
                    src={selectedItem.audioDataUrl}
                    className="w-full h-9"
                  />
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 dark:text-slate-400">
                      {t.studio.bodyPartLabel}
                    </p>
                    <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                      {labelBodyPart(selectedItem.bodyPart)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 dark:text-slate-400">
                      {t.studio.severityLabel}
                    </p>
                    <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                      {labelSeverity(selectedItem.severity)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 dark:text-slate-400">
                      {t.studio.durationLabel}
                    </p>
                    <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                      {labelDuration(selectedItem.duration)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 dark:text-slate-400">
                      {t.studio.usageTypeLabel}
                    </p>
                    <p className="mt-0.5 font-medium text-slate-900 dark:text-white">
                      {labelUsage(selectedItem.usageType)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Prior Independent Physician Reviews */}
              {selectedItem.reviews.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.review.priorReviewsTitle} ({selectedItem.reviews.length})
                  </p>
                  {selectedItem.reviews.map((rev, idx) => (
                    <div
                      key={rev.id}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Reviewer #{idx + 1}{' '}
                          {rev.isMe ? '(You)' : '(Independent)'}
                        </span>
                        <span className="font-mono text-teal-700 dark:text-teal-400">
                          {rev.decision}
                          {rev.standardCode ? ` · ${rev.standardCode}` : ''}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">
                        {rev.clinicalNotes}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.isOwnContribution ? (
                <div className="p-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200">
                  {t.review.ownSubmission}
                </div>
              ) : selectedItem.alreadyReviewedByMe ? (
                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-700 dark:text-slate-300">
                  {t.review.alreadyReviewed}
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <label
                      htmlFor="standardCode"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      {t.review.standardCodeLabel}
                    </label>
                    <input
                      id="standardCode"
                      type="text"
                      dir="ltr"
                      value={standardCode}
                      onChange={(e) => setStandardCode(e.target.value)}
                      placeholder={t.review.standardCodePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="correctedMsa"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {t.review.correctMsaLabel}
                      </label>
                      <input
                        id="correctedMsa"
                        type="text"
                        dir="rtl"
                        value={correctedMsa}
                        onChange={(e) => setCorrectedMsa(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="standardizedMapping"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                      >
                        {t.review.correctTermLabel}
                      </label>
                      <input
                        id="standardizedMapping"
                        type="text"
                        dir="ltr"
                        value={standardizedMapping}
                        onChange={(e) => setStandardizedMapping(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="clinicalNotes"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      {t.review.notesLabel}{' '}
                      <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="clinicalNotes"
                      rows={3}
                      value={clinicalNotes}
                      onChange={(e) => setClinicalNotes(e.target.value)}
                      placeholder={t.review.notesPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitDecision('verified')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{t.review.verifyBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitDecision('needs_edit')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-orange-300 dark:border-orange-800 text-orange-800 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>{t.review.needsEditBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitDecision('rejected')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{t.review.rejectBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
