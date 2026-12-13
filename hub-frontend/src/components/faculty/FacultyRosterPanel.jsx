'use client';

import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { SPORTS } from '../../lib/constants';
import { StatusPill } from '../StatusPill';
import { EmptyState } from '../SkeletonCard';

export default function FacultyRosterPanel() {
  const { activeSession, athletes, teamRegistrations, currentUser } = useSportsHub();
  const faculty = currentUser?.assigned_faculty || currentUser?.faculty || 'Engineering';

  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('All');

  const facultyAthletes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return athletes
      .filter((a) => a.session === activeSession && a.faculty === faculty)
      .filter((a) => sportFilter === 'All' || a.sport === sportFilter)
      .filter(
        (a) =>
          !q ||
          a.full_name.toLowerCase().includes(q) ||
          a.matric_number.toLowerCase().includes(q) ||
          a.athlete_code.toLowerCase().includes(q)
      );
  }, [athletes, activeSession, faculty, sportFilter, search]);

  const myTeams = useMemo(
    () =>
      teamRegistrations.filter(
        (tr) => tr.session === activeSession && tr.faculty === faculty
      ),
    [teamRegistrations, activeSession, faculty]
  );

  return (
    <div className="space-y-6">
      {/* Submitted Teams Status */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h3 className="font-display font-bold text-base text-[#0F172A]">
          Submitted Team Registrations ({myTeams.length})
        </h3>
        {myTeams.length === 0 ? (
          <p className="text-xs text-slate-500">No teams submitted yet for {activeSession}.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {myTeams.map((tr) => (
              <div
                key={tr.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#0F172A]">{tr.team_name}</p>
                  <p className="text-xs text-slate-500">
                    {tr.tournament_name} • {tr.entry_type} • {(tr.squad_codes || []).length} players
                  </p>
                </div>
                <StatusPill status={tr.approval_status} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Faculty Student Roster */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#0F172A]">
            Faculty of {faculty} Student-Athletes ({facultyAthletes.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs min-h-[38px]"
              />
            </div>
            <select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs min-h-[38px]"
            >
              <option value="All">All Sports</option>
              {SPORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {facultyAthletes.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No students match your filter"
              description="Students from your faculty will appear here once they submit their athlete profile."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Student-Athlete</th>
                  <th className="py-2.5 px-4">Department / Level</th>
                  <th className="py-2.5 px-4">Sport</th>
                  <th className="py-2.5 px-4">State</th>
                  <th className="py-2.5 px-4">Accreditation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facultyAthletes.map((a) => (
                  <tr key={a.athlete_code} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-[#0F172A]">{a.full_name}</p>
                      <p className="font-mono-tabular text-xs text-slate-500">
                        {a.matric_number} • {a.athlete_code}
                      </p>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600">
                      {a.department} ({a.level})
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium">{a.sport}</td>
                    <td className="py-2.5 px-4 text-xs">{a.state_of_origin}</td>
                    <td className="py-2.5 px-4">
                      <StatusPill status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
