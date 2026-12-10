import { CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import type { UserProfile } from '../types/medquest.ts';

interface ProfileSettingsViewProps {
  user: UserProfile;
  onUpdated: () => void;
}

export function ProfileSettingsView({
  user,
  onUpdated,
}: ProfileSettingsViewProps) {
  const { t } = useLanguage();
  const [medicalSpecialty, setMedicalSpecialty] = useState(
    user.medicalSpecialty || '',
  );
  const [institution, setInstitution] = useState(user.institution || '');
  const [licenseReference, setLicenseReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await authFetch('/api/profile/doctor-verification', {
        method: 'POST',
        body: JSON.stringify({
          medicalSpecialty,
          institution,
          licenseReference,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit verification request.');
      }
      setSuccess(t.profile.submittedSuccess);
      setLicenseReference('');
      onUpdated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.profile.subtitle}
        </p>
      </div>

      {/* Account Overview */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {user.displayName || 'Researcher Account'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
          </div>

          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {t.profile.roleLabel} <span className="font-mono">{user.role}</span> ·{' '}
            {user.doctorVerified ? (
              <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {t.profile.verifiedPhysician}
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                {t.profile.verificationLabel} {user.verificationStatus}
              </span>
            )}
          </div>
        </div>

        {user.verificationNotes && (
          <p className="text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800">
            {t.profile.adminNote} {user.verificationNotes}
          </p>
        )}
      </div>

      {/* Verification Request Form */}
      {!user.doctorVerified && (
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5"
        >
          <div className="flex items-start gap-3">
            <Stethoscope
              className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.profile.applyTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t.profile.applySub}
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="p-3.5 rounded-lg border border-teal-200 dark:border-teal-900/60 bg-teal-50 dark:bg-teal-950/40 text-sm text-teal-900 dark:text-teal-200 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="medicalSpecialty"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.profile.specialtyLabel} <span className="text-rose-600">*</span>
              </label>
              <input
                id="medicalSpecialty"
                type="text"
                required
                value={medicalSpecialty}
                onChange={(e) => setMedicalSpecialty(e.target.value)}
                placeholder={t.profile.specialtyPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="institution"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.profile.institutionLabel} <span className="text-rose-600">*</span>
              </label>
              <input
                id="institution"
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder={t.profile.institutionPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="licenseReference"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.profile.licenseLabel} <span className="text-rose-600">*</span>
            </label>
            <input
              id="licenseReference"
              type="text"
              required
              value={licenseReference}
              onChange={(e) => setLicenseReference(e.target.value)}
              placeholder={t.profile.licensePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting
              ? t.profile.submitting
              : user.verificationStatus === 'pending'
                ? t.profile.updateApp
                : t.profile.submitApp}
          </button>
        </form>
      )}
    </div>
  );
}
