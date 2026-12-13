'use client';

import React, { useState, useMemo } from 'react';
import {
  Upload,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  Users,
  FileText,
  Lock,
} from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { compressImageToDataUrl } from '../../lib/imageCompression';
import { StatusPill } from '../StatusPill';

export default function TeamRegistrationWizard({ initialTournamentSlug = '' }) {
  const {
    activeSession,
    competitions,
    athletes,
    teamRegistrations,
    currentUser,
    submitTeamRegistration,
  } = useSportsHub();

  const officialFaculty = currentUser?.assigned_faculty || currentUser?.faculty || 'Engineering';
  const openTournaments = useMemo(
    () => competitions.filter((c) => c.registration_open !== false),
    [competitions]
  );

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTeam, setSubmittedTeam] = useState(null);

  const [selectedSlug, setSelectedSlug] = useState(
    initialTournamentSlug || openTournaments[0]?.slug || competitions[0]?.slug || ''
  );
  const [teamName, setTeamName] = useState(`${officialFaculty} Team`);
  const [entryType, setEntryType] = useState('Main League Team');
  const [teamLogoUrl, setTeamLogoUrl] = useState('');
  const [teamLogoKb, setTeamLogoKb] = useState(0);
  const [squadCodes, setSquadCodes] = useState([]);
  const [playerSearch, setPlayerSearch] = useState('');
  const [rulebookAccepted, setRulebookAccepted] = useState(false);

  const tournament =
    competitions.find((c) => c.slug === selectedSlug) || openTournaments[0] || competitions[0];
  const maxSquadCap = tournament?.max_squad_size || (tournament?.is_asl ? 22 : 30);

  const facultyPlayers = useMemo(() => {
    const q = playerSearch.trim().toLowerCase();
    return athletes
      .filter((a) => a.session === activeSession && a.faculty === officialFaculty)
      .filter(
        (a) =>
          !q ||
          a.full_name.toLowerCase().includes(q) ||
          a.matric_number.toLowerCase().includes(q) ||
          a.athlete_code.toLowerCase().includes(q)
      );
  }, [athletes, activeSession, officialFaculty, playerSearch]);

  // Cup-tied players already registered in this faculty's other ASL squad
  const cupTiedCodes = useMemo(() => {
    if (!tournament?.is_asl) return new Set();
    const conflicting = teamRegistrations.filter(
      (tr) =>
        tr.tournament_slug === tournament.slug &&
        tr.session === activeSession &&
        tr.faculty === officialFaculty &&
        tr.entry_type !== entryType
    );
    return new Set(conflicting.flatMap((tr) => tr.squad_codes || []));
  }, [tournament, teamRegistrations, activeSession, officialFaculty, entryType]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 250, 600);
      setTeamLogoUrl(compressed.dataUrl);
      setTeamLogoKb(compressed.sizeKB);
    } catch (err) {
      setError(err.message || 'Could not compress team logo.');
    }
  };

  const togglePlayer = (player) => {
    setError('');
    if (cupTiedCodes.has(player.athlete_code)) {
      setError(`${player.full_name} is cup-tied to this faculty's other ASL squad.`);
      return;
    }
    setSquadCodes((prev) => {
      if (prev.includes(player.athlete_code)) {
        return prev.filter((c) => c !== player.athlete_code);
      }
      if (prev.length >= maxSquadCap) {
        setError(`Squad limit reached: maximum ${maxSquadCap} players allowed.`);
        return prev;
      }
      return [...prev, player.athlete_code];
    });
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!tournament) {
        setError('Please select an open tournament.');
        return;
      }
      if (!teamName.trim()) {
        setError('Please enter a Team Name.');
        return;
      }
    }
    if (step === 2 && squadCodes.length === 0) {
      setError('Select at least one player from your faculty roster before continuing.');
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!rulebookAccepted) {
      setError('You must confirm that you have read and agreed to the tournament rulebook.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await submitTeamRegistration({
        tournament,
        teamName,
        faculty: officialFaculty,
        entryType,
        teamLogoUrl,
        squadCodes,
        rulebookAccepted,
      });
      setSubmittedTeam(created);
    } catch (err) {
      setError(err.message || 'Failed to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTeam) {
    return (
      <div className="bg-white rounded-2xl border-2 border-[#006837] p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h2 className="font-display font-bold text-xl text-[#0F172A]">
          Team Submitted for Super Admin Approval
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          <strong>{submittedTeam.team_name}</strong> ({submittedTeam.squad_codes.length} players) has been submitted for{' '}
          <strong>{submittedTeam.tournament_name}</strong>. Status: <StatusPill status="pending" />
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedTeam(null);
            setStep(1);
            setSquadCodes([]);
            setRulebookAccepted(false);
          }}
          className="px-5 py-2.5 rounded-lg bg-[#006837] text-white text-xs font-semibold min-h-[44px]"
        >
          Register Another Team
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: '1. Team Details' },
          { num: 2, label: '2. Players Details' },
          { num: 3, label: '3. Rulebook & Confirm' },
        ].map((s) => (
          <div
            key={s.num}
            className={`px-3 py-2 rounded-lg text-xs font-semibold text-center border whitespace-nowrap ${
              step === s.num
                ? 'bg-[#006837] text-white border-[#006837]'
                : step > s.num
                ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200'
                : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FEE2E2] border border-red-200 text-[#B91C1C] text-xs font-medium flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* SECTION 1: TEAM DETAILS */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-[#0F172A]">
              Section 1: Team Details
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Open Tournament *
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    setSquadCodes([]);
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                >
                  {openTournaments.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.sport})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Faculty (Auto-Locked)
                </label>
                <div className="w-full border border-slate-200 bg-slate-100 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 flex items-center justify-between min-h-[44px]">
                  <span>{officialFaculty}</span>
                  <Lock className="w-4 h-4 text-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Team Name *
                </label>
                <input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Engineering Stallions FC"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Entry Type
                </label>
                <select
                  value={entryType}
                  onChange={(e) => {
                    setEntryType(e.target.value);
                    setSquadCodes([]);
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                >
                  <option value="Main League Team">Main League Team</option>
                  <option value="Playoff / Second Team">Playoff / Second Team</option>
                </select>
              </div>
            </div>

            <label className="block border border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-[#006837]">
              <Upload className="w-5 h-5 mx-auto text-[#006837] mb-1" />
              <span className="text-xs font-semibold block">Upload Team Logo (Optional)</span>
              <span className="text-[11px] text-slate-500">
                {teamLogoUrl ? `Logo Ready (${teamLogoKb} KB)` : 'Automatically compressed under 250KB'}
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>
        )}

        {/* SECTION 2: PLAYERS DETAILS */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-lg text-[#0F172A] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#006837]" />
                  Section 2: Select Faculty Squad
                </h3>
                <p className="text-xs text-slate-500">
                  Showing {officialFaculty} students only.{' '}
                  {tournament?.is_asl && 'ASL Cup-Tied Lock & 22-player cap enforced.'}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono-tabular font-bold text-[#006837]">
                {squadCodes.length} / {maxSquadCap} Selected
              </span>
            </div>

            <input
              value={playerSearch}
              onChange={(e) => setPlayerSearch(e.target.value)}
              placeholder="Search faculty student by name, matric, or code..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
            />

            <div className="border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto divide-y divide-slate-100">
              {facultyPlayers.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">
                  No registered students found for Faculty of {officialFaculty}.
                </p>
              ) : (
                facultyPlayers.map((p) => {
                  const selected = squadCodes.includes(p.athlete_code);
                  const isCupTied = cupTiedCodes.has(p.athlete_code);
                  const unverified = p.status !== 'accredited';
                  return (
                    <label
                      key={p.athlete_code}
                      className={`p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 ${
                        isCupTied ? 'opacity-60 bg-red-50/40' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          disabled={isCupTied}
                          checked={selected}
                          onChange={() => togglePlayer(p)}
                          className="accent-[#006837]"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#0F172A] truncate">
                            {p.full_name}
                          </p>
                          <p className="font-mono-tabular text-xs text-slate-500">
                            {p.matric_number} • {p.athlete_code} • {p.sport}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isCupTied && (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#B91C1C] text-[10px] font-bold">
                            Cup-Tied
                          </span>
                        )}
                        {unverified && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#B45309] text-[10px] font-semibold">
                            Needs Accreditation
                          </span>
                        )}
                        <StatusPill status={p.status} />
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* SECTION 3: RULEBOOK REVIEW & CONFIRMATION */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-[#0F172A] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#006837]" />
              Section 3: Official Rulebook &amp; Confirmation
            </h3>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#006837]">
                {tournament?.name} — Official Regulations
              </p>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                {tournament?.rulebook_content ||
                  'Standard ABUSRC Directorate of Sports eligibility and fair-play regulations apply.'}
              </pre>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs text-slate-700 space-y-1">
              <p><strong>Team:</strong> {teamName} ({entryType})</p>
              <p><strong>Faculty:</strong> {officialFaculty}</p>
              <p><strong>Squad Size:</strong> {squadCodes.length} player(s)</p>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={rulebookAccepted}
                onChange={(e) => setRulebookAccepted(e.target.checked)}
                className="mt-0.5 accent-[#006837]"
              />
              <span>
                I have read and agree to the official tournament rulebook and eligibility rules on behalf of Faculty of {officialFaculty}.
              </span>
            </label>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-1.5 min-h-[44px]"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!rulebookAccepted || submitting}
              className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] disabled:opacity-50 text-white text-xs font-semibold min-h-[44px]"
            >
              {submitting ? 'Submitting...' : 'Submit Registration for Super Admin Approval'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
