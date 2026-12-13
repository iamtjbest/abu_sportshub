import React from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { StatusPill } from '../StatusPill';
import { EmptyState } from '../SkeletonCard';

export function ASLStandingsTable({ rows }) {
  if (!rows?.length) {
    return (
      <EmptyState
        title="ASL Standings Pending"
        description="League standings will populate once matchdays begin."
      />
    );
  }
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display font-bold text-lg text-[#006837] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#D97706]" />
          Abusite Super League (12-Team Table)
        </h2>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#15803D] font-semibold">
            1st–3rd: Honours
          </span>
          <span className="px-2 py-0.5 rounded bg-red-100 text-[#B91C1C] font-semibold">
            11th–12th: Relegation
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-2 pr-2">#</th>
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
            {rows.map((r) => (
              <tr
                key={r.team}
                className={
                  r.zone === 'honours'
                    ? 'bg-emerald-50/50'
                    : r.zone === 'relegation'
                    ? 'bg-red-50/50'
                    : ''
                }
              >
                <td className="py-2.5 pr-2 font-mono-tabular font-bold text-xs">{r.pos}</td>
                <td className="py-2.5 font-semibold text-[#0F172A]">{r.team}</td>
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
}

export function BracketCard({ match, isFinal = false }) {
  return (
    <div
      className={`rounded-xl border p-3.5 bg-slate-50 ${
        isFinal ? 'border-[#D97706] ring-1 ring-[#D97706]/30' : 'border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono-tabular text-[11px] font-bold text-slate-500">
          {match.bracket_slot}
        </span>
        <StatusPill status={match.status} />
      </div>
      <div className="space-y-1.5 text-sm">
        <div
          className={`flex items-center justify-between px-2 py-1 rounded ${
            match.winner === match.team_a ? 'bg-emerald-100 font-bold text-[#006837]' : 'bg-white'
          }`}
        >
          <span>{match.team_a}</span>
          <span className="font-mono-tabular">
            {match.status === 'scheduled' ? '-' : match.score_a}
          </span>
        </div>
        <div
          className={`flex items-center justify-between px-2 py-1 rounded ${
            match.winner === match.team_b ? 'bg-emerald-100 font-bold text-[#006837]' : 'bg-white'
          }`}
        >
          <span>{match.team_b}</span>
          <span className="font-mono-tabular">
            {match.status === 'scheduled' ? '-' : match.score_b}
          </span>
        </div>
      </div>
      {match.penalties_a != null && (
        <p className="text-[11px] text-slate-500 mt-1.5 font-mono-tabular">
          Pens: {match.penalties_a} - {match.penalties_b}
        </p>
      )}
    </div>
  );
}

export function KnockoutBracketView({ qfMatches, sfMatches, finalMatch }) {
  if (!qfMatches.length && !sfMatches.length) {
    return (
      <EmptyState
        title="Knockout bracket not seeded yet"
        description="Switch to Interstate Competition to view the live State of Origin knockout tree."
        action={
          <Link
            href="/competitions/interstate"
            className="inline-block px-4 py-2 rounded-lg bg-[#006837] text-white text-xs font-semibold"
          >
            Open Interstate Bracket
          </Link>
        }
      />
    );
  }
  return (
    <div className="grid md:grid-cols-3 gap-6 items-start">
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Quarterfinals</h3>
        {qfMatches.map((m) => (
          <BracketCard key={m.id} match={m} />
        ))}
      </div>
      <div className="space-y-3 md:mt-10">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Semifinals</h3>
        {sfMatches.map((m) => (
          <BracketCard key={m.id} match={m} />
        ))}
      </div>
      <div className="space-y-3 md:mt-24">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
          Championship Final
        </h3>
        {finalMatch && <BracketCard match={finalMatch} isFinal />}
      </div>
    </div>
  );
}
