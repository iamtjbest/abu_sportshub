'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Clock, ShieldAlert, LogOut } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';

export default function PendingApprovalPage() {
  const router = useRouter();
  const { currentUser, logout } = useSportsHub();

  const handleSignOut = async () => {
    await logout();
    router.push('/auth/login');
  };

  const isRejected = currentUser?.approval_status === 'rejected';
  const roleLabel =
    currentUser?.role === 'faculty_dos' ? 'Faculty DOS' : 'Faculty Ambassador';

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xl text-center space-y-5">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${
            isRejected ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#FEF3C7] text-[#B45309]'
          }`}
        >
          {isRejected ? <ShieldAlert className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700">
            {roleLabel} • {currentUser?.faculty || currentUser?.assigned_faculty || 'ABU Faculty'}
          </span>
          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            {isRejected ? 'Official Role Request Declined' : 'Pending Super Admin Verification'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isRejected
              ? 'Your Faculty Official role request was not approved by the Directorate of Sports. Please contact the ABUSRC Director of Competitions for assistance.'
              : `Thank you, ${currentUser?.full_name || 'Official'}. Your ${roleLabel} account is awaiting verification by the Super Admin. Once approved, you will receive an email notification with a link to access your Faculty Portal.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
        >
          <LogOut className="w-4 h-4" />
          Sign Out &amp; Return to Login
        </button>
      </div>
    </div>
  );
}
