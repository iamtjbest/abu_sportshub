export const SESSIONS = ['2026/2027', '2025/2026'];

export const FACULTIES = [
  'Engineering',
  'Physical Sciences',
  'Life Sciences',
  'Administration',
  'Law',
  'Medicine',
  'Education',
  'Environmental Design',
  'Agriculture',
  'Arts',
  'Social Sciences',
  'Pharmaceutical Sciences',
  'Veterinary Medicine',
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export const LEVELS = ['100L', '200L', '300L', '400L', '500L', '600L', 'PG'];

export const SPORTS = [
  'Football',
  'Basketball',
  'Volleyball',
  'Tennis',
  'Badminton',
  'Table Tennis',
  'Athletics (Track)',
  'Chess',
  'Judo',
];

export const SPORT_SCORING_FORMATS = {
  Football: 'goals',
  Basketball: 'points',
  Chess: 'points',
  Volleyball: 'sets',
  Tennis: 'sets',
  Badminton: 'sets',
  'Table Tennis': 'sets',
  'Athletics (Track)': 'heats',
  Judo: 'heats',
};

export const SPORT_EVENT_PRESETS = {
  Football: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward / Striker'],
  Basketball: ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'],
  Volleyball: ['Setter', 'Outside Hitter', 'Middle Blocker', 'Libero'],
  Tennis: ['Men Singles', 'Women Singles', 'Doubles'],
  'Athletics (Track)': ['100m', '200m', '400m', '800m', '4x100m Relay', '4x400m Relay', 'Long Jump'],
  'Table Tennis': ['Men Singles', 'Women Singles', 'Doubles', 'Mixed Doubles'],
  Badminton: ['Men Singles', 'Women Singles', 'Doubles', 'Mixed Doubles'],
  Chess: ['Classical', 'Rapid', 'Blitz'],
  Judo: ['-60kg', '-66kg', '-73kg', '-81kg', 'Open Weight'],
};

export const COMPETITIONS = [
  {
    slug: 'abusite-super-league',
    name: 'Abusite Super League (ASL)',
    shortName: 'ASL 2026/27',
    scope: 'asl',
    scopeLabel: 'By Faculty',
    format: '12-Team League + 4-Team Playoff',
    status: 'Registration Open',
    registration_open: true,
    is_asl: true,
    max_squad_size: 22,
    window: 'Jan 20 – May 15, 2027',
    sport: 'Football',
    tacticaUrl: 'https://tacticaengine.com',
    rulebook_content:
      '1. 12-team main league (1st–3rd honours, 11th–12th relegation markers) + linked 4-team Promotion Playoff (first-come-first-served).\n2. Maximum 22 registered players per squad.\n3. Maximum 3 mid-season intra-faculty transfers.\n4. Cup-tied lock: a player cannot switch between a faculty main ASL squad and its playoff squad in the same session.',
    description:
      'Premier 12-team ABU faculty football league with linked 4-team Promotion Playoff, 22-player squad cap, and cup-tied lock.',
  },
  {
    slug: 'ramadan-cup',
    name: 'Ramadan Cup',
    shortName: 'Ramadan Cup',
    scope: 'ramadan_cup',
    scopeLabel: 'By Faculty',
    format: 'Group Stage + Knockout',
    status: 'Registration Open',
    registration_open: true,
    is_asl: false,
    max_squad_size: 22,
    window: 'Feb 28 – Mar 28, 2027',
    sport: 'Football',
    tacticaUrl: 'https://tacticaengine.com',
    rulebook_content:
      '1. Annual floodlit Ramadan Cup across ABU faculties.\n2. Only accredited ABU students with verified digital passes may compete.\n3. Red cards carry an automatic 1-match suspension.',
    description: 'Annual campus-wide floodlit Ramadan Cup football championship across ABU faculties.',
  },
  {
    slug: 'inter-faculty',
    name: 'ABUSRC Inter-Faculty Sports Championship',
    shortName: 'Inter-Faculty',
    scope: 'inter_faculty',
    scopeLabel: 'By Faculty',
    format: 'Multi-Sport Points Table',
    status: 'Ongoing',
    registration_open: true,
    is_asl: false,
    max_squad_size: 30,
    window: 'Jan 15 – Apr 10, 2027',
    sport: 'All Sports',
    tacticaUrl: 'https://tacticaengine.com',
    rulebook_content:
      '1. Overall Faculty Points: Gold = 10 pts, Silver = 6 pts, Bronze = 3 pts.\n2. Covers Football, Basketball, Volleyball, Tennis, Badminton, Table Tennis, Athletics, Chess, and Judo.\n3. Faculty DOS/Ambassador must submit verified rosters before the technical draw.',
    description: 'Flagship multi-sport championship awarding Gold (10 pts), Silver (6 pts), and Bronze (3 pts).',
  },
  {
    slug: 'interstate',
    name: 'ABUSRC Interstate Competition',
    shortName: 'Interstate',
    scope: 'interstate',
    scopeLabel: 'By State of Origin',
    format: 'Straight Knockout',
    status: 'Quarterfinals Live',
    registration_open: false,
    is_asl: false,
    max_squad_size: 22,
    window: 'Mar 5 – Mar 22, 2027',
    sport: 'Football',
    tacticaUrl: 'https://tacticaengine.com',
    rulebook_content:
      '1. Straight-knockout tournament where verified ABU students represent their State of Origin.\n2. State Lock Anti-Cheat Rule: once verified, State of Origin is locked across ABU sessions.',
    description: 'Straight-knockout tournament where verified ABU students represent their State of Origin.',
  },
];

export const REJECTION_REASONS = [
  'Not a Faculty Student',
  'Unreadable ID',
  'Wrong Department',
  'Blurry Headshot',
  'Invalid State Proof',
  'Duplicate Entry',
];

export const COMPLAINT_CATEGORIES = [
  'Eligibility Dispute',
  'Cup-Tied Violation',
  'Match Officiating',
  'Disciplinary Appeal',
  'Roster / Transfer Issue',
];
