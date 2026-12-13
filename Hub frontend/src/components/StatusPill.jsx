import React from 'react';

export function StatusPill({ status }) {
  const normalized = (status || '').toLowerCase();

  let classes = 'bg-slate-100 text-slate-700';
  let label = status;

  if (normalized === 'accredited' || normalized === 'completed' || normalized === 'verified') {
    classes = 'bg-[#DCFCE7] text-[#15803D]';
    if (normalized === 'accredited') label = 'Accredited';
  } else if (
    normalized === 'pending' ||
    normalized === 'ambassador_verified' ||
    normalized === 'registration open' ||
    normalized === 'upcoming'
  ) {
    classes = 'bg-[#FEF3C7] text-[#B45309]';
    if (normalized === 'ambassador_verified') label = 'Ambassador Verified';
    if (normalized === 'pending') label = 'Pending';
  } else if (
    normalized === 'rejected' ||
    normalized === 'suspended' ||
    normalized === 'live' ||
    normalized === 'quarterfinals live'
  ) {
    classes = 'bg-[#FEE2E2] text-[#B91C1C]';
  } else if (normalized === 'postponed') {
    classes = 'bg-slate-200 text-slate-700';
  } else if (normalized === 'ongoing') {
    classes = 'bg-emerald-100 text-[#006837]';
  }

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider leading-none ${classes}`}
    >
      {normalized === 'live' && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C] mr-1.5 animate-pulse" />
      )}
      {label}
    </span>
  );
}
