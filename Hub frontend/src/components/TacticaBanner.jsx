import React from 'react';
import { ExternalLink, Activity } from 'lucide-react';

export default function TacticaBanner() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
          <Activity className="w-4 h-4 text-[#D97706]" />
        </span>
        <p className="text-xs text-slate-600">
          <strong className="text-[#0F172A]">Technical Partner: Tactica</strong> — Live football analytics &amp; matchday telemetry.
        </p>
      </div>

      <a
        href="https://tacticaengine.com"
        target="_blank"
        rel="noreferrer"
        className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
      >
        Match Centre <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
