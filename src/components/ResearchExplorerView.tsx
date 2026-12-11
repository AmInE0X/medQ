import { Download, MapPin, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { authDownload, authFetch } from '../lib/firebase.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  ALGERIA_REGIONS,
  ALGERIA_WILAYAS,
  BODY_PARTS,
  DURATION_OPTIONS,
  MEDICAL_DOMAINS,
  SEVERITY_OPTIONS,
} from '../shared/algeria-data.ts';
import type { ResearchRecord, WilayaStat } from '../types/medquest.ts';

export function ResearchExplorerView() {
  const { lang, t } = useLanguage();
  const [records, setRecords] = useState<ResearchRecord[]>([]);
  const [wilayaSummary, setWilayaSummary] = useState<WilayaStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [wilayaFilter, setWilayaFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [includeDemo, setIncludeDemo] = useState(true);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (wilayaFilter !== 'all') params.set('wilayaCode', wilayaFilter);
    if (regionFilter !== 'all') params.set('region', regionFilter);
    if (domainFilter !== 'all') params.set('medicalDomain', domainFilter);
    params.set('includeDemo', String(includeDemo));
    return params.toString();
  }, [searchQuery, wilayaFilter, regionFilter, domainFilter, includeDemo]);

  const loadCorpus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQueryString();
      const res = await authFetch(`/api/research?${qs}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load verified dataset.');
      }
      setRecords(data.records ?? []);
      setWilayaSummary(data.wilayaSummary ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to query research dataset.',
      );
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCorpus();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadCorpus]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError(null);
    try {
      const qs = buildQueryString();
      await authDownload(
        `/api/research/export?format=csv&${qs}`,
        'medquest-verified-corpus.csv',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dataset export failed.');
    } finally {
      setExporting(false);
    }
  };

  const maxWilayaCount = useMemo(
    () => Math.max(1, ...wilayaSummary.map((w) => w.count)),
    [wilayaSummary],
  );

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {t.explorer.kicker}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.explorer.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.explorer.subtitle}
          </p>
        </div>

        <button
          type="button"
          disabled={exporting || records.length === 0}
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {exporting ? t.explorer.exportingCsv : t.explorer.downloadCsv}
          </span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.explorer.searchPlaceholder}
              aria-label={t.explorer.searchPlaceholder}
              className="w-full ps-9 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={t.explorer.allWilayas}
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

          <div className="md:col-span-2">
            <select
              aria-label={t.explorer.allRegions}
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="all">{t.explorer.allRegions}</option>
              {ALGERIA_REGIONS.map((reg) => (
                <option key={reg.value} value={reg.value}>
                  {lang === 'ar' ? reg.labelAr : reg.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={t.explorer.allDomains}
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="all">{t.explorer.allDomains}</option>
              {MEDICAL_DOMAINS.map((domain) => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{t.explorer.includeDemo}</span>
          </label>
          <span className="tabular-nums font-medium">
            {records.length}{' '}
            {records.length === 1
              ? t.explorer.matchedRecord
              : t.explorer.matchedRecords}
          </span>
        </div>
      </div>

      {/* Wilaya Geographic Summary */}
      {wilayaSummary.length > 0 && (
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin
                className="w-4 h-4 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <span>{t.explorer.geoDist}</span>
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {wilayaSummary.length} / {ALGERIA_WILAYAS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {wilayaSummary.slice(0, 8).map((w) => (
              <button
                key={w.wilayaCode}
                type="button"
                onClick={() =>
                  setWilayaFilter((prev) =>
                    prev === w.wilayaCode ? 'all' : w.wilayaCode,
                  )
                }
                className={`text-start p-3 rounded-lg border transition-colors ${
                  wilayaFilter === w.wilayaCode
                    ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                  <span>
                    {w.wilayaCode} - {w.wilayaName}
                  </span>
                  <span className="font-mono">{w.count}</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 dark:bg-teal-500 rounded-full"
                    style={{
                      width: `${Math.round((w.count / maxWilayaCount) * 100)}%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
      ) : records.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.explorer.emptyTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.explorer.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">{t.explorer.colDarija}</th>
                <th className="py-3 px-4">{t.explorer.colMapping}</th>
                <th className="py-3 px-4">{t.explorer.colWilayas}</th>
                <th className="py-3 px-4">{t.explorer.colDetails}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 align-top">
              {records.map((rec) => (
                <tr
                  key={rec.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-4 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    #{rec.id}
                    {rec.isDemo && (
                      <div className="mt-1 text-[11px] font-sans font-semibold text-amber-700 dark:text-amber-400">
                        {t.explorer.demoTag}
                      </div>
                    )}
                  </td>

                  <td className="py-4 px-4 min-w-[240px]">
                    <p
                      className="text-base font-semibold text-slate-900 dark:text-white font-arabic"
                      dir="rtl"
                    >
                      {rec.darijaExpression}
                    </p>
                    {(rec.darijaNormalized || rec.transliteration) && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {rec.darijaNormalized && (
                          <span className="font-arabic" dir="rtl">
                            {rec.darijaNormalized}
                          </span>
                        )}
                        {rec.darijaNormalized && rec.transliteration ? ' · ' : ''}
                        {rec.transliteration}
                      </p>
                    )}
                    <p
                      className="mt-2 text-xs text-slate-700 dark:text-slate-300 font-arabic leading-relaxed"
                      dir="rtl"
                    >
                      {rec.exampleSentence}
                    </p>
                    {rec.audioDataUrl && (
                      <audio
                        controls
                        src={rec.audioDataUrl}
                        className="w-full h-8 mt-2"
                      />
                    )}
                  </td>

                  <td className="py-4 px-4 min-w-[200px]">
                    <p
                      className="font-arabic font-semibold text-slate-900 dark:text-white"
                      dir="rtl"
                    >
                      {rec.msa}
                    </p>
                    <p className="mt-0.5 font-medium text-teal-700 dark:text-teal-400">
                      {rec.standardSymptom}
                    </p>
                    {rec.standardCode && (
                      <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {rec.standardCode}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {rec.medicalDomain}
                    </p>
                  </td>

                  <td className="py-4 px-4 min-w-[200px] text-xs tabular-nums">
                    <div className="space-y-1">
                      {rec.wilayasUsing.map((w) => (
                        <div
                          key={w.wilayaCode}
                          className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                        >
                          <span>
                            {w.wilayaCode} - {w.wilayaName} ({w.region})
                          </span>
                          <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                            ×{w.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>

                  <td className="py-4 px-4 min-w-[170px] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <p>{labelBodyPart(rec.bodyPart)}</p>
                    <p>
                      {labelSeverity(rec.severity)} ·{' '}
                      {labelDuration(rec.duration)}
                    </p>
                    <p className="font-mono text-slate-500 dark:text-slate-400">
                      {rec.languageVariety}
                    </p>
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
