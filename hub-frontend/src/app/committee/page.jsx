'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Lock,
  AlertTriangle,
  ClipboardList,
  Users,
  BarChart3,
  Award,
} from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { FACULTIES, NIGERIAN_STATES, SPORTS, COMPETITIONS } from '../../lib/constants';
import { StatusPill } from '../../components/StatusPill';

export default function CommitteeDashboardPage() {
  const {
    activeSession,
    competitions,
    athletes,
    currentUser,
    updateAthleteRecord,
    bulkApproveAthletes,
    submitTeamRegistration,
  } = useSportsHub();

  const isSuperAdmin = currentUser?.role === 'super_admin';

  const [activeTab, setActiveTab] = useState('accreditation');
  const [selectedTournament, setSelectedTournament] = useState(competitions[0] || null);
  const [rosterFaculty, setRosterFaculty] = useState('All');
  const [rosterGender, setRosterGender] = useState('All');
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterCodes, setRosterCodes] = useState([]);
  const [facultyFilter, setFacultyFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [sportFilter, setSportFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [compFilter, setCompFilter] = useState('All');
  const [selectedCodes, setSelectedCodes] = useState([]);

  const sessionAthletes = useMemo(
    () => athletes.filter((a) => a.session === activeSession),
    [athletes, activeSession]
  );

  const filtered = useMemo(() => {
    return sessionAthletes.filter((a) => {
      if (facultyFilter !== 'All' && a.faculty !== facultyFilter) return false;
      if (stateFilter !== 'All' && a.state_of_origin !== stateFilter) return false;
      if (sportFilter !== 'All' && a.sport !== sportFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (compFilter !== 'All' && !(a.competitions || []).includes(compFilter)) return false;
      return true;
    });
  }, [sessionAthletes, facultyFilter, stateFilter, sportFilter, statusFilter, compFilter]);

  const facultyCounters = useMemo(() => {
    const map = {};
    sessionAthletes.forEach((a) => {
      if (!map[a.faculty]) map[a.faculty] = { total: 0, accredited: 0 };
      map[a.faculty].total += 1;
      if (a.status === 'accredited') map[a.faculty].accredited += 1;
    });
    return Object.entries(map).sort((a, b) => b[1].accredited - a[1].accredited);
  }, [sessionAthletes]);

  const stateCounters = useMemo(() => {
    const map = {};
    sessionAthletes.forEach((a) => {
      if (!map[a.state_of_origin]) map[a.state_of_origin] = { total: 0, verified: 0 };
      map[a.state_of_origin].total += 1;
      if (a.state_verified) map[a.state_of_origin].verified += 1;
    });
    return Object.entries(map).sort((a, b) => b[1].verified - a[1].verified);
  }, [sessionAthletes]);

  const toggleSelect = (code) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleBulkApprove = async () => {
    await bulkApproveAthletes(selectedCodes);
    setSelectedCodes([]);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
            Competition Committee Operations • {activeSession}
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">
            Central Accreditation &amp; Roster Control
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Final Faculty sign-off, Interstate State of Origin verification &amp; locking, school contingent tagging, and disciplinary bans.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/committee/logger"
            className="px-4 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <ClipboardList className="w-4 h-4" />
            Pitch-Side Match Logger
          </Link>
          <Link
            href="/admin/analytics"
            className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <BarChart3 className="w-4 h-4" />
            Executive KPIs
          </Link>
        </div>
      </section>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'register-players', label: 'Register Players for Tournaments' },
          { id: 'accreditation', label: 'Accreditation Queue' },
          { id: 'interstate', label: 'Interstate State Verification' },
          { id: 'counters', label: 'Team & State Counters' },
          { id: 'disciplinary', label: 'Disciplinary & Suspensions' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold min-h-[44px] whitespace-nowrap transition ${
              activeTab === t.id
                ? 'bg-[#006837] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 0: REGISTER PLAYERS FOR TOURNAMENTS (Ambassadors, Committee & Super Admin) */}
      {activeTab === 'register-players' && (
        <div className="space-y-6">
          {/* Tournaments Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {competitions.map((comp) => {
              const isSelected = selectedTournament?.slug === comp.slug;
              const enrolledCount = sessionAthletes.filter((a) =>
                (a.competitions || []).includes(comp.name)
              ).length;
              return (
                <div
                  key={comp.slug}
                  className={`rounded-xl border p-4 bg-white transition flex flex-col justify-between gap-3 ${
                    isSelected ? 'border-[#006837] ring-1 ring-[#006837]' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {comp.scopeLabel}
                      </span>
                      <StatusPill status={comp.status} />
                    </div>
                    <h3 className="font-semibold text-sm text-[#0F172A]">{comp.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {enrolledCount} player(s) currently registered
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTournament(comp);
                      setRosterCodes([]);
                    }}
                    className={`w-full py-2 rounded-lg text-xs font-semibold min-h-[40px] transition ${
                      isSelected
                        ? 'bg-[#006837] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-[#0F172A]'
                    }`}
                  >
                    {isSelected ? 'Selecting Players Below' : 'Register Players'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Player Selection Roster */}
          {selectedTournament && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-base text-[#0F172A]">
                    Select Players for: {selectedTournament.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Filter registered students by Faculty and Gender, then submit your squad.
                  </p>
                </div>
                {rosterCodes.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await submitTeamRegistration({
                        tournament: selectedTournament,
                        teamName: `${rosterFaculty === 'All' ? 'ABU' : rosterFaculty} Selection`,
                        faculty: rosterFaculty === 'All' ? 'Engineering' : rosterFaculty,
                        entryType: 'Main League Team',
                        squadCodes: rosterCodes,
                        rulebookAccepted: true,
                      });
                      setRosterCodes([]);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold whitespace-nowrap min-h-[40px]"
                  >
                    Submit {rosterCodes.length} Selected Player(s)
                  </button>
                )}
              </div>

              <div className="p-4 border-b border-slate-200 grid sm:grid-cols-3 gap-3">
                <input
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  placeholder="Search name or matric..."
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs min-h-[40px]"
                />
                <select
                  value={rosterFaculty}
                  onChange={(e) => setRosterFaculty(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="All">All Faculties</option>
                  {FACULTIES.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                <select
                  value={rosterGender}
                  onChange={(e) => setRosterGender(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="All">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-3 px-3 w-8"></th>
                      <th className="py-3 px-3">Student-Athlete</th>
                      <th className="py-3 px-3">Faculty / Gender</th>
                      <th className="py-3 px-3">Sport</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Tournament Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sessionAthletes
                      .filter((a) => {
                        if (rosterFaculty !== 'All' && a.faculty !== rosterFaculty) return false;
                        if (rosterGender !== 'All' && a.gender !== rosterGender) return false;
                        const q = rosterSearch.trim().toLowerCase();
                        if (
                          q &&
                          !a.full_name.toLowerCase().includes(q) &&
                          !a.matric_number.toLowerCase().includes(q)
                        ) {
                          return false;
                        }
                        return true;
                      })
                      .map((a) => {
                        const alreadyIn = (a.competitions || []).includes(selectedTournament.name);
                        const checked = rosterCodes.includes(a.athlete_code);
                        return (
                          <tr key={a.athlete_code} className="hover:bg-slate-50">
                            <td className="py-3 px-3">
                              <input
                                type="checkbox"
                                disabled={alreadyIn}
                                checked={alreadyIn || checked}
                                onChange={() =>
                                  setRosterCodes((prev) =>
                                    prev.includes(a.athlete_code)
                                      ? prev.filter((c) => c !== a.athlete_code)
                                      : [...prev, a.athlete_code]
                                  )
                                }
                                className="accent-[#006837]"
                              />
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-semibold text-[#0F172A]">{a.full_name}</p>
                              <p className="font-mono-tabular text-xs text-slate-500">
                                {a.matric_number} • {a.athlete_code}
                              </p>
                            </td>
                            <td className="py-3 px-3 text-xs">
                              <p className="font-medium">{a.faculty}</p>
                              <p className="text-slate-500">{a.gender}</p>
                            </td>
                            <td className="py-3 px-3 text-xs font-medium">{a.sport}</td>
                            <td className="py-3 px-3">
                              <StatusPill status={a.status} />
                            </td>
                            <td className="py-3 px-3 text-xs">
                              {alreadyIn ? (
                                <span className="text-[#15803D] font-semibold">Registered</span>
                              ) : (
                                <span className="text-slate-400">Available</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Multi-Facet Filter Bar */}
      {activeTab !== 'counters' && activeTab !== 'register-players' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <select
            value={compFilter}
            onChange={(e) => setCompFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
          >
            <option value="All">All Competitions</option>
            {COMPETITIONS.slice(0, 4).map((c) => (
              <option key={c.slug} value={c.name}>
                {c.shortName}
              </option>
            ))}
          </select>
          <select
            value={facultyFilter}
            onChange={(e) => setFacultyFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
          >
            <option value="All">All Faculties</option>
            {FACULTIES.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
          >
            <option value="All">All States</option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
          >
            <option value="All">All Sports</option>
            {SPORTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
          >
            <option value="All">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="ambassador_verified">Ambassador Verified</option>
            <option value="accredited">Accredited</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      )}

      {/* TAB 1: ACCREDITATION QUEUE */}
      {activeTab === 'accreditation' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {!isSuperAdmin && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>
                  <strong>Super Admin Only:</strong> Final player approval &amp; rejection is restricted to the Director of Competitions / Chairman.
                </span>
              </span>
              <Link
                href="/auth/login"
                className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white font-semibold whitespace-nowrap"
              >
                Sign In as Super Admin
              </Link>
            </div>
          )}

          {isSuperAdmin && selectedCodes.length > 0 && (
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#006837]">
                {selectedCodes.length} athlete(s) selected
              </span>
              <button
                onClick={handleBulkApprove}
                className="px-3.5 py-1.5 rounded-lg bg-[#006837] text-white text-xs font-semibold whitespace-nowrap"
              >
                Bulk Approve Selected
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-3 w-8"></th>
                  <th className="py-3 px-3">Athlete</th>
                  <th className="py-3 px-3">Faculty &amp; Sport</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Contingent</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => (
                  <tr key={a.athlete_code} className="hover:bg-slate-50">
                    <td className="py-3 px-3">
                      <input
                        type="checkbox"
                        checked={selectedCodes.includes(a.athlete_code)}
                        onChange={() => toggleSelect(a.athlete_code)}
                        className="accent-[#006837]"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#0F172A]">{a.full_name}</p>
                      <p className="font-mono-tabular text-xs text-slate-500">
                        {a.matric_number} • {a.athlete_code}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p className="font-medium">{a.faculty}</p>
                      <p className="text-slate-500">{a.sport}</p>
                    </td>
                    <td className="py-3 px-3">
                      <StatusPill status={a.status} />
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() =>
                          updateAthleteRecord(
                            a.athlete_code,
                            { contingent_tag: !a.contingent_tag },
                            'CONTINGENT_TAGGED',
                            `School contingent tag=${!a.contingent_tag}`
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                          a.contingent_tag
                            ? 'bg-amber-100 text-[#B45309] border border-amber-300'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Award className="w-3 h-3 shrink-0" />
                        {a.contingent_tag ? 'ABU Contingent' : 'Tag'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {isSuperAdmin ? (
                        <>
                          <button
                            onClick={() =>
                              updateAthleteRecord(
                                a.athlete_code,
                                { status: 'accredited', rejection_reason: null },
                                'ACCREDITED',
                                `Final accreditation granted for ${a.full_name}`
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-1"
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
                            className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Admin Approval Required</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INTERSTATE STATE VERIFICATION */}
      {activeTab === 'interstate' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 bg-amber-50/60 border-b border-amber-200 text-xs text-slate-700 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              <strong>State Lock Anti-Cheat Rule:</strong> Once verified, a student&apos;s State of Origin is permanently locked across ABU sessions to prevent switching states mid-tournament.
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Athlete</th>
                  <th className="py-3 px-4">Claimed State</th>
                  <th className="py-3 px-4">State Status</th>
                  <th className="py-3 px-4 text-right">Verify &amp; Lock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => (
                  <tr key={a.athlete_code} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold">{a.full_name}</p>
                      <p className="font-mono-tabular text-xs text-slate-500">
                        {a.matric_number} • {a.faculty}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0F172A]">
                      {a.state_of_origin} State
                    </td>
                    <td className="py-3 px-4">
                      {a.state_verified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D]">
                          <Lock className="w-3 h-3" /> Verified &amp; Locked
                        </span>
                      ) : (
                        <StatusPill status="pending" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!a.state_verified ? (
                        <button
                          onClick={() =>
                            updateAthleteRecord(
                              a.athlete_code,
                              { state_verified: true, state_locked: true },
                              'STATE_VERIFIED_AND_LOCKED',
                              `Verified & locked ${a.state_of_origin} State for ${a.full_name}`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Lock className="w-3.5 h-3.5" /> Verify &amp; Lock State
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TEAM & STATE COUNTERS */}
      {activeTab === 'counters' && (
        <div className="grid md:grid-cols-2 gap-6">
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-[#006837]" /> Faculty Squad Counters
            </h2>
            <div className="divide-y divide-slate-100 text-sm">
              {facultyCounters.map(([fac, c]) => (
                <div key={fac} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium">{fac}</span>
                  <span className="font-mono-tabular text-xs">
                    <strong className="text-[#006837]">{c.accredited}</strong> accredited / {c.total} reg
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-[#D97706]" /> State Contingent Counters (Interstate)
            </h2>
            <div className="divide-y divide-slate-100 text-sm">
              {stateCounters.map(([st, c]) => (
                <div key={st} className="py-2.5 flex items-center justify-between">
                  <span className="font-medium">{st} State</span>
                  <span className="font-mono-tabular text-xs">
                    <strong className="text-[#006837]">{c.verified}</strong> verified / {c.total} reg
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: DISCIPLINARY & SUSPENSIONS */}
      {activeTab === 'disciplinary' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Athlete</th>
                  <th className="py-3 px-4">Sport / Faculty</th>
                  <th className="py-3 px-4">Disciplinary Status</th>
                  <th className="py-3 px-4 text-right">Suspension Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => (
                  <tr key={a.athlete_code} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold">{a.full_name}</p>
                      <p className="font-mono-tabular text-xs text-slate-500">{a.athlete_code}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {a.sport} • {a.faculty}
                    </td>
                    <td className="py-3 px-4">
                      {a.disciplinary_status === 'suspended' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEE2E2] text-[#B91C1C]">
                          <AlertTriangle className="w-3 h-3" /> {a.suspension_reason || 'Suspended'}
                        </span>
                      ) : (
                        <StatusPill status="verified" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {a.disciplinary_status === 'suspended' ? (
                        <button
                          onClick={() =>
                            updateAthleteRecord(
                              a.athlete_code,
                              { disciplinary_status: 'clear', suspension_matches: 0, suspension_reason: null },
                              'SUSPENSION_CLEARED',
                              `Cleared suspension for ${a.full_name}`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#006837] text-white text-xs font-semibold"
                        >
                          Clear Ban
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            updateAthleteRecord(
                              a.athlete_code,
                              {
                                disciplinary_status: 'suspended',
                                suspension_matches: 1,
                                suspension_reason: '1 Match Ban (Red Card)',
                              },
                              'SUSPENSION_APPLIED',
                              `Applied 1-match ban to ${a.full_name}`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold"
                        >
                          Suspend (1 Match)
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
