'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Trophy, ArrowRight, UserPlus, ShieldCheck, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { useSportsHub } from '../context/SportsHubContext';
import TacticaBanner from '../components/TacticaBanner';
import { StatusPill } from '../components/StatusPill';
import { SkeletonCard, EmptyState } from '../components/SkeletonCard';

const SPORT_CHIPS = ['All', 'Football', 'Basketball', 'Volleyball', 'Athletics (Track)', 'Indoor'];

export default function PublicHomeHub() {
  const { activeSession, competitions, athletes, matches, standings, currentUser, isLoading } = useSportsHub();
  const [sportFilter, setSportFilter] = useState('All');

  const myAthleteProfile = useMemo(() => {
    if (!currentUser) return null;
    return athletes.find(
      (a) =>
        a.session === activeSession &&
        ((currentUser.matric_number &&
          a.matric_number.toUpperCase() === currentUser.matric_number.toUpperCase()) ||
          (currentUser.email && a.email?.toLowerCase() === currentUser.email.toLowerCase()))
    );
  }, [athletes, currentUser, activeSession]);

  const aggregatedStandings = useMemo(() => {
    const map = {};
    standings
      .filter((s) => s.session === activeSession)
      .forEach((row) => {
        if (!map[row.entity_name]) {
          map[row.entity_name] = { entity_name: row.entity_name, gold: 0, silver: 0, bronze: 0, points: 0 };
        }
        map[row.entity_name].gold += row.gold;
        map[row.entity_name].silver += row.silver;
        map[row.entity_name].bronze += row.bronze;
        map[row.entity_name].points += row.points;
      });
    return Object.values(map).sort((a, b) => b.points - a.points).slice(0, 6);
  }, [standings, activeSession]);

  const filteredMatches = useMemo(() => {
    return matches
      .filter((m) => m.session === activeSession)
      .filter((m) => {
        if (sportFilter === 'All') return true;
        if (sportFilter === 'Indoor') {
          return ['Table Tennis', 'Badminton', 'Chess'].includes(m.sport);
        }
        return m.sport === sportFilter;
      })
      .slice(0, 6);
  }, [matches, activeSession, sportFilter]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Hero Status Banner */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 md:p-8 border border-slate-800 shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            {activeSession} Session • Ramadan Cup Registration Open &amp; Interstate Quarterfinals Live
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-4xl leading-tight tracking-tight">
            One Campus. Every Sport. Verified.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            The official digital sports hub of the ABUSRC Directorate of Sports, Ahmadu Bello University, Zaria. Register once for Faculty and Interstate accreditation, track live scores, and verify digital athlete passes pitch-side.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {!myAthleteProfile ? (
              <Link
                href="/register"
                className="px-5 py-3 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm inline-flex items-center gap-2 transition min-h-[44px]"
              >
                <UserPlus className="w-4 h-4" />
                Register your details as a sportsperson
              </Link>
            ) : (
              <Link
                href={`/verify?q=${myAthleteProfile.athlete_code}`}
                className="px-5 py-3 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm inline-flex items-center gap-2 transition min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4" />
                View &amp; Download My Digital Pass
              </Link>
            )}
            {currentUser?.role !== 'student' && (
              <Link
                href="/verify"
                className="px-5 py-3 rounded-lg bg-white hover:bg-slate-100 text-[#0F172A] font-semibold text-sm inline-flex items-center gap-2 transition min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4 text-[#006837]" />
                Verify Digital Pass
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* My Registered Competitions (Student Portal) */}
      {currentUser?.role === 'student' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0F172A]">
                My Registered Competitions
              </h2>
              <p className="text-xs text-slate-500">
                Competitions you are registered for and eligible to participate in ({activeSession}).
              </p>
            </div>
            {myAthleteProfile && <StatusPill status={myAthleteProfile.status} />}
          </div>

          {!myAthleteProfile ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                You haven&apos;t registered your sportsperson profile yet for {activeSession}.
              </p>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg bg-[#006837] text-white text-xs font-semibold whitespace-nowrap"
              >
                Register Details Now
              </Link>
            </div>
          ) : (myAthleteProfile.competitions || []).length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              Profile saved (<strong className="font-mono-tabular">{myAthleteProfile.athlete_code}</strong>). Once your Faculty Ambassador or Super Admin selects you for a tournament, it will appear here.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {myAthleteProfile.competitions.map((compName) => {
                const matchComp = competitions.find((c) => c.name === compName);
                return (
                  <Link
                    key={compName}
                    href={matchComp ? `/competitions/${matchComp.slug}` : '/competitions/inter-faculty'}
                    className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 hover:border-[#006837] flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#0F172A] truncate">{compName}</p>
                      <p className="text-[11px] text-[#006837] font-medium flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Eligible to Participate
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#006837] shrink-0" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Active Competitions Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Active ABU Competitions ({activeSession})
          </h2>
          <Link
            href="/competitions/interstate"
            className="text-xs font-semibold text-[#006837] hover:underline inline-flex items-center gap-1"
          >
            View Interstate Bracket <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
          {competitions.map((comp) => (
            <Link
              key={comp.slug}
              href={`/competitions/${comp.slug}`}
              className="min-w-[260px] sm:min-w-[280px] snap-start bg-white rounded-xl border border-slate-200 hover:border-[#006837] p-4 transition shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                    {comp.scopeLabel}
                  </span>
                  <StatusPill status={comp.status} />
                </div>
                <h3 className="font-semibold text-sm text-[#0F172A] leading-snug">
                  {comp.name}
                </h3>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {comp.window}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#006837]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Tactica Partner Banner */}
      <TacticaBanner compact />

      {/* Main 2-Column Feed */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Overall Inter-Faculty Standings Snapshot */}
        <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#D97706]" />
              <h2 className="font-display font-bold text-lg text-[#0F172A]">
                Inter-Faculty Standings
              </h2>
            </div>
            <Link
              href="/competitions/inter-faculty"
              className="text-xs font-semibold text-[#006837] hover:underline"
            >
              View Full Table →
            </Link>
          </div>

          {isLoading ? (
            <SkeletonCard lines={5} />
          ) : aggregatedStandings.length === 0 ? (
            <EmptyState
              title="No standings recorded yet"
              description="Points will appear here as soon as the Competition Committee logs podium finishes."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2">Faculty</th>
                    <th className="py-2 text-center">G</th>
                    <th className="py-2 text-center">S</th>
                    <th className="py-2 text-center">B</th>
                    <th className="py-2 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {aggregatedStandings.map((row, idx) => (
                    <tr key={row.entity_name} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-2 font-mono-tabular text-xs font-bold text-slate-500">
                        {idx === 0 ? (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#D97706]/15 text-[#D97706]">
                            1
                          </span>
                        ) : (
                          idx + 1
                        )}
                      </td>
                      <td className="py-2.5 font-medium text-[#0F172A]">{row.entity_name}</td>
                      <td className="py-2.5 text-center font-mono-tabular text-xs">{row.gold}</td>
                      <td className="py-2.5 text-center font-mono-tabular text-xs">{row.silver}</td>
                      <td className="py-2.5 text-center font-mono-tabular text-xs">{row.bronze}</td>
                      <td className="py-2.5 text-right font-mono-tabular font-bold text-[#006837]">
                        {row.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-slate-400 mt-3">
                Scoring: Gold = 10 pts • Silver = 6 pts • Bronze = 3 pts
              </p>
            </div>
          )}
        </section>

        {/* Right Column: Matchday Feed */}
        <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display font-bold text-lg text-[#0F172A]">Matchday Feed</h2>
            <div className="flex flex-wrap gap-1.5">
              {SPORT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => setSportFilter(chip)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                    sportFilter === chip
                      ? 'bg-[#006837] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <SkeletonCard lines={4} />
          ) : filteredMatches.length === 0 ? (
            <EmptyState
              title="No matches for this filter"
              description="Try selecting 'All' sports or check back when fixtures are scheduled."
            />
          ) : (
            <div className="space-y-3">
              {filteredMatches.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={m.status} />
                      <span className="text-xs font-medium text-slate-500">
                        {m.sport} • {m.stage}
                      </span>
                    </div>
                    <p className="font-semibold text-sm sm:text-base text-[#0F172A]">
                      {m.team_a}{' '}
                      <span className="font-mono-tabular font-bold text-[#006837] mx-1.5">
                        {m.status === 'scheduled' ? 'vs' : `${m.score_a} - ${m.score_b}`}
                      </span>{' '}
                      {m.team_b}
                      {m.penalties_a != null && (
                        <span className="text-xs font-mono-tabular text-slate-500 ml-2">
                          ({m.penalties_a}-{m.penalties_b} pens)
                        </span>
                      )}
                    </p>
                    {m.notes && <p className="text-xs text-slate-500">{m.notes}</p>}
                  </div>
                  <div className="text-xs text-slate-500 sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {m.venue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
