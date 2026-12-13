'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Minus, MapPin, ArrowLeft } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { SPORTS, FACULTIES, SPORT_SCORING_FORMATS } from '../../lib/constants';
import { StatusPill } from '../StatusPill';

export default function MatchScoreLogger({
  tournamentSlug,
  editingMatch = null,
  onClearEditing,
}) {
  const { competitions, logMatchResult, updateMatchRecord } = useSportsHub();

  const selectedComp = competitions.find((c) => c.slug === tournamentSlug);

  const buildInitialForm = () => ({
    sport: selectedComp?.sport && selectedComp.sport !== 'All Sports' ? selectedComp.sport : 'Football',
    stage: 'Matchday 1',
    team_a: FACULTIES[0],
    team_b: FACULTIES[3],
    score_a: 0,
    score_b: 0,
    venue: 'ABU Main Pitch',
    status: 'scheduled',
    goalscorers: '',
    notes: '',
    sets_summary: '',
    heat_winner_time: '',
  });

  const [form, setForm] = useState(buildInitialForm);

  useEffect(() => {
    if (editingMatch) {
      setForm({
        sport: editingMatch.sport || 'Football',
        stage: editingMatch.stage || '',
        team_a: editingMatch.team_a || '',
        team_b: editingMatch.team_b || '',
        score_a: editingMatch.score_a ?? 0,
        score_b: editingMatch.score_b ?? 0,
        venue: editingMatch.venue || 'ABU Main Pitch',
        status: editingMatch.status || 'scheduled',
        goalscorers: editingMatch.goalscorers || '',
        notes: editingMatch.notes || '',
        sets_summary: editingMatch.result_details?.sets_summary || '',
        heat_winner_time: editingMatch.result_details?.heat_winner_time || '',
      });
    } else {
      setForm(buildInitialForm());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingMatch, tournamentSlug]);

  const scoringFormat = SPORT_SCORING_FORMATS[form.sport] || 'goals';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result_details =
      scoringFormat === 'sets'
        ? { sets_summary: form.sets_summary }
        : scoringFormat === 'heats'
        ? { heat_winner_time: form.heat_winner_time }
        : {};

    const payload = {
      tournament_slug: tournamentSlug,
      sport: form.sport,
      scoring_format: scoringFormat,
      stage: form.stage,
      team_a: form.team_a,
      team_b: form.team_b,
      score_a: form.score_a,
      score_b: form.score_b,
      result_details,
      venue: form.venue,
      status: form.status,
      goalscorers: form.goalscorers,
      notes: form.notes,
    };

    if (editingMatch) {
      await updateMatchRecord(editingMatch.id, payload);
      if (onClearEditing) onClearEditing();
    } else {
      await logMatchResult(payload);
      setForm(buildInitialForm());
    }
  };

  const statusOptions = [
    { id: 'scheduled', label: 'Scheduled' },
    { id: 'live', label: 'Started (Live)' },
    { id: 'completed', label: 'Ended (Final)' },
    { id: 'postponed', label: 'Postponed' },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
    >
      <div className="bg-[#0F172A] text-white p-5 border-b border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
            {editingMatch ? 'Editing Fixture' : 'Upload New Fixture'} • {selectedComp?.shortName || tournamentSlug}
          </span>
          <StatusPill status={form.status} />
        </div>
        <div className="grid grid-cols-3 items-center text-center gap-2">
          <p className="font-display font-bold text-base sm:text-lg truncate">
            {form.team_a || 'Side A'}
          </p>
          <div className="font-mono-tabular font-bold text-3xl text-emerald-400">
            {form.status === 'scheduled' || form.status === 'postponed'
              ? 'vs'
              : `${form.score_a} - ${form.score_b}`}
          </div>
          <p className="font-display font-bold text-base sm:text-lg truncate">
            {form.team_b || 'Side B'}
          </p>
        </div>
        <p className="text-[11px] text-slate-400 text-center mt-2 inline-flex items-center justify-center gap-1 w-full">
          <MapPin className="w-3 h-3" /> {form.venue} • {form.stage}
        </p>
      </div>

      <div className="p-5 space-y-4">
        {editingMatch && (
          <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-xs">
            <span className="font-semibold text-amber-900">
              Editing: {editingMatch.team_a} vs {editingMatch.team_b}
            </span>
            <button
              type="button"
              onClick={onClearEditing}
              className="font-semibold text-[#006837] hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Upload New Fixture Instead
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Sport</label>
            <select
              value={form.sport}
              onChange={(e) => setForm({ ...form, sport: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
            >
              {SPORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Stage / Group</label>
            <input
              required
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Venue</label>
            <input
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
            />
          </div>
        </div>

        {/* Fixture Status */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Match Status
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {statusOptions.map((st) => (
              <button
                type="button"
                key={st.id}
                onClick={() => setForm({ ...form, status: st.id })}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border min-h-[40px] whitespace-nowrap ${
                  form.status === st.id
                    ? 'bg-[#006837] text-white border-[#006837]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Teams & Score Steppers */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-center">
            <input
              required
              placeholder="Team A"
              value={form.team_a}
              onChange={(e) => setForm({ ...form, team_a: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-semibold text-center bg-white"
            />
            <p className="text-[10px] uppercase text-slate-500 font-semibold">
              {scoringFormat === 'sets'
                ? 'Sets Won'
                : scoringFormat === 'points'
                ? 'Points'
                : scoringFormat === 'heats'
                ? 'Medal / Rank Pts'
                : 'Goals'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, score_a: Math.max(0, p.score_a - 1) }))}
                className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono-tabular font-bold text-2xl w-10">{form.score_a}</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, score_a: p.score_a + 1 }))}
                className="w-10 h-10 rounded-lg bg-[#006837] text-white flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-center">
            <input
              required
              placeholder="Team B"
              value={form.team_b}
              onChange={(e) => setForm({ ...form, team_b: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-semibold text-center bg-white"
            />
            <p className="text-[10px] uppercase text-slate-500 font-semibold">
              {scoringFormat === 'sets'
                ? 'Sets Won'
                : scoringFormat === 'points'
                ? 'Points'
                : scoringFormat === 'heats'
                ? 'Medal / Rank Pts'
                : 'Goals'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, score_b: Math.max(0, p.score_b - 1) }))}
                className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono-tabular font-bold text-2xl w-10">{form.score_b}</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, score_b: p.score_b + 1 }))}
                className="w-10 h-10 rounded-lg bg-[#006837] text-white flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {scoringFormat === 'sets' && (
          <input
            placeholder="Set-by-set breakdown (e.g. 25-21, 22-25, 15-11)"
            value={form.sets_summary}
            onChange={(e) => setForm({ ...form, sets_summary: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
        )}

        {scoringFormat === 'heats' && (
          <input
            placeholder="Heat timing / Medal winner details (e.g. Gold: 10.62s)"
            value={form.heat_winner_time}
            onChange={(e) => setForm({ ...form, heat_winner_time: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Goalscorers / Key Performers
          </label>
          <input
            placeholder="e.g. Ibrahim Musa (23', 67'), Yusuf Abdullahi (51')"
            value={form.goalscorers}
            onChange={(e) => setForm({ ...form, goalscorers: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Match Notes (Cards, Clean Sheets, Postponement Reason)
          </label>
          <input
            placeholder="e.g. Clean sheet: Chukwuemeka Eze • Yellow card: #8"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm min-h-[44px]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm min-h-[44px]"
        >
          {editingMatch ? 'Save Fixture Changes' : 'Upload Fixture to Tournament'}
        </button>
      </div>
    </form>
  );
}
