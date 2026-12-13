'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Trophy, FileText, Calendar, MapPin, Award, ExternalLink } from 'lucide-react';
import { useSportsHub } from '../../../context/SportsHubContext';
import { SPORTS } from '../../../lib/constants';
import { StatusPill } from '../../../components/StatusPill';
import { EmptyState } from '../../../components/SkeletonCard';
import {
  ASLStandingsTable,
  KnockoutBracketView,
} from '../../../components/competitions/MultiSportStandings';

export default function CompetitionDetailPage() {
  const params = useParams();
  const slug = params?.slug || 'abusite-super-league';
  const {
    activeSession,
    competitions,
    matches,
    standings,
    ramadanGroups,
    aslStandings,
    athletes,
    showToast,
  } = useSportsHub();

  const competition =
    competitions.find((c) => c.slug === slug) || competitions[0] || {
      slug: 'abusite-super-league',
      name: 'Abusite Super League (ASL)',
      shortName: 'ASL 2026/27',
      scope: 'asl',
      scopeLabel: 'By Faculty',
      format: '12-Team League + 4-Team Playoff',
      status: 'Registration Open',
      window: '2026/2027',
      description: '',
    };

  const defaultTab =
    competition.is_asl || competition.scope === 'asl'
      ? 'asl'
      : competition.slug === 'interstate'
      ? 'bracket'
      : competition.slug === 'ramadan-cup'
      ? 'groups'
      : 'overall';

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [sportFilter, setSportFilter] = useState('All');

  const compMatches = useMemo(() => {
    return matches.filter(
      (m) => m.session === activeSession && m.tournament_slug === competition.slug
    );
  }, [matches, activeSession, competition.slug]);

  const overallPoints = useMemo(() => {
    const map = {};
    standings
      .filter((s) => s.session === activeSession)
      .filter((s) => sportFilter === 'All' || s.sport === sportFilter)
      .forEach((row) => {
        if (!map[row.entity_name]) {
          map[row.entity_name] = { entity_name: row.entity_name, gold: 0, silver: 0, bronze: 0, points: 0 };
        }
        map[row.entity_name].gold += row.gold;
        map[row.entity_name].silver += row.silver;
        map[row.entity_name].bronze += row.bronze;
        map[row.entity_name].points += row.points;
      });
    return Object.values(map).sort((a, b) => b.points - a.points);
  }, [standings, activeSession, sportFilter]);

  const qfMatches = compMatches.filter((m) => m.bracket_slot?.startsWith('QF'));
  const sfMatches = compMatches.filter((m) => m.bracket_slot?.startsWith('SF'));
  const finalMatch = compMatches.find((m) => m.bracket_slot === 'FINAL');

  const topScorers = useMemo(
    () => [...athletes].filter((a) => (a.goals || 0) > 0).sort((a, b) => b.goals - a.goals),
    [athletes]
  );

  const cleanSheets = useMemo(
    () =>
      [...athletes]
        .filter((a) => (a.clean_sheets || 0) > 0)
        .sort((a, b) => b.clean_sheets - a.clean_sheets),
    [athletes]
  );

  const handleDownloadRulebook = () => {
    const content = `ABUSRC DIRECTORATE OF SPORTS — OFFICIAL RULEBOOK\nCompetition: ${competition.name}\nSession: ${activeSession}\nScope: ${competition.scopeLabel}\nFormat: ${competition.format}\n\n${competition.rulebook_content || ''}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ABUSRC_${competition.slug}_Rulebook_${activeSession.replace('/', '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Official Rulebook downloaded', 'success');
  };

  const showOverallPoints =
    competition.slug !== 'ramadan-cup' &&
    competition.slug !== 'interstate' &&
    competition.scope !== 'ramadan_cup' &&
    competition.scope !== 'interstate' &&
    !competition.is_asl;

  const tabs = [
    ...(competition.is_asl || competition.scope === 'asl'
      ? [{ id: 'asl', label: 'ASL 12-Team Table' }]
      : []),
    ...(showOverallPoints ? [{ id: 'overall', label: 'Overall Faculty Points' }] : []),
    { id: 'groups', label: 'Group Tables' },
    { id: 'bracket', label: 'Knockout Bracket' },
    { id: 'fixtures', label: 'Fixtures & Results' },
    { id: 'leaders', label: 'Leaders & Honours' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Competition Switcher Strip */}
      <div className="flex flex-wrap gap-2">
        {competitions.map((c) => (
          <Link
            key={c.slug}
            href={`/competitions/${c.slug}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              c.slug === competition.slug
                ? 'bg-[#006837] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-[#006837]'
            }`}
          >
            {c.shortName}
          </Link>
        ))}
      </div>

      {/* Competition Header */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={competition.status} />
            <span className="text-xs font-mono-tabular text-slate-300 bg-slate-800 px-2.5 py-0.5 rounded-full">
              {activeSession}
            </span>
            <span className="text-xs font-semibold text-[#D97706] uppercase tracking-wider">
              {competition.scopeLabel} • {competition.format}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">{competition.name}</h1>
          <p className="text-sm text-slate-300 max-w-2xl">{competition.description}</p>
          <p className="text-xs text-slate-400 inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Schedule Window: {competition.window}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={handleDownloadRulebook}
            className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <FileText className="w-4 h-4" />
            Rulebook
          </button>
          {competition.tacticaUrl && (
            <a
              href={competition.tacticaUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-lg bg-[#D97706] hover:bg-amber-500 text-slate-950 text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
            >
              Tactica Live <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition min-h-[44px] ${
              activeTab === tab.id
                ? 'bg-[#006837] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'asl' && <ASLStandingsTable rows={aslStandings} />}

      {activeTab === 'overall' && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#D97706]" />
              <h2 className="font-display font-bold text-lg">Overall Faculty Points Table</h2>
            </div>
            <select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="All">All Sports Combined</option>
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {overallPoints.length === 0 ? (
            <EmptyState
              title="No medal points recorded"
              description="Points will appear once results are logged."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-3">Rank</th>
                    <th className="py-2.5">Faculty</th>
                    <th className="py-2.5 text-center">Gold (10)</th>
                    <th className="py-2.5 text-center">Silver (6)</th>
                    <th className="py-2.5 text-center">Bronze (3)</th>
                    <th className="py-2.5 text-right">Total Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overallPoints.map((row, idx) => (
                    <tr key={row.entity_name} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-mono-tabular font-bold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 font-semibold text-[#0F172A]">{row.entity_name}</td>
                      <td className="py-3 text-center font-mono-tabular">{row.gold}</td>
                      <td className="py-3 text-center font-mono-tabular">{row.silver}</td>
                      <td className="py-3 text-center font-mono-tabular">{row.bronze}</td>
                      <td className="py-3 text-right font-mono-tabular font-bold text-[#006837]">
                        {row.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'groups' && (
        <div className="grid md:grid-cols-2 gap-6">
          {['Group A', 'Group B'].map((grp) => {
            const rows = ramadanGroups
              .filter((r) => r.group === grp)
              .sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga));
            return (
              <section key={grp} className="bg-white rounded-xl border border-slate-200 p-5">
                <h2 className="font-display font-bold text-lg text-[#006837] mb-3">{grp}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-2">Team</th>
                        <th className="py-2 text-center">P</th>
                        <th className="py-2 text-center">W</th>
                        <th className="py-2 text-center">D</th>
                        <th className="py-2 text-center">L</th>
                        <th className="py-2 text-center">GD</th>
                        <th className="py-2 text-right">Pts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((r, i) => (
                        <tr key={r.team} className={i < 2 ? 'bg-emerald-50/40' : ''}>
                          <td className="py-2.5 font-medium">{r.team}</td>
                          <td className="py-2.5 text-center font-mono-tabular">{r.p}</td>
                          <td className="py-2.5 text-center font-mono-tabular">{r.w}</td>
                          <td className="py-2.5 text-center font-mono-tabular">{r.d}</td>
                          <td className="py-2.5 text-center font-mono-tabular">{r.l}</td>
                          <td className="py-2.5 text-center font-mono-tabular">{r.gf - r.ga}</td>
                          <td className="py-2.5 text-right font-mono-tabular font-bold text-[#006837]">
                            {r.pts}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {activeTab === 'bracket' && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Single-Elimination Knockout Bracket
          </h2>
          <KnockoutBracketView
            qfMatches={qfMatches}
            sfMatches={sfMatches}
            finalMatch={finalMatch}
          />
        </section>
      )}

      {activeTab === 'fixtures' && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-display font-bold text-lg">Fixtures &amp; Results</h2>
          {compMatches.length === 0 ? (
            <EmptyState
              title="No fixtures logged for this competition"
              description="Fixtures and results logged by the Competition Committee will appear here."
            />
          ) : (
            <div className="space-y-3">
              {compMatches.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusPill status={m.status} />
                      <span className="text-xs text-slate-500 font-medium">
                        {m.sport} • {m.stage}
                      </span>
                    </div>
                    <p className="font-semibold text-base">
                      {m.team_a}{' '}
                      <span className="font-mono-tabular font-bold text-[#006837] mx-2">
                        {m.status === 'scheduled' || m.status === 'postponed'
                          ? 'vs'
                          : `${m.score_a} - ${m.score_b}`}
                      </span>{' '}
                      {m.team_b}
                    </p>
                    {m.goalscorers && (
                      <p className="text-xs font-medium text-[#006837] mt-0.5">
                        Scorers: {m.goalscorers}
                      </p>
                    )}
                    {m.result_details?.sets_summary && (
                      <p className="text-xs font-mono-tabular text-slate-600 mt-0.5">
                        Sets: {m.result_details.sets_summary}
                      </p>
                    )}
                    {m.result_details?.heat_winner_time && (
                      <p className="text-xs font-mono-tabular text-slate-600 mt-0.5">
                        {m.result_details.heat_winner_time}
                      </p>
                    )}
                    {m.notes && <p className="text-xs text-slate-500 mt-1">{m.notes}</p>}
                  </div>
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {m.venue}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'leaders' && (
        <div className="grid md:grid-cols-2 gap-6">
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-[#D97706]" /> Top Goalscorers
            </h2>
            <div className="divide-y divide-slate-100 text-sm">
              {topScorers.map((a) => (
                <div key={a.athlete_code} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{a.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {a.faculty} • {a.state_of_origin} State
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold text-[#006837] text-base">
                    {a.goals} goals
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-[#006837]" /> Clean Sheets &amp; Honours
            </h2>
            <div className="divide-y divide-slate-100 text-sm">
              {cleanSheets.map((a) => (
                <div key={a.athlete_code} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{a.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {a.faculty} • {a.event_category}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold text-[#006837] text-base">
                    {a.clean_sheets} CS
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
