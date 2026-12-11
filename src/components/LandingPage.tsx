import { ArrowRight, BookOpen, ShieldCheck, Stethoscope } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n.tsx';
import { LanguageToggle } from './LanguageToggle.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

interface PublicOverview {
  approvedExpressions: number;
  coveredWilayas: number;
  verifiedPhysicians: number;
}

interface LandingPageProps {
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

export function LandingPage({
  onSignIn,
  signingIn,
  authError,
}: LandingPageProps) {
  const { t } = useLanguage();
  const [overview, setOverview] = useState<PublicOverview>({
    approvedExpressions: 0,
    coveredWilayas: 0,
    verifiedPhysicians: 0,
  });
  const [imageLoaded, setImageLoaded] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/public/overview')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setOverview(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Three-zone Top Bar Contract */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#methodology"
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.methodology}
            </a>
            <a
              href="#governance"
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.governance}
            </a>
            <a
              href="#corpus"
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.researchCorpus}
            </a>
            <a
              href="#ethics"
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.ethics}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {signingIn ? t.auth.connecting : t.auth.signInWithGoogle}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-10 lg:pt-14 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-teal-700 dark:text-teal-400 tracking-wide">
                    {t.landing.kicker}
                  </p>
                  <LanguageToggle compact />
                </div>

                <h1
                  className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.16]"
                  style={{ textWrap: 'balance' }}
                >
                  {t.landing.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {t.landing.heroDesc}
                </p>
              </div>

              <div className="space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
                  >
                    {authError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={signingIn}
                    className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <span>
                      {signingIn ? t.auth.signingIn : t.auth.continueWithGoogle}
                    </span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </button>

                  <a
                    href="#methodology"
                    className="inline-flex items-center px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.landing.reviewProtocol}
                  </a>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.landing.disclaimer}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                {imageLoaded ? (
                  <img
                    src="/src/assets/images/hero_medical_research_1796905532475.jpg"
                    alt="Medical researchers and clinicians reviewing bilingual clinical reference notebooks at a research workstation"
                    referrerPolicy="no-referrer"
                    onError={() => setImageLoaded(false)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-slate-100 to-teal-50 dark:from-slate-900 dark:to-slate-800">
                    <Stethoscope className="w-12 h-12 text-teal-700 dark:text-teal-400 mb-3" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t.landing.heroFallbackTitle}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width Corpus Strip below Hero Split */}
          <div
            id="corpus"
            className="mt-10 grid grid-cols-1 sm:grid-cols-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-slate-800"
          >
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.approvedEntries}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {overview.approvedExpressions}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.wilayasRepresented}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {overview.coveredWilayas}{' '}
                <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                  / 69
                </span>
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.verifiedReviewers}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {overview.verifiedPhysicians}
              </p>
            </div>
          </div>
        </section>

        {/* Methodology Asymmetric Grid */}
        <section
          id="methodology"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-14"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {t.landing.methodologyTitle}
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.landing.methodologyDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {t.landing.step1Title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    {t.landing.step1Desc}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.landing.originalLabel}
                    </p>
                    <p
                      className="mt-1 font-arabic font-medium text-slate-900 dark:text-slate-100"
                      dir="rtl"
                    >
                      الجاير راه يحرق في صدري
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.landing.mappedLabel}
                    </p>
                    <p className="mt-1 font-medium text-teal-700 dark:text-teal-400">
                      Pyrosis / Epigastric Heartburn · 25 - Constantine
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
                <Stethoscope
                  className="w-5 h-5 text-teal-700 dark:text-teal-400"
                  aria-hidden="true"
                />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.landing.step2Title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.landing.step2Desc}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Governance & Ethics */}
        <section
          id="governance"
          className="border-t border-slate-200 dark:border-slate-800 py-14"
        >
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <ShieldCheck
                className="w-5 h-5 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.landing.gov1Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.landing.gov1Desc}
              </p>
            </div>

            <div
              id="ethics"
              className="p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
            >
              <BookOpen
                className="w-5 h-5 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.landing.gov2Title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.landing.gov2Desc}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {t.landing.footerBrand}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.landing.footerNote}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageToggle compact />
            <ThemeToggle compact />
          </div>
        </div>
      </footer>
    </div>
  );
}
