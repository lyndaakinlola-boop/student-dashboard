import React from 'react';

const TONE_MAP: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  registered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  pending_verification: 'bg-amber-50 text-amber-800 border-amber-200',
  in_review: 'bg-blue-50 text-[#174A8B] border-blue-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  new: 'bg-blue-50 text-[#174A8B] border-blue-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  failed: 'bg-red-50 text-red-800 border-red-200',
  suspended: 'bg-red-50 text-red-800 border-red-200',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls = TONE_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
};
