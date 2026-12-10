import { AlertTriangle, CheckCircle2, Languages, Save, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  ALGERIA_WILAYAS,
  CONSENT_BASES,
  INFORMATION_SOURCES,
  LANGUAGE_VARIETIES,
  MEDICAL_DOMAINS,
} from '../shared/algeria-data.ts';
import type { ContributionRecord } from '../types/medquest.ts';

interface ContributionStudioProps {
  editingRecord: ContributionRecord | null;
  onCancelEdit: () => void;
  onSaved: () => void;
}

export function ContributionStudio({
  editingRecord,
  onCancelEdit,
  onSaved,
}: ContributionStudioProps) {
  const { t } = useLanguage();
  const [medicalDomain, setMedicalDomain] = useState<string>(MEDICAL_DOMAINS[0]);
  const [standardSymptom, setStandardSymptom] = useState('');
  const [darijaExpression, setDarijaExpression] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [commune, setCommune] = useState('');
  const [languageVariety, setLanguageVariety] = useState('ar-DZ');
  const [usageContext, setUsageContext] = useState('');
  const [informationSource, setInformationSource] = useState<string>(
    'student_observation',
  );
  const [consentBasis, setConsentBasis] = useState<string>(CONSENT_BASES[0]);
  const [noPiiConfirmed, setNoPiiConfirmed] = useState(false);
  const [rtlMode, setRtlMode] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord) {
      setMedicalDomain(editingRecord.medicalDomain);
      setStandardSymptom(editingRecord.standardSymptom);
      setDarijaExpression(editingRecord.darijaExpression);
      setTransliteration(editingRecord.transliteration);
      setExampleSentence(editingRecord.exampleSentence);
      setWilayaCode(editingRecord.wilayaCode);
      setCommune(editingRecord.commune);
      setLanguageVariety(editingRecord.languageVariety);
      setUsageContext(editingRecord.usageContext);
      setInformationSource(editingRecord.informationSource);
      setConsentBasis(editingRecord.consentBasis);
      setNoPiiConfirmed(true);
    } else {
      setMedicalDomain(MEDICAL_DOMAINS[0]);
      setStandardSymptom('');
      setDarijaExpression('');
      setTransliteration('');
      setExampleSentence('');
      setWilayaCode('16');
      setCommune('');
      setLanguageVariety('ar-DZ');
      setUsageContext('');
      setInformationSource('student_observation');
      setConsentBasis(CONSENT_BASES[0]);
      setNoPiiConfirmed(false);
    }
    setError(null);
    setSuccessMsg(null);
  }, [editingRecord]);

  const handleSave = async (submitForReview: boolean) => {
    setError(null);
    setSuccessMsg(null);

    if (!noPiiConfirmed) {
      setError(t.studio.noPiiError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        medicalDomain,
        standardSymptom,
        darijaExpression,
        transliteration,
        exampleSentence,
        wilayaCode,
        commune,
        languageVariety,
        usageContext,
        informationSource,
        consentBasis,
        noPiiConfirmed,
      };

      const res = editingRecord
        ? await authFetch(`/api/contributions/${editingRecord.id}`, {
            method: 'PUT',
            body: JSON.stringify({ ...payload, submitForReview }),
          })
        : await authFetch('/api/contributions', {
            method: 'POST',
            body: JSON.stringify({ ...payload, submitImmediately: submitForReview }),
          });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save contribution.');
      }

      setSuccessMsg(
        submitForReview
          ? t.studio.savedReviewSuccess
          : t.studio.savedDraftSuccess,
      );

      if (!editingRecord) {
        setStandardSymptom('');
        setDarijaExpression('');
        setTransliteration('');
        setExampleSentence('');
        setCommune('');
        setUsageContext('');
        setNoPiiConfirmed(false);
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {editingRecord
              ? `${t.studio.editingPrefix} #${editingRecord.id}`
              : t.studio.newRecordKicker}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.studio.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.studio.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setRtlMode((v) => !v)}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Languages className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>
              {t.studio.darijaInputDir}:{' '}
              {rtlMode ? t.studio.rtlLabel : t.studio.ltrLabel}
            </span>
          </button>

          {editingRecord && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {t.studio.cancelEdit}
            </button>
          )}
        </div>
      </div>

      {editingRecord && editingRecord.lastReviewerComment && (
        <div className="p-4 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50 dark:bg-orange-950/30 text-sm text-orange-900 dark:text-orange-200">
          <p className="font-semibold">{t.studio.reviewerRequest}</p>
          <p className="mt-1">{editingRecord.lastReviewerComment}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-4 rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50 dark:bg-teal-950/40 text-sm text-teal-900 dark:text-teal-200 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(true);
        }}
        className="space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
      >
        {/* Section 1: Dialect Expression */}
        <div className="space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec1Title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.studio.sec1Sub}
            </p>
          </div>

          <div>
            <label
              htmlFor="darijaExpression"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.expressionLabel} <span className="text-rose-600">*</span>
            </label>
            <input
              id="darijaExpression"
              type="text"
              required
              dir={rtlMode ? 'rtl' : 'auto'}
              value={darijaExpression}
              onChange={(e) => setDarijaExpression(e.target.value)}
              placeholder={t.studio.expressionPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="transliteration"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.translitLabel}
              </label>
              <input
                id="transliteration"
                type="text"
                value={transliteration}
                onChange={(e) => setTransliteration(e.target.value)}
                placeholder={t.studio.translitPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="languageVariety"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.varietyLabel} <span className="text-rose-600">*</span>
              </label>
              <select
                id="languageVariety"
                value={languageVariety}
                onChange={(e) => setLanguageVariety(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {LANGUAGE_VARIETIES.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="exampleSentence"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.sentenceLabel} <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="exampleSentence"
              required
              rows={2}
              dir={rtlMode ? 'rtl' : 'auto'}
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder={t.studio.sentencePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {/* Section 2: Research Clinical Mapping */}
        <div className="space-y-5 pt-2">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec2Title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.studio.sec2Sub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="medicalDomain"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.domainLabel} <span className="text-rose-600">*</span>
              </label>
              <select
                id="medicalDomain"
                value={medicalDomain}
                onChange={(e) => setMedicalDomain(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {MEDICAL_DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="standardSymptom"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.symptomLabel} <span className="text-rose-600">*</span>
              </label>
              <input
                id="standardSymptom"
                type="text"
                required
                value={standardSymptom}
                onChange={(e) => setStandardSymptom(e.target.value)}
                placeholder={t.studio.symptomPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="usageContext"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.contextLabel} <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="usageContext"
              required
              rows={2}
              value={usageContext}
              onChange={(e) => setUsageContext(e.target.value)}
              placeholder={t.studio.contextPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {/* Section 3: Geography & Provenance */}
        <div className="space-y-5 pt-2">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec3Title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="wilayaCode"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.wilayaLabel} <span className="text-rose-600">*</span>
              </label>
              <select
                id="wilayaCode"
                value={wilayaCode}
                onChange={(e) => setWilayaCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {w.name} ({w.arName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="commune"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.communeLabel}
              </label>
              <input
                id="commune"
                type="text"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                placeholder={t.studio.communePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="informationSource"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.sourceLabel} <span className="text-rose-600">*</span>
              </label>
              <select
                id="informationSource"
                value={informationSource}
                onChange={(e) => setInformationSource(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {INFORMATION_SOURCES.map((src) => (
                  <option key={src.value} value={src.value}>
                    {src.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="consentBasis"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.consentLabel} <span className="text-rose-600">*</span>
              </label>
              <select
                id="consentBasis"
                value={consentBasis}
                onChange={(e) => setConsentBasis(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {CONSENT_BASES.map((basis) => (
                  <option key={basis} value={basis}>
                    {basis}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Non-PII Confirmation */}
        <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={noPiiConfirmed}
              onChange={(e) => setNoPiiConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {t.studio.piiConfirmPrefix}{' '}
              <strong>{t.studio.piiConfirmBold}</strong>
              {t.studio.piiConfirmSuffix}
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{t.studio.saveDraft}</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? t.studio.saving
                : editingRecord
                  ? t.studio.resubmit
                  : t.studio.submitReview}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
