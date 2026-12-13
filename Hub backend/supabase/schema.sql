-- ABUSRC Sports Hub — Production Supabase PostgreSQL Schema & Strict RBAC RLS
-- Run this directly in your Supabase SQL Editor.

-- 1. ENUMS FOR CLEAN DATA INTEGRITY
CREATE TYPE user_role AS ENUM ('super_admin', 'faculty_dos', 'faculty_ambassador', 'student');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE accreditation_status AS ENUM ('pending', 'ambassador_verified', 'accredited', 'rejected');
CREATE TYPE tournament_scope AS ENUM ('ramadan_cup', 'inter_faculty', 'interstate', 'asl', 'nw_festival', 'talent_id');

-- 2. PROFILES (Linked to Supabase Auth — 3-Tier RBAC)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  matric_number TEXT,
  faculty TEXT,
  department TEXT,
  level TEXT,
  gender TEXT CHECK (gender IN ('Male', 'Female')),
  state_of_origin TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'student',
  approval_status approval_status NOT NULL DEFAULT 'approved', -- 'pending' for faculty_dos / faculty_ambassador until Super Admin verifies
  assigned_faculty TEXT,
  assigned_sport TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TOURNAMENTS TABLE
CREATE TABLE tournaments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  scope tournament_scope NOT NULL DEFAULT 'inter_faculty',
  sport TEXT NOT NULL DEFAULT 'Football',
  format TEXT DEFAULT 'Group Stage + Knockout',
  season TEXT NOT NULL DEFAULT '2026/2027',
  status_label TEXT DEFAULT 'Registration Open',
  registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  is_asl BOOLEAN NOT NULL DEFAULT FALSE,
  max_squad_size INT DEFAULT 22,
  rulebook_content TEXT,
  schedule_window TEXT,
  tactica_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. STUDENT-ATHLETE DATABASE (Core Legacy Table)
CREATE TABLE athletes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  athlete_code TEXT UNIQUE NOT NULL,
  session TEXT NOT NULL DEFAULT '2026/2027',
  full_name TEXT NOT NULL,
  matric_number TEXT NOT NULL,
  institution TEXT DEFAULT 'Ahmadu Bello University',
  faculty TEXT NOT NULL,
  department TEXT NOT NULL,
  level TEXT DEFAULT '300L',
  gender TEXT CHECK (gender IN ('Male', 'Female')) NOT NULL,
  state_of_origin TEXT NOT NULL,
  state_verified BOOLEAN DEFAULT FALSE,
  state_locked BOOLEAN DEFAULT FALSE,
  sport TEXT NOT NULL,
  secondary_sport TEXT,
  event_category TEXT,
  competitions TEXT[] DEFAULT ARRAY[]::TEXT[],
  headshot_url TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  id_card_url TEXT,
  state_proof_url TEXT,
  consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  status accreditation_status DEFAULT 'pending',
  rejection_reason TEXT,
  disciplinary_status TEXT DEFAULT 'clear' CHECK (disciplinary_status IN ('clear', 'yellow_warning', 'suspended')),
  suspension_matches INT DEFAULT 0,
  suspension_reason TEXT,
  contingent_tag BOOLEAN DEFAULT FALSE,
  verified_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(matric_number, session, sport)
);

-- 5. TEAM REGISTRATIONS (Submitted by Faculty DOS / Ambassador -> Approved by Super Admin)
CREATE TABLE team_registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  tournament_slug TEXT NOT NULL,
  session TEXT NOT NULL DEFAULT '2026/2027',
  faculty TEXT NOT NULL,
  team_name TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'Main League Team' CHECK (entry_type IN ('Main League Team', 'Playoff / Second Team')),
  team_logo_url TEXT,
  rulebook_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  rulebook_accepted_at TIMESTAMPTZ,
  approval_status approval_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  submitted_by UUID REFERENCES profiles(id) NOT NULL,
  reviewed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SQUAD MEMBERS (Enforces ASL 22-player cap & Cup-Tied Lock)
CREATE TABLE squad_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_registration_id UUID REFERENCES team_registrations(id) ON DELETE CASCADE NOT NULL,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  athlete_id UUID REFERENCES athletes(id) ON DELETE CASCADE NOT NULL,
  athlete_code TEXT NOT NULL,
  faculty TEXT NOT NULL,
  session TEXT NOT NULL DEFAULT '2026/2027',
  entry_type TEXT NOT NULL DEFAULT 'Main League Team',
  jersey_number INT,
  is_cup_tied BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_registration_id, athlete_id)
);

-- 7. MID-SEASON INTRA-FACULTY TRANSFERS (Max 3 per team in ASL)
CREATE TABLE transfers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session TEXT NOT NULL DEFAULT '2026/2027',
  faculty TEXT NOT NULL,
  athlete_id UUID REFERENCES athletes(id) ON DELETE CASCADE NOT NULL,
  from_team_id UUID REFERENCES team_registrations(id) ON DELETE CASCADE NOT NULL,
  to_team_id UUID REFERENCES team_registrations(id) ON DELETE CASCADE NOT NULL,
  approval_status approval_status NOT NULL DEFAULT 'pending',
  requested_by UUID REFERENCES profiles(id) NOT NULL,
  approved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. COMPLAINTS & DISPUTES (Filed by Faculty DOS / Ambassadors -> Reviewed by Super Admin)
CREATE TABLE complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session TEXT NOT NULL DEFAULT '2026/2027',
  faculty TEXT NOT NULL,
  tournament_slug TEXT,
  subject TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Eligibility Dispute',
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  filed_by UUID REFERENCES profiles(id) NOT NULL,
  resolved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. MATCHES & MULTI-SPORT RESULTS LOGGING
CREATE TABLE matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  tournament_slug TEXT,
  session TEXT NOT NULL DEFAULT '2026/2027',
  sport TEXT NOT NULL,
  scoring_format TEXT NOT NULL DEFAULT 'goals' CHECK (scoring_format IN ('goals', 'points', 'sets', 'heats')),
  stage TEXT NOT NULL,
  bracket_slot TEXT,
  team_a TEXT NOT NULL,
  team_b TEXT NOT NULL,
  score_a INT DEFAULT 0,
  score_b INT DEFAULT 0,
  penalties_a INT,
  penalties_b INT,
  result_details JSONB DEFAULT '{}'::JSONB, -- Stores set scores, quarter points, or track heat times/medals
  winner TEXT,
  status TEXT CHECK (status IN ('scheduled', 'live', 'completed', 'postponed')) DEFAULT 'scheduled',
  match_time TIMESTAMPTZ,
  venue TEXT,
  goalscorers TEXT,
  notes TEXT,
  logged_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. OVERALL FACULTY / UNIVERSITY POINTS TABLE
CREATE TABLE standings_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  session TEXT NOT NULL DEFAULT '2026/2027',
  entity_name TEXT NOT NULL,
  sport TEXT NOT NULL,
  gold INT DEFAULT 0,
  silver INT DEFAULT 0,
  bronze INT DEFAULT 0,
  points INT GENERATED ALWAYS AS (gold * 10 + silver * 6 + bronze * 3) STORED,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. AUDIT LOGS
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  actor_id UUID REFERENCES profiles(id),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. PUBLIC-SAFE ATHLETE VIEW
CREATE VIEW public_athlete_passes AS
SELECT
  id,
  athlete_code,
  session,
  full_name,
  matric_number,
  institution,
  faculty,
  department,
  level,
  gender,
  state_of_origin,
  state_verified,
  state_locked,
  sport,
  secondary_sport,
  event_category,
  competitions,
  headshot_url,
  status,
  disciplinary_status,
  suspension_matches,
  suspension_reason
FROM athletes;

-- 13. REAL-TIME M&E KPI SUMMARY VIEW
CREATE VIEW directorate_kpis AS
SELECT
  session,
  COUNT(*) AS total_registrations,
  COUNT(*) FILTER (WHERE status = 'accredited') AS accredited_athletes,
  COUNT(DISTINCT faculty) AS faculties_represented,
  COUNT(DISTINCT state_of_origin) AS states_represented,
  COUNT(DISTINCT sport) AS active_sports
FROM athletes
GROUP BY session;

-- 14. HELPER FUNCTIONS FOR STRICT SERVER-SIDE RBAC
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'super_admin' AND approval_status = 'approved'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_approved_faculty_official()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
      AND role IN ('faculty_dos', 'faculty_ambassador')
      AND approval_status = 'approved'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- 15. ROW-LEVEL SECURITY (RLS) POLICIES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE athletes ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE squad_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE standings_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users read own profile or super_admin reads all"
ON profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR is_super_admin());

CREATE POLICY "Users insert own profile on signup"
ON profiles FOR INSERT TO authenticated
WITH CHECK (
  id = auth.uid()
  AND role IN ('student', 'faculty_dos', 'faculty_ambassador')
  AND (
    (role = 'student' AND approval_status = 'approved')
    OR (role IN ('faculty_dos', 'faculty_ambassador') AND approval_status = 'pending')
  )
);

CREATE POLICY "Super Admin updates any profile or user updates own contact"
ON profiles FOR UPDATE TO authenticated
USING (is_super_admin() OR id = auth.uid())
WITH CHECK (is_super_admin() OR (id = auth.uid() AND role = (SELECT role FROM profiles WHERE id = auth.uid())));

-- Tournaments Policies
CREATE POLICY "Public can read tournaments" ON tournaments FOR SELECT USING (TRUE);
CREATE POLICY "Super Admin manages tournaments" ON tournaments FOR ALL TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

-- Athletes Policies
CREATE POLICY "Students register own athlete profile"
ON athletes FOR INSERT TO authenticated
WITH CHECK (consent_accepted = TRUE AND (user_id = auth.uid() OR is_super_admin() OR is_approved_faculty_official()));

CREATE POLICY "Super Admin and approved officials view athletes"
ON athletes FOR SELECT TO authenticated
USING (
  is_super_admin()
  OR user_id = auth.uid()
  OR (is_approved_faculty_official() AND faculty = (SELECT COALESCE(assigned_faculty, faculty) FROM profiles WHERE id = auth.uid()))
);

CREATE POLICY "Only Super Admin approves or updates athlete accreditation"
ON athletes FOR UPDATE TO authenticated
USING (is_super_admin() OR (user_id = auth.uid() AND status = 'pending'))
WITH CHECK (is_super_admin() OR (user_id = auth.uid() AND status = 'pending'));

-- Team Registrations Policies
CREATE POLICY "Public reads approved team registrations; officials read own faculty"
ON team_registrations FOR SELECT USING (
  approval_status = 'approved'
  OR is_super_admin()
  OR (is_approved_faculty_official() AND faculty = (SELECT COALESCE(assigned_faculty, faculty) FROM profiles WHERE id = auth.uid()))
);

CREATE POLICY "Approved faculty officials submit own faculty team registrations"
ON team_registrations FOR INSERT TO authenticated
WITH CHECK (
  rulebook_accepted = TRUE
  AND approval_status = 'pending'
  AND (
    is_super_admin()
    OR (is_approved_faculty_official() AND faculty = (SELECT COALESCE(assigned_faculty, faculty) FROM profiles WHERE id = auth.uid()))
  )
);

CREATE POLICY "Only Super Admin approves or rejects team registrations"
ON team_registrations FOR UPDATE TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

-- Squad Members Policies
CREATE POLICY "Read squad members" ON squad_members FOR SELECT USING (TRUE);
CREATE POLICY "Officials add squad members to own faculty teams"
ON squad_members FOR INSERT TO authenticated
WITH CHECK (
  is_super_admin()
  OR (is_approved_faculty_official() AND faculty = (SELECT COALESCE(assigned_faculty, faculty) FROM profiles WHERE id = auth.uid()))
);

-- Transfers Policies
CREATE POLICY "Officials read own faculty transfers and Super Admin reads all"
ON transfers FOR SELECT TO authenticated
USING (is_super_admin() OR (is_approved_faculty_official() AND faculty = (SELECT COALESCE(assigned_faculty, faculty) FROM profiles WHERE id = auth.uid())));

CREATE POLICY "Approved officials request intra-faculty transfers"
ON transfers FOR INSERT TO authenticated
WITH CHECK (is_approved_faculty_official() OR is_super_admin());

CREATE POLICY "Only Super Admin approves transfers"
ON transfers FOR UPDATE TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

-- Complaints Policies
CREATE POLICY "Officials read own complaints and Super Admin reads all"
ON complaints FOR SELECT TO authenticated
USING (is_super_admin() OR filed_by = auth.uid());

CREATE POLICY "Approved officials file complaints"
ON complaints FOR INSERT TO authenticated
WITH CHECK (is_approved_faculty_official() OR is_super_admin());

CREATE POLICY "Only Super Admin resolves complaints"
ON complaints FOR UPDATE TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

-- Matches & Standings Policies
CREATE POLICY "Public reads matches" ON matches FOR SELECT USING (TRUE);
CREATE POLICY "Only Super Admin logs or edits matches" ON matches FOR ALL TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

CREATE POLICY "Public reads standings" ON standings_points FOR SELECT USING (TRUE);
CREATE POLICY "Only Super Admin manages standings" ON standings_points FOR ALL TO authenticated
USING (is_super_admin()) WITH CHECK (is_super_admin());

CREATE POLICY "Super Admin reads and inserts audit logs" ON audit_logs FOR ALL TO authenticated
USING (is_super_admin()) WITH CHECK (auth.uid() IS NOT NULL);

-- Seed initial 2026/2027 Tournaments
INSERT INTO tournaments (slug, name, short_name, scope, sport, format, status_label, registration_open, is_asl, max_squad_size, schedule_window, rulebook_content, tactica_url) VALUES
('abusite-super-league', 'Abusite Super League (ASL)', 'ASL 2026/27', 'asl', 'Football', '12-Team League + 4-Team Playoff', 'Registration Open', TRUE, TRUE, 22, 'Jan 20 – May 15, 2027', '1. 12-team main league (1st-3rd honours, 11th-12th relegated). 2. Linked 4-team Promotion Playoff (first-come-first-served). 3. Maximum 22 registered players per squad. 4. Maximum 3 mid-season intra-faculty transfers. 5. Cup-tied lock: players cannot switch between a faculty main ASL squad and its playoff squad in the same session.', 'https://tacticaengine.com'),
('ramadan-cup', 'Ramadan Cup', 'Ramadan Cup', 'ramadan_cup', 'Football', 'Group Stage + Knockout', 'Registration Open', TRUE, FALSE, 22, 'Feb 28 – Mar 28, 2027', '1. Faculty-based floodlit Ramadan Cup. 2. Only accredited ABU students with verified digital passes may play. 3. Red card carries an automatic 1-match suspension.', 'https://tacticaengine.com'),
('inter-faculty', 'ABUSRC Inter-Faculty Sports Championship', 'Inter-Faculty', 'inter_faculty', 'All Sports', 'Multi-Sport Points Table', 'Ongoing', TRUE, FALSE, 30, 'Jan 15 – Apr 10, 2027', '1. Gold = 10 pts, Silver = 6 pts, Bronze = 3 pts across Football, Basketball, Volleyball, Athletics, Table Tennis, Badminton, Chess, and Judo. 2. Faculty DOS/Ambassador must submit verified rosters prior to event draw.', 'https://tacticaengine.com'),
('interstate', 'ABUSRC Interstate Competition', 'Interstate', 'interstate', 'Football', 'Straight Knockout', 'Quarterfinals Live', FALSE, FALSE, 22, 'Mar 5 – Mar 22, 2027', '1. Straight-knockout format by verified State of Origin. 2. State Lock Anti-Cheat Rule: once verified, State of Origin is permanently locked across ABU sessions.', 'https://tacticaengine.com');
