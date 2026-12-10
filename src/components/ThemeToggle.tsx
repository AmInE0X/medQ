import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n.tsx';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('medquest-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('medquest-theme', 'light');
    }
  }, [isDark]);

  return (
    <button
      type="button"
      onClick={() => setIsDark((prev) => !prev)}
      aria-label={isDark ? t.theme.toLight : t.theme.toDark}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 whitespace-nowrap shrink-0 ${
        compact ? 'h-9 px-3 text-xs font-medium' : 'h-10 px-4 text-sm font-medium'
      }`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-teal-400" aria-hidden="true" />
          <span>{t.theme.light}</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-slate-600" aria-hidden="true" />
          <span>{t.theme.dark}</span>
        </>
      )}
    </button>
  );
}
