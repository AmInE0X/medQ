import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileEdit,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n.tsx';
import type { ContributionStatus } from '../types/medquest.ts';

const STATUS_STYLE: Record<
  ContributionStatus,
  { colorClass: string; Icon: typeof CheckCircle2 }
> = {
  draft: {
    colorClass: 'text-slate-600 dark:text-slate-400',
    Icon: FileEdit,
  },
  pending_review: {
    colorClass: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  },
  approved: {
    colorClass: 'text-teal-700 dark:text-teal-400',
    Icon: CheckCircle2,
  },
  needs_revision: {
    colorClass: 'text-orange-700 dark:text-orange-400',
    Icon: AlertCircle,
  },
  rejected: {
    colorClass: 'text-rose-700 dark:text-rose-400',
    Icon: XCircle,
  },
};

export function StatusText({ status }: { status: ContributionStatus }) {
  const { t } = useLanguage();
  const meta = STATUS_STYLE[status] ?? STATUS_STYLE.pending_review;
  const Icon = meta.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${meta.colorClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t.status[status]}</span>
    </span>
  );
}
