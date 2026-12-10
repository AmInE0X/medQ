import { Languages } from 'lucide-react';
import { useLanguage } from '../lib/i18n.tsx';

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { t, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t.switchToLangAria}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 ${
        compact ? 'h-9 px-3 text-xs font-medium' : 'h-10 px-4 text-sm font-medium'
      }`}
    >
      <Languages className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
      <span className="font-arabic">{t.switchToLangLabel}</span>
    </button>
  );
}
