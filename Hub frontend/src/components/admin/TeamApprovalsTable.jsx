'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, Users, Eye, X, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { StatusPill } from '../StatusPill';

export default function TeamApprovalsTable() {
  const { activeSession, teamRegistrations, athletes, reviewTeamRegistration } = useSportsHub();
  const rows = teamRegistrations.filter((tr) => tr.session === activeSession);

  const [inspectingTeam, setInspectingTeam] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Incomplete or ineligible squad');

  const resolveSquadPlayers = (codes = []) =>
    codes.map((code) => {
      const found = athletes.find((a) => a.athlete_code === code);
      return (
        found || {
          athlete_code: code,
          full_name: 'Unknown Player',
          matric_number: '—',
          sport: '—',
          state_of_origin: '—',
          status: 'pending',
        }
      );
    });

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex items-center gap-2">
        <Users className="w-5 h-5 text-[#006837]" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Submitted Tournament Team Registrations ({rows.length})
          </h2>
          <p className="text-xs text-slate-500">
            Inspect full squad lists, player accreditation statuses, and rulebook confirmations before approving.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3 px-4">Team &amp; Faculty</th>
              <th className="py-3 px-4">Tournament &amp; Entry</th>
              <th className="py-3 px-4">Squad Size</th>
              <th className="py-3 px-4">Rulebook</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((tr) => (
              <tr key={tr.id} className="hover:bg-slate-50">
                <td className="py-3 px-4">
                  <p className="font-semibold text-[#0F172A]">{tr.team_name}</p>
                  <p className="text-xs text-slate-500">
                    {tr.faculty} • Submitted by {tr.submitted_by_name}
                  </p>
                </td>
                <td className="py-3 px-4 text-xs">
                  <p className="font-medium">{tr.tournament_name}</p>
                  <p className="text-slate-500">{tr.entry_type}</p>
                </td>
                <td className="py-3 px-4 font-mono-tabular text-xs font-semibold">
                  {(tr.squad_codes || []).length} players
                </td>
                <td className="py-3 px-4 text-xs text-[#15803D] font-semibold">
                  {tr.rulebook_accepted ? 'Agreed' : 'No'}
                </td>
                <td className="py-3 px-4">
                  <StatusPill status={tr.approval_status} />
                </td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setInspectingTeam(tr)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewTeamRegistration(tr.id, 'approved')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewTeamRegistration(tr.id, 'rejected', rejectionReason)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Team & Squad Inspection Drawer */}
      {inspectingTeam && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex justify-end">
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                {inspectingTeam.team_logo_url ? (
                  <img
                    src={inspectingTeam.team_logo_url}
                    alt={inspectingTeam.team_name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#006837] text-white flex items-center justify-center font-display font-bold text-sm">
                    {inspectingTeam.faculty?.slice(0, 3).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#006837]">
                    {inspectingTeam.tournament_name}
                  </span>
                  <h3 className="font-display font-bold text-xl text-[#0F172A]">
                    {inspectingTeam.team_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Faculty of {inspectingTeam.faculty} • {inspectingTeam.entry_type}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingTeam(null)}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata Summary */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Submitted By</span>
                <strong className="text-[#0F172A]">{inspectingTeam.submitted_by_name}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Current Status</span>
                <div className="mt-1">
                  <StatusPill status={inspectingTeam.approval_status} />
                </div>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 flex items-center gap-2 text-[#15803D]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Rulebook Accepted:{' '}
                  <strong>
                    {inspectingTeam.rulebook_accepted ? 'Yes' : 'No'}
                  </strong>
                  {inspectingTeam.rulebook_accepted_at
                    ? ` (${new Date(inspectingTeam.rulebook_accepted_at).toLocaleDateString()})`
                    : ''}
                </span>
              </div>
            </div>

            {/* Registered Squad List */}
            <div className="space-y-2.5">
              <h4 className="font-display font-bold text-sm text-[#0F172A]">
                Registered Squad Players ({(inspectingTeam.squad_codes || []).length})
              </h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                {resolveSquadPlayers(inspectingTeam.squad_codes).map((player, idx) => (
                  <div
                    key={player.athlete_code}
                    className="p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {idx + 1}. {player.full_name}
                      </p>
                      <p className="font-mono-tabular text-slate-500">
                        {player.matric_number} • {player.athlete_code} • {player.sport}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {player.department || ''} • {player.state_of_origin} State
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {player.status !== 'accredited' && (
                        <AlertTriangle
                          title="Player not yet accredited"
                          className="w-4 h-4 text-[#D97706]"
                        />
                      )}
                      <StatusPill status={player.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Approval Actions inside Drawer */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <button
                type="button"
                onClick={() => {
                  reviewTeamRegistration(inspectingTeam.id, 'approved');
                  setInspectingTeam(null);
                }}
                className="w-full py-3 rounded-xl bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve Team Registration
              </button>

              <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                <input
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Reason for rejection..."
                  className="w-full border border-red-200 rounded-lg px-3 py-2 text-xs bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    reviewTeamRegistration(inspectingTeam.id, 'rejected', rejectionReason);
                    setInspectingTeam(null);
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#B91C1C] hover:bg-red-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                >
                  <XCircle className="w-4 h-4" /> Reject Team Registration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
