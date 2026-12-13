'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, ChevronDown, LogOut, UserCircle2 } from 'lucide-react';
import { useSportsHub } from '../context/SportsHubContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sessions, activeSession, setActiveSession, currentUser, logout } = useSportsHub();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = currentUser?.role || 'student';
  const isOfficial = role === 'faculty_dos' || role === 'faculty_ambassador';

  const navLinks =
    role === 'super_admin'
      ? [
          { href: '/admin/analytics', label: 'Admin Command' },
          { href: '/committee', label: 'Committee & Rosters' },
          { href: '/committee/logger', label: 'Match Logger' },
          { href: '/competitions/abusite-super-league', label: 'Competitions' },
          { href: '/verify', label: 'Verify Pass' },
        ]
      : isOfficial
      ? [
          { href: '/faculty-portal', label: 'Competitions' },
          { href: '/faculty-portal?tab=wizard', label: 'Register Team / Players' },
          { href: '/faculty-portal?tab=roster', label: 'My Faculty Roster' },
          { href: '/faculty-portal?tab=complaints', label: 'File a Complaint' },
          { href: '/faculty-portal?tab=profile', label: 'Profile' },
        ]
      : [
          { href: '/', label: 'My Tournaments' },
          { href: '/register', label: 'My Profile / Player Details' },
          { href: '/competitions/abusite-super-league', label: 'Competitions' },
        ];

  const isTabActive = (href) => {
    const cleanHref = href.split('?')[0];
    if (cleanHref === '/') return pathname === '/';
    if (cleanHref.startsWith('/competitions')) return pathname.startsWith('/competitions');
    if (cleanHref === '/faculty-portal') return false; // Tab state handled inside Faculty Portal
    return pathname === cleanHref;
  };

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  const homeHref =
    role === 'super_admin'
      ? '/admin/analytics'
      : isOfficial
      ? '/faculty-portal'
      : '/';

  const roleBadgeLabel =
    role === 'super_admin'
      ? 'Super Admin'
      : role === 'faculty_dos'
      ? 'Faculty DOS'
      : role === 'faculty_ambassador'
      ? 'Ambassador'
      : 'Student';

  return (
    <header className="no-print sticky top-0 z-40 bg-[#006837] text-white shadow-md border-b border-[#004D29]">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <Link href={homeHref} className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/crest.png"
              alt="ABUSRC Sports Hub Crest"
              className="w-9 h-9 object-contain shrink-0 drop-shadow-xs"
            />
            <div className="leading-tight">
              <span className="font-display font-bold text-base tracking-tight block whitespace-nowrap">
                ABUSRC SPORTS HUB
              </span>
              <span className="text-[11px] text-emerald-100/90 hidden xl:block whitespace-nowrap">
                One Campus. Every Sport. Verified.
              </span>
            </div>
          </Link>

          <div className="hidden xl:flex items-center ml-1 bg-[#004D29] rounded-full px-3 py-1 border border-emerald-600/40 shrink-0">
            <select
              aria-label="Academic Session"
              value={activeSession}
              onChange={(e) => setActiveSession(e.target.value)}
              className="bg-transparent text-xs font-mono-tabular font-semibold text-white focus:outline-none cursor-pointer"
            >
              {sessions.map((s) => (
                <option key={s} value={s} className="text-slate-900 bg-white">
                  {s} {s === sessions[0] ? '(Active)' : '(Archive)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const active = isTabActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition min-h-[40px] flex items-center ${
                  active
                    ? 'bg-white text-[#006837] font-semibold shadow-sm'
                    : 'text-emerald-50 hover:bg-[#004D29]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {currentUser && (
            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-emerald-600/50 shrink-0">
              <div className="px-2.5 py-1.5 rounded-lg bg-[#004D29] text-xs flex items-center gap-1.5 whitespace-nowrap">
                <UserCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="font-semibold">{roleBadgeLabel}</span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg bg-[#004D29] hover:bg-red-700 text-white transition min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="lg:hidden p-2 rounded-lg bg-[#004D29] text-white min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#004D29] border-t border-emerald-700/50 px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-700/40">
            <span className="text-xs text-emerald-100">Session:</span>
            <div className="flex items-center gap-1">
              <select
                value={activeSession}
                onChange={(e) => setActiveSession(e.target.value)}
                className="bg-[#006837] text-xs font-mono-tabular font-semibold text-white rounded px-2.5 py-1.5"
              >
                {sessions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-emerald-200 -ml-5 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg bg-[#006837] text-xs font-medium text-white text-center min-h-[44px] flex items-center justify-center"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {currentUser && (
            <button
              onClick={() => {
                handleLogout();
                setMobileOpen(false);
              }}
              className="w-full px-4 py-2.5 rounded-lg bg-red-700 text-sm font-semibold text-white min-h-[44px]"
            >
              Sign Out ({roleBadgeLabel})
            </button>
          )}
        </div>
      )}
    </header>
  );
}
