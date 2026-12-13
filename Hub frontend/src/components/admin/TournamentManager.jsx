'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trophy, Plus, Pencil, X } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { SPORTS } from '../../lib/constants';
import { StatusPill } from '../StatusPill';

export default function TournamentManager() {
  const { activeSession, competitions, createTournament, updateTournament } = useSportsHub();

  const [editingComp, setEditingComp] = useState(null);
  const [tForm, setTForm] = useState({
    name: '',
    shortName: '',
    scope: 'inter_faculty',
    scopeLabel: 'By Faculty',
    format: 'Group Stage + Knockout',
    sport: 'Football',
    window: '',
    status: 'Registration Open',
    max_squad_size: 22,
    rulebook_content: '',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    const created = await createTournament(tForm);
    if (created) {
      setTForm({
        name: '',
        shortName: '',
        scope: 'inter_faculty',
        scopeLabel: 'By Faculty',
        format: 'Group Stage + Knockout',
        sport: 'Football',
        window: '',
        status: 'Registration Open',
        max_squad_size: 22,
        rulebook_content: '',
      });
    }
  };

  return (
    <section className="no-print bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Trophy className="w-5 h-5 text-[#006837]" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Create &amp; Manage Tournaments ({activeSession})
          </h2>
          <p className="text-xs text-slate-500">
            Publish tournaments, open/close registration, and attach official rulebook clauses.
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="space-y-3">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            placeholder="Tournament Name"
            value={tForm.name}
            onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
          <input
            placeholder="Short Label"
            value={tForm.shortName}
            onChange={(e) => setTForm({ ...tForm, shortName: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
          <select
            value={tForm.scope}
            onChange={(e) => {
              const scope = e.target.value;
              const scopeLabel =
                scope === 'interstate'
                  ? 'By State of Origin'
                  : scope === 'talent_id'
                  ? 'University-Wide'
                  : 'By Faculty';
              setTForm({ ...tForm, scope, scopeLabel });
            }}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          >
            <option value="asl">Abusite Super League (ASL)</option>
            <option value="ramadan_cup">Ramadan Cup</option>
            <option value="inter_faculty">Inter-Faculty</option>
            <option value="interstate">Interstate</option>
            <option value="talent_id">University-Wide</option>
          </select>
          <select
            value={tForm.sport}
            onChange={(e) => setTForm({ ...tForm, sport: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          >
            <option>All Sports</option>
            {SPORTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input
            placeholder="Format (e.g. 12-Team League)"
            value={tForm.format}
            onChange={(e) => setTForm({ ...tForm, format: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
          <input
            placeholder="Window (e.g. Apr 1 – Apr 20, 2027)"
            value={tForm.window}
            onChange={(e) => setTForm({ ...tForm, window: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
          <select
            value={tForm.status}
            onChange={(e) => setTForm({ ...tForm, status: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          >
            <option>Registration Open</option>
            <option>Upcoming</option>
            <option>Ongoing</option>
            <option>Closed</option>
          </select>
          <button
            type="submit"
            className="bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm rounded-lg px-4 py-2 min-h-[44px] inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Tournament
          </button>
        </div>
        <textarea
          rows={2}
          placeholder="Official Tournament Rulebook clauses (shown to Faculty Officials during registration)..."
          value={tForm.rulebook_content}
          onChange={(e) => setTForm({ ...tForm, rulebook_content: e.target.value })}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
        />
      </form>

      {/* Active Tournaments */}
      <div className="pt-3 border-t border-slate-100 space-y-3">
        <div className="flex flex-wrap gap-2">
          {competitions.map((c) => (
            <div
              key={c.slug}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium"
            >
              <Link
                href={`/competitions/${c.slug}`}
                className="hover:text-[#006837] font-semibold whitespace-nowrap"
              >
                {c.shortName}
              </Link>
              <StatusPill status={c.registration_open ? 'Registration Open' : c.status} />
              <button
                type="button"
                onClick={() => setEditingComp({ ...c })}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-[#006837]"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {editingComp && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateTournament(editingComp.slug, editingComp);
              setEditingComp(null);
            }}
            className="p-4 rounded-xl bg-slate-50 border border-[#006837] space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-[#006837]">
                Edit Tournament: {editingComp.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingComp(null)}
                className="p-1 rounded hover:bg-slate-200 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                value={editingComp.name}
                onChange={(e) => setEditingComp({ ...editingComp, name: e.target.value })}
                className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white min-h-[40px]"
              />
              <input
                required
                value={editingComp.shortName}
                onChange={(e) => setEditingComp({ ...editingComp, shortName: e.target.value })}
                className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white min-h-[40px]"
              />
              <select
                value={editingComp.registration_open ? 'open' : 'closed'}
                onChange={(e) =>
                  setEditingComp({
                    ...editingComp,
                    registration_open: e.target.value === 'open',
                    status: e.target.value === 'open' ? 'Registration Open' : 'Ongoing',
                  })
                }
                className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white min-h-[40px]"
              >
                <option value="open">Registration Open</option>
                <option value="closed">Registration Closed</option>
              </select>
              <button
                type="submit"
                className="bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-xs rounded-lg px-4 py-2 min-h-[40px]"
              >
                Save Changes
              </button>
            </div>
            <textarea
              rows={2}
              value={editingComp.rulebook_content || ''}
              onChange={(e) =>
                setEditingComp({ ...editingComp, rulebook_content: e.target.value })
              }
              placeholder="Rulebook clauses..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
            />
          </form>
        )}
      </div>
    </section>
  );
}
