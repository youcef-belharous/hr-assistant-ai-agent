import { Calendar, Check, CheckCircle2, AlertTriangle, Pencil } from 'lucide-react';
import type { LeaveRequestDraft } from '../types/chat';
import type { Language } from '../data/hrPolicies';

export interface LeaveRequestCardProps {
  draft: LeaveRequestDraft;
  language: Language;
  onConfirm?: (draft: LeaveRequestDraft) => void;
  onEdit?: (draft: LeaveRequestDraft) => void;
}

const CARD_COPY = {
  en: {
    title: 'Annual Leave Request Draft',
    policyRef: 'POL-HR-101 · AL-02',
    requestDateLabel: 'Request date',
    leaveStartDateLabel: 'Leave start date',
    noticePeriodLabel: 'Notice period',
    noticeValue: (days: number, required: number) =>
      `${days} calendar ${days === 1 ? 'day' : 'days'} (min. ${required} calendar days)`,
    respectedLabel: 'Notice period respected',
    notRespectedLabel: 'Notice period not respected',
    statusLabels: {
      pending: 'Pending confirmation',
      confirmed: 'Confirmed',
      cancelled: 'Cancelled',
    },
    confirmButton: 'Confirm',
    confirmedButton: 'Confirmed',
    editButton: 'Edit',
  },
  de: {
    title: 'Urlaubsantrag (Entwurf)',
    policyRef: 'POL-HR-101 · AL-02',
    requestDateLabel: 'Antragsdatum',
    leaveStartDateLabel: 'Urlaubsbeginn',
    noticePeriodLabel: 'Ankündigungsfrist',
    noticeValue: (days: number, required: number) =>
      `${days} ${days === 1 ? 'Kalendertag' : 'Kalendertage'} (mind. ${required} Kalendertage)`,
    respectedLabel: 'Frist eingehalten',
    notRespectedLabel: 'Frist nicht eingehalten',
    statusLabels: {
      pending: 'Bestätigung ausstehend',
      confirmed: 'Bestätigt',
      cancelled: 'Storniert',
    },
    confirmButton: 'Bestätigen',
    confirmedButton: 'Bestätigt',
    editButton: 'Bearbeiten',
  },
} as const;

function formatPolicyDate(dateStr: string, language: Language): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }
  try {
    return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      timeZone: 'UTC',
    }).format(parsed);
  } catch {
    return dateStr;
  }
}

export function LeaveRequestCard({
  draft,
  language,
  onConfirm,
  onEdit,
}: LeaveRequestCardProps) {
  const copy = CARD_COPY[language];
  const isConfirmed = draft.status === 'confirmed';
  const isCancelled = draft.status === 'cancelled';
  const meetsNoticeRequirement =
    draft.eligible && draft.daysNotice >= draft.requiredDays;
  const canConfirm = draft.status === 'pending' && meetsNoticeRequirement;

  return (
    <section
      aria-label={copy.title}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs font-mono text-slate-500">{copy.policyRef}</div>
          <h3 className="text-base font-semibold text-slate-900 mt-0.5">{copy.title}</h3>
        </div>
        <span
          className={`text-xs font-semibold ${
            isConfirmed
              ? 'text-emerald-700'
              : isCancelled
                ? 'text-slate-500'
                : 'text-slate-700'
          }`}
        >
          {copy.statusLabels[draft.status]}
        </span>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div className="space-y-1">
          <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>{copy.requestDateLabel}</span>
          </dt>
          <dd className="font-mono tabular-nums font-medium text-slate-900">
            {formatPolicyDate(draft.requestDate, language)}
          </dd>
        </div>

        <div className="space-y-1">
          <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>{copy.leaveStartDateLabel}</span>
          </dt>
          <dd className="font-mono tabular-nums font-medium text-slate-900">
            {formatPolicyDate(draft.leaveStartDate, language)}
          </dd>
        </div>
      </dl>

      <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
        <div>
          <div className="text-xs font-medium text-slate-500">{copy.noticePeriodLabel}</div>
          <div className="font-mono tabular-nums text-slate-900 mt-0.5">
            {copy.noticeValue(draft.daysNotice, draft.requiredDays)}
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            meetsNoticeRequirement ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {meetsNoticeRequirement ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{meetsNoticeRequirement ? copy.respectedLabel : copy.notRespectedLabel}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => onEdit?.(draft)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{copy.editButton}</span>
        </button>

        <button
          type="button"
          disabled={!canConfirm}
          onClick={() => onConfirm?.(draft)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isConfirmed ? copy.confirmedButton : copy.confirmButton}</span>
        </button>
      </div>
    </section>
  );
}
