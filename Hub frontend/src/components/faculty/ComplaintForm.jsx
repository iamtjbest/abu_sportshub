'use client';

import React, { useState } from 'react';
import { MessageSquareWarning, Send } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { COMPLAINT_CATEGORIES } from '../../lib/constants';
import { StatusPill } from '../StatusPill';

export default function ComplaintForm() {
  const { competitions, complaints, currentUser, fileComplaint } = useSportsHub();
  const faculty = currentUser?.assigned_faculty || currentUser?.faculty || 'Engineering';

  const [form, setForm] = useState({
    tournamentSlug: competitions[0]?.slug || '',
    category: COMPLAINT_CATEGORIES[0],
    subject: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const myComplaints = complaints.filter((c) => c.faculty === faculty);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fileComplaint(form);
      setForm({
        tournamentSlug: competitions[0]?.slug || '',
        category: COMPLAINT_CATEGORIES[0],
        subject: '',
        description: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 space-y-4"
      >
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="w-5 h-5 text-[#D97706]" />
          <h3 className="font-display font-bold text-lg text-[#0F172A]">
            File Official Complaint / Dispute
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Tournament
            </label>
            <select
              value={form.tournamentSlug}
              onChange={(e) => setForm({ ...form, tournamentSlug: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
            >
              {competitions.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.shortName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
            >
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Subject *</label>
          <input
            required
            placeholder="Brief title of your complaint or appeal"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Details *</label>
          <textarea
            required
            rows={4}
            placeholder="Describe the incident, player matric/code, or matchday issue..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Submitting...' : 'Submit Complaint to Super Admin'}
        </button>
      </form>

      <section className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h3 className="font-display font-bold text-base text-[#0F172A]">
          Submitted Faculty Complaints ({myComplaints.length})
        </h3>
        {myComplaints.length === 0 ? (
          <p className="text-xs text-slate-500">No complaints filed by Faculty of {faculty}.</p>
        ) : (
          <div className="space-y-3">
            {myComplaints.map((c) => (
              <div key={c.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">{c.category}</span>
                  <StatusPill status={c.status} />
                </div>
                <p className="font-semibold text-sm text-[#0F172A]">{c.subject}</p>
                <p className="text-xs text-slate-600">{c.description}</p>
                {c.resolution_notes && (
                  <p className="text-xs text-[#006837] bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    <strong>Resolution:</strong> {c.resolution_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
