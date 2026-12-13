'use client';

import React from 'react';
import Link from 'next/link';
import { useSportsHub } from '../context/SportsHubContext';

export default function Footer() {
  const { activeSession } = useSportsHub();

  return (
    <footer className="no-print bg-[#0F172A] text-slate-300 border-t border-slate-800 mt-12">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 grid md:grid-cols-3 gap-6 text-sm">
        <div>
          <p className="font-display font-bold text-white text-base">ABUSRC SPORTS HUB</p>
          <p className="text-xs text-slate-400 mt-1">
            Directorate of Sports • Ahmadu Bello University, Zaria ({activeSession} Session)
          </p>
          <p className="text-xs text-emerald-400 mt-2 font-medium">
            One Campus. Every Sport. Verified.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <Link href="/" className="hover:text-white">Public Hub</Link>
          <Link href="/competitions/inter-faculty" className="hover:text-white">Inter-Faculty</Link>
          <Link href="/competitions/interstate" className="hover:text-white">Interstate Bracket</Link>
          <Link href="/competitions/ramadan-cup" className="hover:text-white">Ramadan Cup</Link>
          <Link href="/register" className="hover:text-white">Athlete Registration</Link>
          <Link href="/verify" className="hover:text-white">Verify Digital Pass</Link>
        </div>

        <div className="text-xs text-slate-400 md:text-right space-y-1">
          <p>
            Official Football Analytics Partner:{' '}
            <a
              href="https://scout.tacticaengine.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#D97706] hover:underline font-semibold"
            >
              Tactica
            </a>
          </p>
          <p>Strict Public/Private Data Segregation Enabled</p>
          <p className="text-slate-500">abusrcsports.com.ng • sports.abusrc.org.ng</p>
        </div>
      </div>
    </footer>
  );
}
