'use client';

import React, { useState } from 'react';
import { MessageSquareWarning, CheckCircle2 } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { StatusPill } from '../StatusPill';

export default function ComplaintsReviewPanel() {
  const { complaints, resolveComplaint } = useSportsHub();
  const [notesMap, setNotesMap] = useState({});

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquareWarning className="w-5 h-5 text-[#D97706]" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Filed Complaints &amp; Disputes ({complaints.length})
          </h2>
          <p className="text-xs text-slate-500">
            Review and resolve official disputes submitted by Faculty DOS and Ambassadors.
          </p>
        </div>
      </div>

      {complaints.length === 0 ? (
        <p className="text-xs text-slate-500">No complaints filed.</p>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#006837]">
                  {c.faculty} • {c.category}
                </span>
                <StatusPill status={c.status} />
              </div>
              <p className="font-semibold text-sm text-[#0F172A]">{c.subject}</p>
              <p className="text-xs text-slate-600">{c.description}</p>
              <p className="text-[11px] text-slate-400">Filed by: {c.filed_by_name}</p>

              {c.status !== 'resolved' && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                  <input
                    placeholder="Enter resolution notes..."
                    value={notesMap[c.id] || ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [c.id]: e.target.value })}
                    className="flex-1 min-w-[200px] border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      resolveComplaint(c.id, 'resolved', notesMap[c.id] || 'Resolved by Super Admin')
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#006837] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
