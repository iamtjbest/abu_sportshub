'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Trophy, Users, MessageSquareWarning, UserCircle2, ClipboardList, ArrowRight } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { StatusPill } from '../../components/StatusPill';
import TeamRegistrationWizard from '../../components/tournament/TeamRegistrationWizard';
import FacultyRosterPanel from '../../components/faculty/FacultyRosterPanel';
import ComplaintForm from '../../components/faculty/ComplaintForm';

function FacultyPortalContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') || 'competitions';

  const { activeSession, competitions, currentUser } = useSportsHub();
  const [activeTab, setActiveTab] = useState(tabParam);
  const [wizardSlug, setWizardSlug] = useState('');

  useEffect(() => {
    setActiveTab(tabParam);
  }, [tabParam]);

  const faculty = currentUser?.assigned_faculty || currentUser?.faculty || 'Engineering';
  const roleLabel =
    currentUser?.role === 'faculty_dos' ? 'Faculty DOS' : 'Faculty Ambassador';

  const openWizardFor = (slug) => {
    setWizardSlug(slug);
    setActiveTab('wizard');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 space-y-6">
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
            {roleLabel} Workspace • {activeSession}
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">
            Faculty of {faculty} Sports Portal
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Register faculty teams for open tournaments, manage your faculty roster, and file official committee complaints.
          </p>
        </div>
        <StatusPill status={currentUser?.approval_status || 'approved'} />
      </section>

      {/* Portal Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'competitions', label: 'Competitions', icon: Trophy },
          { id: 'wizard', label: 'Register Team / Players', icon: ClipboardList },
          { id: 'roster', label: 'My Faculty Roster', icon: Users },
          { id: 'complaints', label: 'File a Complaint', icon: MessageSquareWarning },
          { id: 'profile', label: 'Profile', icon: UserCircle2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 min-h-[44px] whitespace-nowrap transition ${
                activeTab === t.id
                  ? 'bg-[#006837] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: COMPETITIONS */}
      {activeTab === 'competitions' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {competitions.map((comp) => (
            <div
              key={comp.slug}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {comp.sport} • {comp.scopeLabel}
                  </span>
                  <StatusPill status={comp.registration_open ? 'Registration Open' : comp.status} />
                </div>
                <h2 className="font-display font-bold text-base text-[#0F172A]">{comp.name}</h2>
                <p className="text-xs text-slate-500">{comp.format}</p>
              </div>
              {comp.registration_open ? (
                <button
                  type="button"
                  onClick={() => openWizardFor(comp.slug)}
                  className="w-full py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                >
                  Register Team <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-xs text-slate-400 font-medium text-center py-2 bg-slate-50 rounded-lg">
                  Registration Closed
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB: TEAM REGISTRATION WIZARD */}
      {activeTab === 'wizard' && <TeamRegistrationWizard initialTournamentSlug={wizardSlug} />}

      {/* TAB: FACULTY ROSTER */}
      {activeTab === 'roster' && <FacultyRosterPanel />}

      {/* TAB: COMPLAINTS */}
      {activeTab === 'complaints' && <ComplaintForm />}

      {/* TAB: PROFILE */}
      {activeTab === 'profile' && (
        <section className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-3 text-sm">
          <h2 className="font-display font-bold text-lg text-[#0F172A]">Official Profile</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border">
              <span className="text-slate-400 block">Full Name</span>
              <strong className="text-[#0F172A]">{currentUser?.full_name}</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border">
              <span className="text-slate-400 block">Role</span>
              <strong className="text-[#006837]">{roleLabel}</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border">
              <span className="text-slate-400 block">Assigned Faculty</span>
              <strong className="text-[#0F172A]">{faculty}</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border">
              <span className="text-slate-400 block">Email</span>
              <strong className="text-[#0F172A]">{currentUser?.email}</strong>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function FacultyPortalPage() {
  return (
    <Suspense fallback={<div className="max-w-[1200px] mx-auto px-4 py-8 text-sm text-slate-500">Loading Faculty Portal...</div>}>
      <FacultyPortalContent />
    </Suspense>
  );
}
