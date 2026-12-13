'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Minus, Trophy, GitBranch, Calendar, Pencil } from 'lucide-react';
import { useSportsHub } from '../../../context/SportsHubContext';
import { StatusPill } from '../../../components/StatusPill';
import MatchScoreLogger from '../../../components/competitions/MatchScoreLogger';
import { EmptyState } from '../../../components/SkeletonCard';

export default function PitchSideLoggerPage() {
  const { activeSession, competitions, matches, advanceKnockoutMatch } = useSportsHub();

  const [selectedTournamentSlug, setSelectedTournamentSlug] = useState(
    competitions[0]?.slug || 'abusite-super-league'
  );
  const [mode, setMode] = useState('matchday'); // matchday | knockout
  const [editingMatch, setEditingMatch] = useState(null);

  const selectedTournament = competitions.find((c) => c.slug === selectedTournamentSlug);

  const tournamentFixtures = useMemo(
    () =>
      matches.filter(
        (m) => m.session === activeSession && m.tournament_slug === selectedTournamentSlug
      ),
    [matches, activeSession, selectedTournamentSlug]
  );

  const knockoutSlots = useMemo(
    () => tournamentFixtures.filter((m) => m.bracket_slot),
    [tournamentFixtures]
  );

  const [selectedSlotId, setSelectedSlotId] = useState(knockoutSlots[0]?.id || '');
  const selectedSlot = knockoutSlots.find((m) => m.id === selectedSlotId) || knockoutSlots[0];
  const [koScoreA, setKoScoreA] = useState(0);
  const [koScoreB, setKoScoreB] = useState(0);
  const [koPenA, setKoPenA] = useState(0);
  const [koPenB, setKoPenB] = useState(0);
  const [koNotes, setKoNotes] = useState('');

  const handleKnockoutSubmit = (e) => {
    e.preventDefault();
    if (!selectedSlot) return;
    advanceKnockoutMatch(selectedSlot.id, {
      score_a: koScoreA,
      score_b: koScoreB,
      penalties_a: koScoreA === koScoreB ? koPenA : null,
      penalties_b: koScoreA === koScoreB ? koPenB : null,
      notes: koNotes,
    });
    setKoScoreA(0);
    setKoScoreB(0);
    setKoNotes('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header + Tournament Selector */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/committee"
              className="text-xs font-semibold text-emerald-300 hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Committee Dashboard
            </Link>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">
              Tournament Fixtures &amp; Match Logger
            </h1>
            <p className="text-xs text-slate-300">
              Select a tournament to upload new fixtures, view its fixture list, or tap any fixture to update scores, goalscorers, and status ({activeSession}).
            </p>
          </div>

          <div className="flex gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setMode('matchday')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap min-h-[40px] transition ${
                mode === 'matchday'
                  ? 'bg-[#006837] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Fixtures &amp; Scores
            </button>
            <button
              type="button"
              onClick={() => setMode('knockout')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap min-h-[40px] transition ${
                mode === 'knockout'
                  ? 'bg-[#D97706] text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <GitBranch className="w-4 h-4" />
              Knockout Bracket
            </button>
          </div>
        </div>

        {/* Tournament Selector Pills */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">Tournament:</span>
          {competitions.map((comp) => (
            <button
              key={comp.slug}
              type="button"
              onClick={() => {
                setSelectedTournamentSlug(comp.slug);
                setEditingMatch(null);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedTournamentSlug === comp.slug
                  ? 'bg-[#006837] text-white ring-1 ring-emerald-400'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {comp.shortName}
            </button>
          ))}
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: UPLOAD OR EDIT FIXTURE */}
        <div className="lg:col-span-7">
          {mode === 'matchday' ? (
            <MatchScoreLogger
              tournamentSlug={selectedTournamentSlug}
              editingMatch={editingMatch}
              onClearEditing={() => setEditingMatch(null)}
            />
          ) : (
            <form
              onSubmit={handleKnockoutSubmit}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-xs"
            >
              {knockoutSlots.length === 0 ? (
                <EmptyState
                  title="No knockout bracket slots for this tournament"
                  description="Select Interstate Competition or switch to Fixtures & Scores to upload fixtures."
                />
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Select Knockout Bracket Slot
                    </label>
                    <select
                      value={selectedSlot?.id || ''}
                      onChange={(e) => setSelectedSlotId(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                    >
                      {knockoutSlots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {slot.bracket_slot}: {slot.team_a} vs {slot.team_b} ({slot.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedSlot && (
                    <>
                      <div className="bg-[#0F172A] text-white rounded-xl p-4 text-center space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                          {selectedSlot.stage} • {selectedSlot.bracket_slot}
                        </span>
                        <div className="grid grid-cols-3 items-center gap-2 pt-1">
                          <p className="font-display font-bold text-base truncate">
                            {selectedSlot.team_a}
                          </p>
                          <p className="font-mono-tabular font-bold text-3xl text-emerald-400">
                            {koScoreA} - {koScoreB}
                          </p>
                          <p className="font-display font-bold text-base truncate">
                            {selectedSlot.team_b}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl bg-slate-50 border text-center space-y-2">
                          <p className="font-semibold text-sm">{selectedSlot.team_a}</p>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setKoScoreA((v) => Math.max(0, v - 1))}
                              className="w-11 h-11 rounded-lg bg-white border flex items-center justify-center"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-mono-tabular font-bold text-2xl w-10">
                              {koScoreA}
                            </span>
                            <button
                              type="button"
                              onClick={() => setKoScoreA((v) => v + 1)}
                              className="w-11 h-11 rounded-lg bg-[#006837] text-white flex items-center justify-center"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border text-center space-y-2">
                          <p className="font-semibold text-sm">{selectedSlot.team_b}</p>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setKoScoreB((v) => Math.max(0, v - 1))}
                              className="w-11 h-11 rounded-lg bg-white border flex items-center justify-center"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-mono-tabular font-bold text-2xl w-10">
                              {koScoreB}
                            </span>
                            <button
                              type="button"
                              onClick={() => setKoScoreB((v) => v + 1)}
                              className="w-11 h-11 rounded-lg bg-[#006837] text-white flex items-center justify-center"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {koScoreA === koScoreB && (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 grid grid-cols-2 gap-3 text-center">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {selectedSlot.team_a} Penalties
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={koPenA}
                              onChange={(e) => setKoPenA(Number(e.target.value))}
                              className="w-full border rounded-lg px-2 py-2 text-center font-mono-tabular bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {selectedSlot.team_b} Penalties
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={koPenB}
                              onChange={(e) => setKoPenB(Number(e.target.value))}
                              className="w-full border rounded-lg px-2 py-2 text-center font-mono-tabular bg-white"
                            />
                          </div>
                        </div>
                      )}

                      <input
                        placeholder="Match notes (goalscorers / cards)"
                        value={koNotes}
                        onChange={(e) => setKoNotes(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                      />

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-[#D97706] hover:bg-amber-600 text-slate-950 font-bold text-sm min-h-[44px]"
                      >
                        Save Score &amp; Advance Winner
                      </button>
                    </>
                  )}
                </>
              )}
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: TOURNAMENT FIXTURES LIST (TAP TO EDIT) */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0F172A] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#006837]" />
                {selectedTournament?.shortName || 'Tournament'} Fixtures
              </h2>
              <p className="text-[11px] text-slate-500">
                Tap any fixture to edit score, status, or goalscorers.
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500">
              {tournamentFixtures.length} total
            </span>
          </div>

          {tournamentFixtures.length === 0 ? (
            <EmptyState
              title="No fixtures uploaded yet"
              description={`Use the form on the left to upload the first fixture for ${selectedTournament?.name || 'this tournament'}.`}
            />
          ) : (
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {tournamentFixtures.map((m) => {
                const isSelected = editingMatch?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode('matchday');
                      setEditingMatch(m);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition space-y-2 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-[#006837] ring-1 ring-[#006837]'
                        : 'bg-slate-50 border-slate-200 hover:border-[#006837]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {m.sport} • {m.stage}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <StatusPill status={m.status} />
                        <Pencil className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 font-semibold text-sm text-[#0F172A]">
                      <span className="truncate">{m.team_a}</span>
                      <span className="font-mono-tabular font-bold text-[#006837] shrink-0">
                        {m.status === 'scheduled' || m.status === 'postponed'
                          ? 'vs'
                          : `${m.score_a} - ${m.score_b}`}
                      </span>
                      <span className="truncate text-right">{m.team_b}</span>
                    </div>

                    {(m.goalscorers || m.notes) && (
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {m.goalscorers ? `Scorers: ${m.goalscorers}` : m.notes}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
