'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';

export default function ForbiddenPage() {
  const { currentUser } = useSportsHub();

  const role = currentUser?.role;
  const backHref =
    role === 'super_admin'
      ? '/admin/analytics'
      : role === 'faculty_dos' || role === 'faculty_ambassador'
      ? '/faculty-portal'
      : role === 'student'
      ? '/'
      : '/auth/login';

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-red-200 p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-mono-tabular text-xs font-bold tracking-wider">
            ERROR 403 • ACCESS DENIED
          </span>
          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            Permission Required
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your current account role does not have permission to view this section of the ABUSRC Sports Hub.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link
            href={backHref}
            className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to My Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
