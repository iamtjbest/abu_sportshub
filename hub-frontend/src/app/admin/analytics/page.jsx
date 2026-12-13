'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Download, Printer, Award, RefreshCw, ShieldCheck, TrendingUp, Users, CheckCircle2, XCircle } from 'lucide-react';
import { useSportsHub } from '../../../context/SportsHubContext';
import { StatusPill } from '../../../components/StatusPill';
import OfficialApprovalsTable from '../../../components/admin/OfficialApprovalsTable';
import TeamApprovalsTable from '../../../components/admin/TeamApprovalsTable';
import TournamentManager from '../../../components/admin/TournamentManager';
import ComplaintsReviewPanel from '../../../components/admin/ComplaintsReviewPanel';

export default function ExecutiveAnalyticsPage() {
  const {
    activeSession,
    athletes,
    matches,
    standings,
    auditLogs,
    exportAthletesCSV,
    createNewSession,
    updateAthleteRecord,
  } = useSportsHub();

  const [nextSessionInput, setNextSessionInput] = useState('2027/2028');

  const sessionAthletes = useMemo(
    () => athletes.filter((a) => a.session === activeSession),
    [athletes, activeSession]
  );

  const sessionMatches = useMemo(
    () => matches.filter((m) => m.session === activeSession),
    [matches, activeSession]
  );

  const kpis = {
    totalStudents: sessionAthletes.length,
    accredited: sessionAthletes.filter((a) => a.status === 'accredited').length,
    faculties: new Set(sessionAthletes.map((a) => a.faculty)).size,
    states: new Set(sessionAthletes.map((a) => a.state_of_origin)).size,
    activeSports: new Set(sessionAthletes.map((a) => a.sport)).size,
    completedMatches: sessionMatches.filter((m) => m.status === 'completed').length,
  };

  const breakdownBy = (key) => {
    const counts = {};
    sessionAthletes.forEach((a) => {
      const val = a[key] || 'Unspecified';
      counts[val] = (counts[val] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  };

  const facultyBreakdown = useMemo(() => breakdownBy('faculty'), [sessionAthletes]);
  const sportBreakdown = useMemo(() => breakdownBy('sport'), [sessionAthletes]);
  const genderBreakdown = useMemo(() => breakdownBy('gender'), [sessionAthletes]);

  const awardsShortlist = useMemo(() => {
    const topScorer = [...sessionAthletes].sort((a, b) => (b.goals || 0) - (a.goals || 0))[0];
    const bestKeeper = [...sessionAthletes].sort(
      (a, b) => (b.clean_sheets || 0) - (a.clean_sheets || 0)
    )[0];

    const facMap = {};
    standings
      .filter((s) => s.session === activeSession)
      .forEach((s) => {
        facMap[s.entity_name] = (facMap[s.entity_name] || 0) + s.points;
      });
    const bestFaculty = Object.entries(facMap).sort((a, b) => b[1] - a[1])[0];
    const promising = sessionAthletes.find((a) => a.contingent_tag) || sessionAthletes[0];

    return [
      {
        title: 'Top Scorer',
        winner: topScorer ? `${topScorer.full_name} (${topScorer.goals || 0} goals)` : 'TBD',
        sub: topScorer ? `${topScorer.faculty} • ${topScorer.state_of_origin}` : '',
      },
      {
        title: 'Best Goalkeeper',
        winner: bestKeeper
          ? `${bestKeeper.full_name} (${bestKeeper.clean_sheets || 0} clean sheets)`
          : 'TBD',
        sub: bestKeeper ? `${bestKeeper.faculty}` : '',
      },
      {
        title: 'Best Faculty Team',
        winner: bestFaculty ? `${bestFaculty[0]} (${bestFaculty[1]} pts)` : 'TBD',
        sub: 'Overall Inter-Faculty Championship Leader',
      },
      {
        title: 'Most Promising Athlete',
        winner: promising ? promising.full_name : 'TBD',
        sub: promising ? `${promising.sport} • ${promising.faculty}` : '',
      },
    ];
  }, [sessionAthletes, standings, activeSession]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header + Exports */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
            Super Admin Command Center • {activeSession}
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">
            Directorate Approvals, Tournaments &amp; M&amp;E Analytics
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Approve Faculty Officials, accredit players, review team registrations, manage tournaments, and export legacy reports.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={exportAthletesCSV}
            className="px-4 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            Export Database (CSV)
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <Printer className="w-4 h-4" />
            Print / PDF Report
          </button>
        </div>
      </section>

      {/* Live M&E KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Students', val: kpis.totalStudents },
          { label: 'Accredited', val: kpis.accredited },
          { label: 'Faculties', val: kpis.faculties },
          { label: 'States', val: kpis.states },
          { label: 'Active Sports', val: kpis.activeSports },
          { label: 'Completed Events', val: kpis.completedMatches },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              {stat.label}
            </p>
            <p className="font-mono-tabular font-bold text-2xl text-[#006837] mt-1">
              {stat.val}
            </p>
          </div>
        ))}
      </div>

      {/* Modular Admin Management Panels */}
      <OfficialApprovalsTable />
      <TeamApprovalsTable />
      <TournamentManager />
      <ComplaintsReviewPanel />

      {/* Student-Athlete Details & Approvals */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#006837]" />
            <div>
              <h2 className="font-display font-bold text-lg text-[#0F172A]">
                Student-Athlete Details &amp; Accreditations ({sessionAthletes.length})
              </h2>
              <p className="text-xs text-slate-500">
                Verify student details, portal codes, registered competitions, and grant final accreditation.
              </p>
            </div>
          </div>
          <Link
            href="/committee"
            className="text-xs font-semibold text-[#006837] hover:underline whitespace-nowrap"
          >
            Open Full Committee &amp; State Lock Tools →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Student &amp; Code</th>
                <th className="py-3 px-4">Faculty / Sport</th>
                <th className="py-3 px-4">Competitions</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessionAthletes.map((a) => (
                <tr key={a.athlete_code} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0F172A]">{a.full_name}</p>
                    <p className="font-mono-tabular text-xs text-slate-500">
                      {a.athlete_code} • {a.matric_number}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-medium">{a.faculty} ({a.gender})</p>
                    <p className="text-slate-500">{a.sport}</p>
                  </td>
                  <td className="py-3 px-4">
                    {(a.competitions || []).length === 0 ? (
                      <span className="text-xs text-slate-400">None yet</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {a.competitions.map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#006837] border border-emerald-200 text-[10px] font-semibold whitespace-nowrap"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <StatusPill status={a.status} />
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() =>
                        updateAthleteRecord(
                          a.athlete_code,
                          { status: 'accredited', rejection_reason: null },
                          'ACCREDITED',
                          `Super Admin approved ${a.full_name}`
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#006837] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() =>
                        updateAthleteRecord(
                          a.athlete_code,
                          { status: 'rejected', rejection_reason: 'Super Admin Rejected' },
                          'REJECTED',
                          `Super Admin rejected ${a.full_name}`
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Participation Breakdown Charts */}
      <div className="grid md:grid-cols-3 gap-6">
        <BreakdownCard title="By Faculty" items={facultyBreakdown} total={kpis.totalStudents} />
        <BreakdownCard title="By Sport" items={sportBreakdown} total={kpis.totalStudents} />
        <BreakdownCard title="By Gender" items={genderBreakdown} total={kpis.totalStudents} />
      </div>

      {/* ABUSRC Sports Awards Shortlist */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#D97706]" />
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            ABUSRC Sports Awards Shortlist ({activeSession})
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {awardsShortlist.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                {item.title}
              </span>
              <p className="font-semibold text-sm text-[#0F172A]">{item.winner}</p>
              <p className="text-xs text-slate-500">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Session Rollover & Audit Trail */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="no-print bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-[#006837]" />
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Academic Session Rollover
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Archive <strong>{activeSession}</strong> and initialize the next administration&apos;s session.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createNewSession(nextSessionInput);
            }}
            className="flex gap-2"
          >
            <input
              required
              value={nextSessionInput}
              onChange={(e) => setNextSessionInput(e.target.value)}
              placeholder="e.g. 2027/2028"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono-tabular min-h-[44px]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold min-h-[44px]"
            >
              Initialize Session
            </button>
          </form>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#006837]" />
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Official Audit Trail
            </h2>
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2.5 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-bold text-[#006837]">
                    {log.action}
                  </span>
                  <span className="font-mono-tabular text-slate-400">{log.target_id}</span>
                </div>
                <p className="text-slate-700">{log.details}</p>
                <p className="text-[11px] text-slate-400">{log.actor_name}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function BreakdownCard({ title, items, total }) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-[#006837]" />
        <h3 className="font-display font-bold text-base text-[#0F172A]">{title}</h3>
      </div>
      <div className="space-y-2.5">
        {items.slice(0, 6).map(([label, count]) => {
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {count} ({pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#006837] rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
