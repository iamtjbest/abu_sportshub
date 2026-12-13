import { createClient, isSupabaseConfigured } from './supabase/client';
import { SESSIONS } from './constants';

export function getInitialState() {
  return {
    sessions: SESSIONS,
    competitions: [],
    athletes: [],
    matches: [],
    standings: [],
    ramadanGroups: [],
    aslStandings: [],
    teamRegistrations: [],
    complaints: [],
    auditLogs: [],
    userAccounts: [],
  };
}

export async function fetchPublicPortalData() {
  if (!isSupabaseConfigured) {
    return getInitialState();
  }
  const supabase = createClient();
  const [tRes, aRes, mRes, sRes, trRes] = await Promise.all([
    supabase.from('tournaments').select('*').order('created_at', { ascending: false }),
    supabase.from('public_athlete_passes').select('*'),
    supabase.from('matches').select('*').order('created_at', { ascending: false }),
    supabase.from('standings_points').select('*'),
    supabase.from('team_registrations').select('*').order('created_at', { ascending: false }),
  ]);

  return {
    competitions: (tRes.data || []).map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      shortName: t.short_name || t.name,
      scope: t.scope,
      scopeLabel:
        t.scope === 'interstate'
          ? 'By State of Origin'
          : t.scope === 'talent_id'
          ? 'University-Wide'
          : 'By Faculty',
      format: t.format || 'Group Stage + Knockout',
      status: t.status_label || 'Registration Open',
      registration_open: t.registration_open ?? true,
      is_asl: t.is_asl ?? false,
      max_squad_size: t.max_squad_size || 22,
      window: t.schedule_window || t.season,
      sport: t.sport || 'Football',
      tacticaUrl: t.tactica_url,
      rulebook_content: t.rulebook_content || '',
      description: `${t.name} (${t.season})`,
    })),
    athletes: aRes.data || [],
    matches: mRes.data || [],
    standings: sRes.data || [],
    teamRegistrations: trRes.data || [],
  };
}

export async function sendApprovalNotification({ email, fullName, role, faculty }) {
  try {
    await fetch('/api/notify-approval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, fullName, role, faculty }),
    });
  } catch {
    // Non-blocking notification failure
  }
}
