'use client';

import React from 'react';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { FACULTIES } from '../../lib/constants';
import { StatusPill } from '../StatusPill';

export default function OfficialApprovalsTable() {
  const { userAccounts, approveOfficialAccount, assignUserRole } = useSportsHub();

  const officials = userAccounts.filter(
    (u) => u.role === 'faculty_dos' || u.role === 'faculty_ambassador'
  );

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-[#006837]" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            Faculty Official Requests &amp; Role Management
          </h2>
          <p className="text-xs text-slate-500">
            Approving a pending Faculty DOS or Ambassador triggers an automated verification email.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3 px-4">Official</th>
              <th className="py-3 px-4">Faculty</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Approval Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {officials.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="py-3 px-4">
                  <p className="font-semibold text-[#0F172A]">{u.full_name}</p>
                  <p className="font-mono-tabular text-xs text-slate-500">
                    {u.email} {u.matric_number ? `• ${u.matric_number}` : ''}
                  </p>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={u.assigned_faculty || u.faculty || ''}
                    onChange={(e) => assignUserRole(u.id, u.role, e.target.value || null)}
                    className="border border-slate-300 rounded-lg px-2 py-1 text-xs"
                  >
                    {FACULTIES.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      assignUserRole(u.id, e.target.value, u.assigned_faculty || u.faculty)
                    }
                    className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold"
                  >
                    <option value="faculty_dos">Faculty DOS</option>
                    <option value="faculty_ambassador">Faculty Ambassador</option>
                    <option value="student">Student</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </td>
                <td className="py-3 px-4">
                  <StatusPill status={u.approval_status} />
                </td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  {u.approval_status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => approveOfficialAccount(u.id, 'approved')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Email
                    </button>
                  )}
                  {u.approval_status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => approveOfficialAccount(u.id, 'rejected')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
