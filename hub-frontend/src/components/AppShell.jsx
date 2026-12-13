'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSportsHub } from '../context/SportsHubContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ToastBanner from './ToastBanner';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isLoading } = useSportsHub();

  const isAuthPage = pathname === '/auth/login';
  const isPendingPage = pathname === '/pending-approval';

  useEffect(() => {
    if (isLoading) return;

    if (!currentUser && !isAuthPage) {
      router.replace('/auth/login');
      return;
    }

    if (currentUser) {
      const role = currentUser.role || 'student';
      const isOfficial = role === 'faculty_dos' || role === 'faculty_ambassador';
      const isPendingOfficial = isOfficial && currentUser.approval_status !== 'approved';

      if (isPendingOfficial && !isPendingPage && !isAuthPage) {
        router.replace('/pending-approval');
        return;
      }

      if (!isPendingOfficial && isPendingPage) {
        router.replace(role === 'super_admin' ? '/admin/analytics' : isOfficial ? '/faculty-portal' : '/');
        return;
      }

      if (role === 'student') {
        if (
          pathname.startsWith('/admin') ||
          pathname.startsWith('/committee') ||
          pathname.startsWith('/ambassador') ||
          pathname.startsWith('/faculty-portal')
        ) {
          router.replace('/forbidden');
        }
      } else if (isOfficial) {
        if (pathname.startsWith('/admin') || pathname.startsWith('/committee')) {
          router.replace('/forbidden');
        }
      }
    }
  }, [currentUser, isLoading, isAuthPage, isPendingPage, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A] text-white">
        <div className="text-center space-y-2.5">
          <img
            src="/images/crest.png"
            alt="ABUSRC Sports Hub Crest"
            className="w-14 h-14 object-contain mx-auto animate-pulse"
          />
          <p className="font-display font-bold text-sm tracking-wide">ABUSRC SPORTS HUB</p>
          <p className="text-xs text-slate-400">Loading portal...</p>
        </div>
      </div>
    );
  }

  if (!currentUser && !isAuthPage) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {!isAuthPage && !isPendingPage && <Navbar />}
      <ToastBanner />
      <main className="flex-1">{children}</main>
      {!isAuthPage && !isPendingPage && <Footer />}
    </div>
  );
}
