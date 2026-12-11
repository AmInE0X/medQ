import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Mic,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  ALGERIA_REGIONS,
  ALGERIA_WILAYAS,
  BODY_PARTS,
  COMMON_SYMPTOM_PROMPTS,
  DURATION_OPTIONS,
  LANGUAGE_VARIETIES,
  MEDICAL_DOMAINS,
  SEVERITY_OPTIONS,
  SPEAKER_AGE_RANGES,
  SPEAKER_GENDERS,
  USAGE_TYPES,
  containsArabicScript,
  evaluateEntryQuality,
  normalizeDarijaText,
} from '../shared/algeria-data.ts';
import type {
  ContributionRecord,
  DuplicateMatch,
  SymptomRecord,
  UserProfile,
} from '../types/medquest.ts';

interface ContributionStudioProps {
  user: UserProfile;
  editingRecord: ContributionRecord | null;
  onConsentAccepted: () => void;
  onCancelEdit: () => void;
  onSaved: () => void;
}

export function ContributionStudio({
  user,
  editingRecord,
  onConsentAccepted,
  onCancelEdit,
  onSaved,
}: ContributionStudioProps) {
  const { lang, t } = useLanguage();

  const [symptoms, setSymptoms] = useState<SymptomRecord[]>([]);
  const [selectedSymptomId, setSelectedSymptomId] = useState<number | null>(null);
  const [activePromptHint, setActivePromptHint] = useState<string | null>(null);

  const [darijaExpression, setDarijaExpression] = useState('');
  const [darijaNormalized, setDarijaNormalized] = useState('');
  const [normManuallyEdited, setNormManuallyEdited] = useState(false);
  const [transliteration, setTransliteration] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');

  const [msa, setMsa] = useState('');
  const [standardSymptom, setStandardSymptom] = useState('');
  const [medicalDomain, setMedicalDomain] = useState<string>(MEDICAL_DOMAINS[0]);
  const [bodyPart, setBodyPart] = useState<string>('systemic_general');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate');
  const [duration, setDuration] = useState<string>('unspecified');
  const [usageType, setUsageType] = useState<'self' | 'heard'>('self');

  const [wilayaCode, setWilayaCode] = useState('16');
  const [commune, setCommune] = useState('');
  const [region, setRegion] = useState<string>('Center');
  const [languageVariety, setLanguageVariety] = useState('ar-DZ');
  const [speakerAgeRange, setSpeakerAgeRange] = useState('unspecified');
  const [speakerGender, setSpeakerGender] = useState('unspecified');
  const [usageContext, setUsageContext] = useState('');

  const [audioDataUrl, setAudioDataUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [noPiiConfirmed, setNoPiiConfirmed] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);

  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);
  const [endorsingId, setEndorsingId] = useState<number | null>(null);
  const [endorsedDoneId, setEndorsedDoneId] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const consentAccepted = Boolean(user.consentAcceptedAt);

  useEffect(() => {
    let active = true;
    authFetch('/api/symptoms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.symptoms)) {
          setSymptoms(data.symptoms);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (editingRecord) {
      setSelectedSymptomId(editingRecord.symptomId ?? null);
      setDarijaExpression(editingRecord.darijaExpression);
      setDarijaNormalized(editingRecord.darijaNormalized || '');
      setNormManuallyEdited(Boolean(editingRecord.darijaNormalized));
      setTransliteration(editingRecord.transliteration);
      setExampleSentence(editingRecord.exampleSentence);
      setMsa(editingRecord.msa || '');
      setStandardSymptom(editingRecord.standardSymptom);
      setMedicalDomain(editingRecord.medicalDomain);
      setBodyPart(editingRecord.bodyPart || 'systemic_general');
      setSeverity(editingRecord.severity || 'moderate');
      setDuration(editingRecord.duration || 'unspecified');
      setUsageType(editingRecord.usageType || 'self');
      setWilayaCode(editingRecord.wilayaCode);
      setCommune(editingRecord.commune || '');
      setRegion(editingRecord.region || 'Center');
      setLanguageVariety(editingRecord.languageVariety || 'ar-DZ');
      setSpeakerAgeRange(editingRecord.speakerAgeRange || 'unspecified');
      setSpeakerGender(editingRecord.speakerGender || 'unspecified');
      setUsageContext(editingRecord.usageContext || '');
      setAudioDataUrl(editingRecord.audioDataUrl || '');
      setNoPiiConfirmed(true);
      setActivePromptHint(null);
    } else {
      setSelectedSymptomId(null);
      setDarijaExpression('');
      setDarijaNormalized('');
      setNormManuallyEdited(false);
      setTransliteration('');
      setExampleSentence('');
      setMsa('');
      setStandardSymptom('');
      setMedicalDomain(MEDICAL_DOMAINS[0]);
      setBodyPart('systemic_general');
      setSeverity('moderate');
      setDuration('unspecified');
      setUsageType('self');
      setWilayaCode('16');
      setCommune('');
      setRegion('Center');
      setLanguageVariety('ar-DZ');
      setSpeakerAgeRange('unspecified');
      setSpeakerGender('unspecified');
      setUsageContext('');
      setAudioDataUrl('');
      setNoPiiConfirmed(false);
      setActivePromptHint(null);
    }
    setDuplicates([]);
    setEndorsedDoneId(null);
    setError(null);
    setSuccessMsg(null);
  }, [editingRecord]);

  // Debounced duplicate / near-duplicate lookup as contributor types darija_raw
  useEffect(() => {
    if (editingRecord) {
      setDuplicates([]);
      return;
    }
    const q = darijaExpression.trim();
    if (q.length < 3) {
      setDuplicates([]);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await authFetch(
          `/api/contributions/check-duplicate?q=${encodeURIComponent(q)}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setDuplicates(data.matches ?? []);
        }
      } catch {
        // Ignore transient network errors during live typeahead
      }
    }, 320);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [darijaExpression, editingRecord]);

  const handleDarijaRawChange = (val: string) => {
    setDarijaExpression(val);
    if (!normManuallyEdited) {
      setDarijaNormalized(normalizeDarijaText(val));
    }
  };

  const handleWilayaChange = (code: string) => {
    setWilayaCode(code);
    const match = ALGERIA_WILAYAS.find((w) => w.code === code);
    if (match) {
      setRegion(match.region);
    }
  };

  const handleSelectPrompt = (slug: string) => {
    const promptMeta = COMMON_SYMPTOM_PROMPTS.find((p) => p.slug === slug);
    const dbSymptom = symptoms.find((s) => s.slug === slug);
    if (dbSymptom) {
      setSelectedSymptomId(dbSymptom.id);
      setStandardSymptom(dbSymptom.medicalTerm);
      setMsa(dbSymptom.msa);
      setBodyPart(dbSymptom.bodyPart);
      setMedicalDomain(dbSymptom.medicalDomain);
    } else if (promptMeta) {
      setSelectedSymptomId(null);
      setStandardSymptom(promptMeta.medicalTerm);
      setMsa(promptMeta.msa);
      setBodyPart(promptMeta.bodyPart);
      setMedicalDomain(promptMeta.medicalDomain);
    }
    if (promptMeta) {
      setActivePromptHint(
        lang === 'ar' ? promptMeta.promptHintAr : promptMeta.promptHintEn,
      );
    }
  };

  const handleAcceptConsent = async () => {
    setConsentBusy(true);
    setError(null);
    try {
      const res = await authFetch('/api/profile/consent', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to record consent.');
      }
      onConsentAccepted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save ethics consent.',
      );
    } finally {
      setConsentBusy(false);
    }
  };

  const handleEndorseDuplicate = async (matchId: number) => {
    if (!consentAccepted) {
      setError(t.studio.consentBannerTitle);
      return;
    }
    setEndorsingId(matchId);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch(`/api/contributions/${matchId}/endorse`, {
        method: 'POST',
        body: JSON.stringify({
          wilayaCode,
          commune,
          region,
          usageType,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to confirm regional usage.');
      }
      setEndorsedDoneId(matchId);
      setSuccessMsg(t.studio.alsoSayDone);
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to endorse expression.',
      );
    } finally {
      setEndorsingId(null);
    }
  };

  const readBlobAsDataUrl = (blob: Blob) => {
    if (blob.size > 2_000_000) {
      setError(
        lang === 'ar'
          ? 'حجم الملف الصوتي يتجاوز الحد المسموح (2 ميغابايت).'
          : 'Audio recording exceeds the 2 MB size limit.',
      );
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setAudioDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(blob);
  };

  const startVoiceRecording = async () => {
    setError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError(
        lang === 'ar'
          ? 'المتصفح لا يدعم التسجيل المباشر؛ يمكنك رفع ملف صوتي بدلاً من ذلك.'
          : 'Voice recording is unavailable in this browser; please upload an audio file instead.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        readBlobAsDataUrl(blob);
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError(
        lang === 'ar'
          ? 'تعذر الوصول إلى الميكروفون. تحقق من أذونات المتصفح.'
          : 'Microphone access was denied or unavailable.',
      );
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const qualityWarnings = useMemo(() => {
    if (!darijaExpression.trim() && !exampleSentence.trim()) return [];
    return evaluateEntryQuality({
      darijaRaw: darijaExpression,
      exampleSentence,
      msa,
      medicalTerm: standardSymptom,
    });
  }, [darijaExpression, exampleSentence, msa, standardSymptom]);

  const arabicScriptMissing =
    darijaExpression.trim().length > 0 &&
    !containsArabicScript(darijaExpression);

  const handleSave = async (submitForReview: boolean) => {
    setError(null);
    setSuccessMsg(null);

    if (!consentAccepted && !editingRecord) {
      setError(t.studio.consentBannerTitle);
      return;
    }
    if (!containsArabicScript(darijaExpression)) {
      setError(
        lang === 'ar'
          ? 'حقل التعبير بالدارجة (darija_raw) يجب أن يُكتب بالخط العربي.'
          : 'darija_raw must contain Arabic script.',
      );
      return;
    }
    if (exampleSentence.trim().length < 6) {
      setError(
        lang === 'ar'
          ? 'الجملة المثالية يجب أن تحتوي على 6 أحرف على الأقل.'
          : 'Example sentence must be at least 6 characters.',
      );
      return;
    }
    if (!noPiiConfirmed) {
      setError(t.studio.noPiiError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        symptomId: selectedSymptomId,
        medicalDomain,
        standardSymptom,
        msa,
        darijaExpression,
        darijaNormalized:
          darijaNormalized.trim() || normalizeDarijaText(darijaExpression),
        transliteration,
        exampleSentence,
        bodyPart,
        severity,
        duration,
        usageType,
        wilayaCode,
        commune,
        region,
        speakerAgeRange,
        speakerGender,
        audioDataUrl,
        languageVariety,
        usageContext,
        noPiiConfirmed,
      };

      const res = editingRecord
        ? await authFetch(`/api/contributions/${editingRecord.id}`, {
            method: 'PUT',
            body: JSON.stringify({ ...payload, submitForReview }),
          })
        : await authFetch('/api/contributions', {
            method: 'POST',
            body: JSON.stringify({
              ...payload,
              submitImmediately: submitForReview,
            }),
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
        setSelectedSymptomId(null);
        setDarijaExpression('');
        setDarijaNormalized('');
        setNormManuallyEdited(false);
        setTransliteration('');
        setExampleSentence('');
        setMsa('');
        setStandardSymptom('');
        setCommune('');
        setUsageContext('');
        setAudioDataUrl('');
        setActivePromptHint(null);
        setDuplicates([]);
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

      {/* First-Contribution Privacy & Ethics Consent Gate */}
      {!consentAccepted && !editingRecord ? (
        <div className="p-6 rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/40 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.studio.consentBannerTitle}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {t.studio.consentBannerBody}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={consentBusy}
            onClick={handleAcceptConsent}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-60"
          >
            {t.studio.consentAcceptBtn}
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
          <ShieldCheck
            className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{t.dashboard.protocolDesc}</span>
        </div>
      )}

      {/* Suggested Common Symptoms Prompts */}
      {!editingRecord && (
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles
                className="w-4 h-4 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <span>{t.studio.promptsTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.studio.promptsSub}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {COMMON_SYMPTOM_PROMPTS.map((prompt) => {
              const dbMatch = symptoms.find((s) => s.slug === prompt.slug);
              const isSelected =
                (dbMatch && selectedSymptomId === dbMatch.id) ||
                standardSymptom === prompt.medicalTerm;
              return (
                <button
                  key={prompt.slug}
                  type="button"
                  onClick={() => handleSelectPrompt(prompt.slug)}
                  className={`text-start p-2.5 rounded-lg border text-xs transition-colors ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-200'
                      : 'border-slate-200 dark:border-slate-800 hover:border-teal-500 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p className="font-semibold font-arabic truncate" dir="rtl">
                    {prompt.msa}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {prompt.medicalTerm}
                    {dbMatch ? ` (${dbMatch.expressionCount})` : ''}
                  </p>
                </button>
              );
            })}
          </div>

          {activePromptHint && (
            <p className="text-xs text-teal-700 dark:text-teal-400 font-medium pt-1">
              {activePromptHint}
            </p>
          )}
        </div>
      )}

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
        className="space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-8"
      >
        {/* Section 1: Darija & Linguistic Variants */}
        <div className="space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec1Title}
            </h2>
          </div>

          <div>
            <label
              htmlFor="darijaExpression"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.darijaRawLabel} <span className="text-rose-600">*</span>
            </label>
            <input
              id="darijaExpression"
              type="text"
              required
              dir="rtl"
              value={darijaExpression}
              onChange={(e) => handleDarijaRawChange(e.target.value)}
              placeholder={t.studio.darijaRawPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {arabicScriptMissing && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {lang === 'ar'
                  ? 'يجب كتابة التعبير بالحروف العربية.'
                  : 'Arabic script characters are required in darija_raw.'}
              </p>
            )}
          </div>

          {/* Live Duplicate & Near-Duplicate Detection */}
          {duplicates.length > 0 && !editingRecord && (
            <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-3">
              <div>
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  {t.studio.duplicateTitle}
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                  {t.studio.duplicateSub}
                </p>
              </div>

              <div className="space-y-2.5">
                {duplicates.map((match) => (
                  <div
                    key={match.id}
                    className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p
                        className="font-arabic font-semibold text-slate-900 dark:text-white text-base"
                        dir="rtl"
                      >
                        {match.darijaExpression}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-arabic">{match.msa}</span> ·{' '}
                        <span className="font-medium text-teal-700 dark:text-teal-400">
                          {match.standardSymptom}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 tabular-nums">
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {match.wilayasUsing.map((w) => (
                          <span key={w.wilayaCode}>
                            {w.wilayaCode} {w.wilayaName} ({w.count})
                          </span>
                        ))}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={
                        endorsingId === match.id || endorsedDoneId === match.id
                      }
                      onClick={() => handleEndorseDuplicate(match.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {endorsedDoneId === match.id
                        ? t.studio.alsoSayDone
                        : t.studio.alsoSayBtn}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="darijaNormalized"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.darijaNormLabel}
              </label>
              <input
                id="darijaNormalized"
                type="text"
                dir="rtl"
                value={darijaNormalized}
                onChange={(e) => {
                  setNormManuallyEdited(true);
                  setDarijaNormalized(e.target.value);
                }}
                placeholder={t.studio.darijaNormPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="transliteration"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.latinLabel}
              </label>
              <input
                id="transliteration"
                type="text"
                dir="ltr"
                value={transliteration}
                onChange={(e) => setTransliteration(e.target.value)}
                placeholder={t.studio.latinPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="exampleSentence"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.exampleLabel} <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="exampleSentence"
              required
              rows={2}
              dir="rtl"
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder={t.studio.examplePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {/* Optional Audio Recording */}
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.studio.audioLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {!recording ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Mic className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <span>{t.studio.recordStart}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-700 text-white hover:bg-rose-800"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.studio.recordStop}</span>
                  </button>
                )}

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.studio.uploadAudio}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) readBlobAsDataUrl(file);
                    }}
                  />
                </label>

                {audioDataUrl && (
                  <button
                    type="button"
                    onClick={() => setAudioDataUrl('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.studio.recordClear}</span>
                  </button>
                )}
              </div>
            </div>

            {audioDataUrl && (
              <audio controls src={audioDataUrl} className="w-full h-9" />
            )}
          </div>
        </div>

        {/* Section 2: Symptom Mapping & Clinical Details */}
        <div className="space-y-5 pt-2">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec2Title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="msa"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.msaLabel} <span className="text-rose-600">*</span>
              </label>
              <input
                id="msa"
                type="text"
                required
                dir="rtl"
                value={msa}
                onChange={(e) => setMsa(e.target.value)}
                placeholder={t.studio.msaPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-arabic text-base focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="standardSymptom"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.medicalTermLabel}{' '}
                <span className="text-rose-600">*</span>
              </label>
              <input
                id="standardSymptom"
                type="text"
                required
                dir="ltr"
                value={standardSymptom}
                onChange={(e) => {
                  setStandardSymptom(e.target.value);
                  setSelectedSymptomId(null);
                }}
                placeholder={t.studio.medicalTermPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="bodyPart"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.bodyPartLabel}
              </label>
              <select
                id="bodyPart"
                value={bodyPart}
                onChange={(e) => setBodyPart(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {BODY_PARTS.map((bp) => (
                  <option key={bp.value} value={bp.value}>
                    {lang === 'ar' ? bp.labelAr : bp.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="severity"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.severityLabel}
              </label>
              <select
                id="severity"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as 'mild' | 'moderate' | 'severe')
                }
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {SEVERITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="duration"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.durationLabel}
              </label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="usageType"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.usageTypeLabel}
              </label>
              <select
                id="usageType"
                value={usageType}
                onChange={(e) =>
                  setUsageType(e.target.value as 'self' | 'heard')
                }
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {USAGE_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="medicalDomain"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Medical Specialty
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
        </div>

        {/* Section 3: Geographic Origin (69 Wilayas) & Speaker Demographics */}
        <div className="space-y-5 pt-2">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.studio.sec3Title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                onChange={(e) => handleWilayaChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="region"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.regionLabel}
              </label>
              <select
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {ALGERIA_REGIONS.map((reg) => (
                  <option key={reg.value} value={reg.value}>
                    {lang === 'ar' ? reg.labelAr : reg.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="languageVariety"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.varietyLabel}
              </label>
              <select
                id="languageVariety"
                value={languageVariety}
                onChange={(e) => setLanguageVariety(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {LANGUAGE_VARIETIES.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="speakerAgeRange"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.ageLabel}
              </label>
              <select
                id="speakerAgeRange"
                value={speakerAgeRange}
                onChange={(e) => setSpeakerAgeRange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {SPEAKER_AGE_RANGES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="speakerGender"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.studio.genderLabel}
              </label>
              <select
                id="speakerGender"
                value={speakerGender}
                onChange={(e) => setSpeakerGender(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {SPEAKER_GENDERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="usageContext"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.studio.contextLabel}
            </label>
            <textarea
              id="usageContext"
              rows={2}
              value={usageContext}
              onChange={(e) => setUsageContext(e.target.value)}
              placeholder={t.studio.contextPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        {/* Live Quality Screening Preview */}
        {qualityWarnings.length > 0 && (
          <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300">
            <span className="font-semibold">
              {t.mine.flaggedNotice}:{' '}
            </span>
            <span className="font-mono">{qualityWarnings.join(', ')}</span>
          </div>
        )}

        {/* Non-PII & Non-Diagnostic Confirmation */}
        <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={noPiiConfirmed}
              onChange={(e) => setNoPiiConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {t.studio.piiConfirmLabel}
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={submitting || (!consentAccepted && !editingRecord)}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{t.studio.saveDraft}</span>
          </button>

          <button
            type="submit"
            disabled={submitting || (!consentAccepted && !editingRecord)}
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
