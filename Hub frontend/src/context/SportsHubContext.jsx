'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createClient, isSupabaseConfigured } from '../lib/supabase/client';
import { SESSIONS } from '../lib/constants';
import {
  getInitialState,
  fetchPublicPortalData,
  sendApprovalNotification,
} from '../lib/dataService';

const SportsHubContext = createContext(null);

export function SportsHubProvider({ children }) {
  const initial = getInitialState();

  const [sessions, setSessions] = useState(initial.sessions || SESSIONS);
  const [activeSession, setActiveSession] = useState(SESSIONS[0]);
  const [competitions, setCompetitions] = useState(initial.competitions);
  const [athletes, setAthletes] = useState(initial.athletes);
  const [matches, setMatches] = useState(initial.matches);
  const [standings, setStandings] = useState(initial.standings);
  const [ramadanGroups] = useState(initial.ramadanGroups);
  const [aslStandings] = useState(initial.aslStandings);
  const [teamRegistrations, setTeamRegistrations] = useState(initial.teamRegistrations);
  const [complaints, setComplaints] = useState(initial.complaints);
  const [auditLogs, setAuditLogs] = useState(initial.auditLogs);
  const [userAccounts, setUserAccounts] = useState(initial.userAccounts);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (isSupabaseConfigured) {
        try {
          const supabase = createClient();
          const [portalData, authRes] = await Promise.all([
            fetchPublicPortalData(),
            supabase.auth.getUser(),
          ]);
          if (mounted) {
            setCompetitions(portalData.competitions || []);
            setAthletes(portalData.athletes || []);
            setMatches(portalData.matches || []);
            setStandings(portalData.standings || []);
            setTeamRegistrations(portalData.teamRegistrations || []);
          }
          if (mounted && authRes?.data?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authRes.data.user.id)
              .maybeSingle();
            if (profile) {
              setCurrentUser(profile);
              if (profile.role === 'super_admin') {
                const [profilesRes, complaintsRes, auditRes] = await Promise.all([
                  supabase.from('profiles').select('*').order('created_at', { ascending: false }),
                  supabase.from('complaints').select('*').order('created_at', { ascending: false }),
                  supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
                ]);
                if (profilesRes.data) setUserAccounts(profilesRes.data);
                if (complaintsRes.data) setComplaints(complaintsRes.data);
                if (auditRes.data) setAuditLogs(auditRes.data);
              } else if (profile.role === 'faculty_dos' || profile.role === 'faculty_ambassador') {
                const { data: myComplaints } = await supabase
                  .from('complaints')
                  .select('*')
                  .order('created_at', { ascending: false });
                if (myComplaints) setComplaints(myComplaints);
              }
            }
          }
        } catch {
          // Handled by route error boundaries
        }
      }
      if (mounted) setIsLoading(false);
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const appendAuditLog = useCallback(
    async (action, targetId, details) => {
      const entry = {
        id: `al-${Date.now()}`,
        actor_name: currentUser?.full_name || 'System',
        action,
        target_type: 'portal',
        target_id: targetId,
        details,
        created_at: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
      if (isSupabaseConfigured) {
        const supabase = createClient();
        await supabase.from('audit_logs').insert([
          {
            actor_id: currentUser?.id || null,
            actor_name: entry.actor_name,
            action: entry.action,
            target_type: entry.target_type,
            target_id: entry.target_id,
            details: { message: details },
          },
        ]);
      }
    },
    [currentUser]
  );

  // --- AUTH & ONBOARDING ---
  const signUpAccount = async ({
    fullName,
    email,
    matricNumber,
    faculty,
    department,
    level,
    gender,
    stateOfOrigin,
    phone,
    role,
    password,
  }) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase environment variables are not configured.');
    }
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanMatric = (matricNumber || '').trim().toUpperCase();
    const chosenRole = ['student', 'faculty_dos', 'faculty_ambassador'].includes(role)
      ? role
      : 'student';
    const approvalStatus = chosenRole === 'student' ? 'approved' : 'pending';

    if (!fullName?.trim() || !cleanEmail || !password) {
      throw new Error('Full Name, Email, and Password are required.');
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { full_name: fullName.trim(), role: chosenRole } },
    });
    if (error) throw new Error(error.message);

    const profileRow = {
      id: data.user?.id,
      full_name: fullName.trim(),
      email: cleanEmail,
      matric_number: cleanMatric || null,
      faculty: faculty || null,
      department: department?.trim() || null,
      level: level || null,
      gender: gender || null,
      state_of_origin: stateOfOrigin || null,
      phone: phone?.trim() || null,
      role: chosenRole,
      approval_status: approvalStatus,
      assigned_faculty: chosenRole === 'student' ? null : faculty || null,
    };
    if (data?.user) {
      const { error: profErr } = await supabase.from('profiles').insert([profileRow]);
      if (profErr) throw new Error(profErr.message);
    }
    setCurrentUser(profileRow);
    showToast(
      approvalStatus === 'pending'
        ? 'Account created! Awaiting Super Admin verification.'
        : 'Account created successfully.',
      'success'
    );
    return profileRow;
  };

  const loginAccount = async ({ email, password }) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase environment variables are not configured.');
    }
    const cleanEmail = (email || '').trim().toLowerCase();
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) throw new Error(error.message);
    const { data: profile, error: profError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    if (profError) throw new Error(profError.message);
    setCurrentUser(profile);
    showToast(`Welcome back, ${profile.full_name}`, 'success');
    return profile;
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    showToast('Signed out', 'info');
  };

  const approveOfficialAccount = async (userId, status) => {
    if (currentUser?.role !== 'super_admin') {
      showToast('Only Super Admin can approve official accounts.', 'error');
      return;
    }
    const target = userAccounts.find((u) => u.id === userId);
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase.from('profiles').update({ approval_status: status }).eq('id', userId);
    }
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, approval_status: status } : u))
    );
    if (status === 'approved' && target?.email) {
      await sendApprovalNotification({
        email: target.email,
        fullName: target.full_name,
        role: target.role,
        faculty: target.assigned_faculty || target.faculty,
      });
    }
    await appendAuditLog(
      status === 'approved' ? 'OFFICIAL_APPROVED' : 'OFFICIAL_REJECTED',
      target?.email || userId,
      `${target?.full_name} (${target?.role}) marked ${status}`
    );
    showToast(`Official account ${status}`, status === 'approved' ? 'success' : 'info');
  };

  const assignUserRole = async (userId, newRole, assignedFaculty = null) => {
    if (currentUser?.role !== 'super_admin') return;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase
        .from('profiles')
        .update({ role: newRole, assigned_faculty: assignedFaculty, approval_status: 'approved' })
        .eq('id', userId);
    }
    setUserAccounts((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, assigned_faculty: assignedFaculty, approval_status: 'approved' }
          : u
      )
    );
    await appendAuditLog('ROLE_ASSIGNED', userId, `Assigned role=${newRole}`);
    showToast(`Role updated to ${newRole}`, 'success');
  };

  // --- ATHLETES ---
  const checkAthleteExists = async (matricNumber) => {
    const clean = (matricNumber || '').trim().toUpperCase();
    if (!clean) return null;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data } = await supabase
        .from('public_athlete_passes')
        .select('*')
        .eq('matric_number', clean)
        .eq('session', activeSession)
        .maybeSingle();
      if (data) return data;
    }
    return (
      athletes.find(
        (a) => a.matric_number.toUpperCase() === clean && a.session === activeSession
      ) || null
    );
  };

  const registerAthlete = async (form) => {
    const normalizedMatric = form.matric_number.trim().toUpperCase();
    const duplicate = athletes.find(
      (a) =>
        a.matric_number.toUpperCase() === normalizedMatric &&
        a.session === activeSession &&
        a.sport === form.sport
    );
    if (duplicate) {
      throw new Error(
        `Matric ${normalizedMatric} is already registered for ${form.sport} in ${activeSession} (Code: ${duplicate.athlete_code}).`
      );
    }

    const code = `ABU-${activeSession.slice(2, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id: `ath-${Date.now()}`,
      user_id: currentUser?.id || null,
      athlete_code: code,
      session: activeSession,
      full_name: form.full_name.trim(),
      matric_number: normalizedMatric,
      institution: 'Ahmadu Bello University',
      faculty: form.faculty,
      department: form.department.trim(),
      level: form.level,
      gender: form.gender,
      state_of_origin: form.state_of_origin,
      state_verified: false,
      state_locked: false,
      sport: form.sport,
      secondary_sport: form.secondary_sport || '',
      event_category: form.event_category.trim(),
      competitions: form.competitions || [],
      headshot_url: form.headshot_url || null,
      id_card_url: form.id_card_url || null,
      state_proof_url: form.state_proof_url || null,
      phone: form.phone.trim(),
      email: (form.email || '').trim(),
      consent_accepted: Boolean(form.consent),
      status: 'pending',
      rejection_reason: null,
      disciplinary_status: 'clear',
      suspension_matches: 0,
      suspension_reason: null,
      contingent_tag: false,
      goals: 0,
      clean_sheets: 0,
    };

    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data: inserted, error } = await supabase
        .from('athletes')
        .insert([
          {
            user_id: record.user_id,
            athlete_code: record.athlete_code,
            session: record.session,
            full_name: record.full_name,
            matric_number: record.matric_number,
            faculty: record.faculty,
            department: record.department,
            level: record.level,
            gender: record.gender,
            state_of_origin: record.state_of_origin,
            sport: record.sport,
            secondary_sport: record.secondary_sport,
            event_category: record.event_category,
            competitions: record.competitions,
            headshot_url: record.headshot_url,
            id_card_url: record.id_card_url,
            state_proof_url: record.state_proof_url,
            phone: record.phone,
            email: record.email,
            consent_accepted: record.consent_accepted,
            status: 'pending',
          },
        ])
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (inserted) record.id = inserted.id;
    }

    setAthletes((prev) => [record, ...prev]);
    await appendAuditLog('ATHLETE_REGISTERED', code, `${record.full_name} (${record.faculty} • ${record.sport})`);
    showToast(`Registered ${record.full_name} (${code})`, 'success');
    return record;
  };

  const updateAthleteRecord = async (athleteCode, updates, auditAction, auditDetails) => {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { error } = await supabase.from('athletes').update(updates).eq('athlete_code', athleteCode);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
    }
    setAthletes((prev) =>
      prev.map((a) => (a.athlete_code === athleteCode ? { ...a, ...updates } : a))
    );
    if (auditAction) await appendAuditLog(auditAction, athleteCode, auditDetails || '');
    showToast(`Updated ${athleteCode}`, 'success');
  };

  const bulkApproveAthletes = async (athleteCodes) => {
    if (!athleteCodes.length || currentUser?.role !== 'super_admin') return;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase
        .from('athletes')
        .update({ status: 'accredited', rejection_reason: null })
        .in('athlete_code', athleteCodes);
    }
    setAthletes((prev) =>
      prev.map((a) =>
        athleteCodes.includes(a.athlete_code)
          ? { ...a, status: 'accredited', rejection_reason: null }
          : a
      )
    );
    await appendAuditLog('BULK_ACCREDITATION', `${athleteCodes.length} athletes`, `Approved: ${athleteCodes.join(', ')}`);
    showToast(`Accredited ${athleteCodes.length} athletes`, 'success');
  };

  // --- TOURNAMENTS & TEAM WIZARD ---
  const createTournament = async (payload) => {
    if (currentUser?.role !== 'super_admin') {
      showToast('Only the Super Admin can create tournaments.', 'error');
      return null;
    }
    const baseSlug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = competitions.some((c) => c.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const newComp = {
      slug,
      name: payload.name.trim(),
      shortName: (payload.shortName || payload.name).trim(),
      scope: payload.scope || 'inter_faculty',
      scopeLabel: payload.scopeLabel || 'By Faculty',
      format: payload.format || 'Group Stage + Knockout',
      status: payload.status || 'Registration Open',
      registration_open: payload.status === 'Registration Open',
      is_asl: payload.scope === 'asl',
      max_squad_size: Number(payload.max_squad_size) || 22,
      window: payload.window || activeSession,
      sport: payload.sport || 'Football',
      tacticaUrl: payload.tacticaUrl?.trim() || null,
      rulebook_content: payload.rulebook_content?.trim() || 'Standard ABUSRC Directorate of Sports eligibility and fair-play rules apply.',
      description: payload.description?.trim() || `${payload.name} (${activeSession} Session).`,
    };

    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data: inserted } = await supabase
        .from('tournaments')
        .insert([
          {
            slug: newComp.slug,
            name: newComp.name,
            short_name: newComp.shortName,
            scope: newComp.scope,
            sport: newComp.sport,
            format: newComp.format,
            season: activeSession,
            status_label: newComp.status,
            registration_open: newComp.registration_open,
            is_asl: newComp.is_asl,
            max_squad_size: newComp.max_squad_size,
            schedule_window: newComp.window,
            rulebook_content: newComp.rulebook_content,
            tactica_url: newComp.tacticaUrl,
          },
        ])
        .select()
        .single();
      if (inserted) newComp.id = inserted.id;
    }

    setCompetitions((prev) => [newComp, ...prev]);
    await appendAuditLog('TOURNAMENT_CREATED', newComp.slug, `Created ${newComp.name}`);
    showToast(`Tournament "${newComp.name}" created`, 'success');
    return newComp;
  };

  const updateTournament = async (slug, updates) => {
    if (currentUser?.role !== 'super_admin') {
      showToast('Only the Super Admin can edit tournament details.', 'error');
      return false;
    }
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase
        .from('tournaments')
        .update({
          name: updates.name,
          short_name: updates.shortName,
          scope: updates.scope,
          sport: updates.sport,
          format: updates.format,
          status_label: updates.status,
          registration_open: updates.registration_open ?? updates.status === 'Registration Open',
          rulebook_content: updates.rulebook_content,
          schedule_window: updates.window,
          tactica_url: updates.tacticaUrl || null,
        })
        .eq('slug', slug);
    }
    setCompetitions((prev) => prev.map((c) => (c.slug === slug ? { ...c, ...updates } : c)));
    await appendAuditLog('TOURNAMENT_UPDATED', slug, `Updated ${updates.name || slug}`);
    showToast(`Tournament "${updates.name || slug}" updated`, 'success');
    return true;
  };

  const submitTeamRegistration = async ({
    tournament,
    teamName,
    faculty,
    entryType,
    teamLogoUrl,
    squadCodes,
    rulebookAccepted,
  }) => {
    if (!rulebookAccepted) throw new Error('You must accept the official tournament rulebook.');
    if (!teamName?.trim()) throw new Error('Team Name is required.');
    if (!squadCodes?.length) throw new Error('Select at least one player for the squad.');

    const maxCap = tournament.max_squad_size || (tournament.is_asl ? 22 : 30);
    if (squadCodes.length > maxCap) {
      throw new Error(`Squad exceeds maximum cap of ${maxCap} players.`);
    }

    if (tournament.is_asl) {
      const conflictingRegs = teamRegistrations.filter(
        (tr) =>
          tr.tournament_slug === tournament.slug &&
          tr.session === activeSession &&
          tr.faculty === faculty &&
          tr.entry_type !== entryType
      );
      const lockedCodes = new Set(conflictingRegs.flatMap((tr) => tr.squad_codes || []));
      const cupTiedViolations = squadCodes.filter((code) => lockedCodes.has(code));
      if (cupTiedViolations.length > 0) {
        throw new Error(
          `ASL Cup-Tied Lock: ${cupTiedViolations.join(', ')} already registered in this faculty's other ASL squad.`
        );
      }
    }

    const newReg = {
      id: `tr-${Date.now()}`,
      tournament_slug: tournament.slug,
      tournament_name: tournament.name,
      session: activeSession,
      faculty,
      team_name: teamName.trim(),
      entry_type: entryType,
      team_logo_url: teamLogoUrl || null,
      squad_codes: squadCodes,
      rulebook_accepted: true,
      rulebook_accepted_at: new Date().toISOString(),
      approval_status: 'pending',
      submitted_by_name: currentUser?.full_name || 'Faculty Official',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data: inserted, error } = await supabase
        .from('team_registrations')
        .insert([
          {
            tournament_id: tournament.id,
            tournament_slug: tournament.slug,
            session: activeSession,
            faculty,
            team_name: newReg.team_name,
            entry_type: entryType,
            team_logo_url: newReg.team_logo_url,
            rulebook_accepted: true,
            rulebook_accepted_at: newReg.rulebook_accepted_at,
            approval_status: 'pending',
            submitted_by: currentUser?.id,
          },
        ])
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (inserted) newReg.id = inserted.id;
    }

    setTeamRegistrations((prev) => [newReg, ...prev]);
    await appendAuditLog(
      'TEAM_REGISTRATION_SUBMITTED',
      newReg.id,
      `${newReg.team_name} (${faculty}) for ${tournament.name} with ${squadCodes.length} players`
    );
    showToast('Team registration submitted for Super Admin approval', 'success');
    return newReg;
  };

  const reviewTeamRegistration = async (regId, approvalStatus, rejectionReason = null) => {
    if (currentUser?.role !== 'super_admin') {
      showToast('Only Super Admin can approve or reject team registrations.', 'error');
      return;
    }
    const target = teamRegistrations.find((tr) => tr.id === regId);
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase
        .from('team_registrations')
        .update({ approval_status: approvalStatus, rejection_reason: rejectionReason })
        .eq('id', regId);
    }

    setTeamRegistrations((prev) =>
      prev.map((tr) =>
        tr.id === regId
          ? { ...tr, approval_status: approvalStatus, rejection_reason: rejectionReason }
          : tr
      )
    );

    if (approvalStatus === 'approved' && target) {
      setAthletes((prev) =>
        prev.map((a) => {
          if (!(target.squad_codes || []).includes(a.athlete_code)) return a;
          const nextComps = Array.from(new Set([...(a.competitions || []), target.tournament_name]));
          return { ...a, competitions: nextComps };
        })
      );
    }

    await appendAuditLog(
      approvalStatus === 'approved' ? 'TEAM_APPROVED' : 'TEAM_REJECTED',
      regId,
      `${target?.team_name} marked ${approvalStatus}`
    );
    showToast(`Team registration ${approvalStatus}`, approvalStatus === 'approved' ? 'success' : 'info');
  };

  // --- COMPLAINTS ---
  const fileComplaint = async ({ tournamentSlug, subject, category, description }) => {
    const faculty = currentUser?.assigned_faculty || currentUser?.faculty || 'Engineering';
    const newCmp = {
      id: `cmp-${Date.now()}`,
      session: activeSession,
      faculty,
      tournament_slug: tournamentSlug || null,
      subject: subject.trim(),
      category,
      description: description.trim(),
      status: 'open',
      resolution_notes: null,
      filed_by_name: currentUser?.full_name || 'Faculty Official',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data: inserted } = await supabase
        .from('complaints')
        .insert([
          {
            session: activeSession,
            faculty,
            tournament_slug: newCmp.tournament_slug,
            subject: newCmp.subject,
            category,
            description: newCmp.description,
            filed_by: currentUser?.id,
          },
        ])
        .select()
        .single();
      if (inserted) newCmp.id = inserted.id;
    }

    setComplaints((prev) => [newCmp, ...prev]);
    await appendAuditLog('COMPLAINT_FILED', newCmp.id, `${faculty}: ${newCmp.subject}`);
    showToast('Official complaint submitted to Super Admin', 'success');
    return newCmp;
  };

  const resolveComplaint = async (complaintId, status, resolutionNotes) => {
    if (currentUser?.role !== 'super_admin') return;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase
        .from('complaints')
        .update({ status, resolution_notes: resolutionNotes })
        .eq('id', complaintId);
    }
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId ? { ...c, status, resolution_notes: resolutionNotes } : c
      )
    );
    await appendAuditLog('COMPLAINT_UPDATED', complaintId, `Status=${status}`);
    showToast(`Complaint marked ${status}`, 'success');
  };

  // --- MATCHES & STANDINGS ---
  const logMatchResult = async (matchPayload) => {
    const newRecord = {
      ...matchPayload,
      id: `m-${Date.now()}`,
      session: activeSession,
      match_time: new Date().toISOString(),
      winner:
        matchPayload.winner ||
        (matchPayload.score_a > matchPayload.score_b
          ? matchPayload.team_a
          : matchPayload.score_b > matchPayload.score_a
          ? matchPayload.team_b
          : null),
    };

    if (isSupabaseConfigured) {
      const supabase = createClient();
      const { data: inserted } = await supabase
        .from('matches')
        .insert([
          {
            tournament_slug: newRecord.tournament_slug,
            session: newRecord.session,
            sport: newRecord.sport,
            scoring_format: newRecord.scoring_format || 'goals',
            stage: newRecord.stage,
            team_a: newRecord.team_a,
            team_b: newRecord.team_b,
            score_a: newRecord.score_a,
            score_b: newRecord.score_b,
            result_details: newRecord.result_details || {},
            winner: newRecord.winner,
            status: newRecord.status,
            match_time: newRecord.match_time,
            venue: newRecord.venue,
            goalscorers: newRecord.goalscorers || null,
            notes: newRecord.notes || null,
            logged_by: currentUser?.id || null,
          },
        ])
        .select()
        .single();
      if (inserted) newRecord.id = inserted.id;
    }
    setMatches((prev) => [newRecord, ...prev]);
    await appendAuditLog(
      'MATCH_LOGGED',
      newRecord.id,
      `${newRecord.team_a} ${newRecord.score_a}-${newRecord.score_b} ${newRecord.team_b} (${newRecord.sport})`
    );
    showToast('Fixture / Match result saved', 'success');
    return newRecord;
  };

  const updateMatchRecord = async (matchId, updates) => {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase.from('matches').update(updates).eq('id', matchId);
    }
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        const next = { ...m, ...updates };
        if (next.status === 'completed' && !next.winner) {
          next.winner =
            next.score_a > next.score_b
              ? next.team_a
              : next.score_b > next.score_a
              ? next.team_b
              : null;
        }
        return next;
      })
    );
    showToast('Fixture updated', 'success');
  };

  const advanceKnockoutMatch = async (matchId, { score_a, score_b, penalties_a, penalties_b, notes }) => {
    setMatches((prev) => {
      const target = prev.find((m) => m.id === matchId);
      if (!target) return prev;
      let winner = null;
      if (score_a > score_b) winner = target.team_a;
      else if (score_b > score_a) winner = target.team_b;
      else if ((penalties_a ?? 0) > (penalties_b ?? 0)) winner = target.team_a;
      else if ((penalties_b ?? 0) > (penalties_a ?? 0)) winner = target.team_b;

      const slotPropagation = {
        'QF-1': { nextSlot: 'SF-1', field: 'team_a' },
        'QF-2': { nextSlot: 'SF-1', field: 'team_b' },
        'QF-3': { nextSlot: 'SF-2', field: 'team_a' },
        'QF-4': { nextSlot: 'SF-2', field: 'team_b' },
        'SF-1': { nextSlot: 'FINAL', field: 'team_a' },
        'SF-2': { nextSlot: 'FINAL', field: 'team_b' },
      };
      const nextTarget = slotPropagation[target.bracket_slot];

      return prev.map((m) => {
        if (m.id === matchId) {
          return { ...m, score_a, score_b, penalties_a, penalties_b, winner, notes, status: 'completed' };
        }
        if (
          nextTarget &&
          winner &&
          m.tournament_slug === target.tournament_slug &&
          m.bracket_slot === nextTarget.nextSlot
        ) {
          return { ...m, [nextTarget.field]: winner };
        }
        return m;
      });
    });

    await appendAuditLog('KNOCKOUT_ADVANCED', matchId, `Score ${score_a}-${score_b}`);
    showToast('Knockout result saved & bracket updated', 'success');
  };

  const createNewSession = async (newSessionName) => {
    const clean = newSessionName.trim();
    if (!clean) return;
    if (!sessions.includes(clean)) setSessions((prev) => [clean, ...prev]);
    setActiveSession(clean);
    await appendAuditLog('SESSION_ROLLOVER', clean, `Initialized academic session ${clean}`);
    showToast(`Switched to session ${clean}`, 'success');
  };

  const exportAthletesCSV = () => {
    const headers = [
      'Athlete_ID,Session,Name,Matric,Faculty,Department,Level,Gender,State_of_Origin,State_Verified,Sport,Event_Category,Status,Disciplinary,Contingent_Tagged',
    ];
    const rows = athletes
      .filter((a) => a.session === activeSession)
      .map(
        (a) =>
          `${a.athlete_code},${a.session},"${a.full_name}",${a.matric_number},"${a.faculty}","${a.department}",${a.level},${a.gender},"${a.state_of_origin}",${a.state_verified},"${a.sport}","${a.event_category || ''}",${a.status},${a.disciplinary_status},${a.contingent_tag}`
      );
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ABUSRC_Student_Athlete_Database_${activeSession.replace('/', '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Legacy CSV database exported', 'success');
  };

  return (
    <SportsHubContext.Provider
      value={{
        sessions,
        activeSession,
        setActiveSession,
        competitions,
        athletes,
        matches,
        standings,
        ramadanGroups,
        aslStandings,
        teamRegistrations,
        complaints,
        auditLogs,
        userAccounts,
        currentUser,
        setCurrentUser,
        isLoading,
        toast,
        showToast,
        signUpAccount,
        loginAccount,
        logout,
        approveOfficialAccount,
        assignUserRole,
        checkAthleteExists,
        registerAthlete,
        updateAthleteRecord,
        bulkApproveAthletes,
        createTournament,
        updateTournament,
        submitTeamRegistration,
        reviewTeamRegistration,
        fileComplaint,
        resolveComplaint,
        logMatchResult,
        updateMatchRecord,
        advanceKnockoutMatch,
        createNewSession,
        exportAthletesCSV,
      }}
    >
      {children}
    </SportsHubContext.Provider>
  );
}

export function useSportsHub() {
  const ctx = useContext(SportsHubContext);
  if (!ctx) throw new Error('useSportsHub must be used within SportsHubProvider');
  return ctx;
}
