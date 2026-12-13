'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useSportsHub } from '../context/SportsHubContext';

export default function ToastBanner() {
  const { toast } = useSportsHub();
  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'bg-red-700 text-white border-red-900'
      : toast.type === 'info'
      ? 'bg-[#0F172A] text-white border-slate-700'
      : 'bg-[#006837] text-white border-[#004D29]';

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${styles}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
