export type MascotForm =
  | 'squircle'
  | 'shield'
  | 'brackets'
  | 'bars'
  | 'cloud'
  | 'cog'
  | 'neural'
  | 'prism'
  | 'cap'
  | 'radar'
  | 'terminal'
  | 'check'
  | 'clock'
  | 'question'
  | 'badge';

export type PaletteKey =
  | 'cobalt'
  | 'indigo'
  | 'teal'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'sky'
  | 'coral';

export interface PaletteSpec {
  accent: string;
  bg: string;
  ink: string;
  word: string;
  soft: string;
  highlight: string;
  shadow: string;
}

export const PALETTES: Record<PaletteKey, PaletteSpec> = {
  cobalt: {
    accent: '#0d265c',
    bg: '#6da8ff',
    ink: '#091b42',
    word: '#f9fbff',
    soft: '#9ec4ff',
    highlight: '#8cbaff',
    shadow: '#173a82',
  },
  indigo: {
    accent: '#1c1763',
    bg: '#848aff',
    ink: '#141047',
    word: '#fbfaff',
    soft: '#b2b5ff',
    highlight: '#9fa4ff',
    shadow: '#2f298a',
  },
  teal: {
    accent: '#06362f',
    bg: '#40ccb8',
    ink: '#042923',
    word: '#f7fffd',
    soft: '#7ee6d7',
    highlight: '#5dd9c7',
    shadow: '#0c594d',
  },
  emerald: {
    accent: '#083b24',
    bg: '#42cc92',
    ink: '#052b1a',
    word: '#f9fffc',
    soft: '#7fe3b9',
    highlight: '#63d9a8',
    shadow: '#0a4d32',
  },
  violet: {
    accent: '#2f1069',
    bg: '#af84ff',
    ink: '#220a4d',
    word: '#fcfaff',
    soft: '#d1b8ff',
    highlight: '#c29eff',
    shadow: '#4a1b9c',
  },
  amber: {
    accent: '#4f2003',
    bg: '#ffa64d',
    ink: '#3d1702',
    word: '#fffcf5',
    soft: '#ffc685',
    highlight: '#ffb86b',
    shadow: '#154730',
  },
  sky: {
    accent: '#082f4a',
    bg: '#5ec4ff',
    ink: '#062236',
    word: '#f7fcff',
    soft: '#9edcff',
    highlight: '#7fd1ff',
    shadow: '#0d4d7a',
  },
  coral: {
    accent: '#540819',
    bg: '#ff7d91',
    ink: '#3d0411',
    word: '#fff8fa',
    soft: '#ffb0bd',
    highlight: '#ff96a6',
    shadow: '#8c142f',
  },
};

export const BASE_BG = '#ffa64d';
export const PALETTE_KEYS = Object.keys(PALETTES) as PaletteKey[];

export interface RoleSpec {
  id: string;
  word: string;
  say?: string;
  form: MascotForm;
  palette: PaletteKey;
  does: string;
  skills: string[];
  glyph?: string;
}

export const ROLES: RoleSpec[] = [
  {
    id: 'soc',
    word: 'SOC Analyst',
    say: 'Junior SOC Analyst',
    form: 'shield',
    palette: 'cobalt',
    does: 'learns Networking, Splunk SIEM, EDR, alert & phishing triage, incident response and Linux.',
    skills: ['Networking', 'Splunk SIEM', 'EDR', 'Phishing Triage', 'Linux'],
  },
  {
    id: 'fullstack',
    word: 'Full-Stack Dev',
    say: 'Full-Stack Developer',
    form: 'brackets',
    palette: 'indigo',
    does: 'trains on your exact React, API, database and Git PR workflows with industry mentors.',
    skills: ['React & TS', 'REST APIs', 'PostgreSQL', 'Auth', 'Tests'],
  },
  {
    id: 'data',
    word: 'Data Analyst',
    form: 'bars',
    palette: 'teal',
    does: 'masters SQL, Python cleaning, KPI modelling and stakeholder reporting on real datasets.',
    skills: ['SQL', 'Python', 'KPI Models', 'BI Dashboards', 'Data QA'],
  },
  {
    id: 'cloud',
    word: 'Cloud Associate',
    form: 'cloud',
    palette: 'sky',
    does: 'practices Linux admin, Docker, CI/CD pipelines and live incident recovery drills.',
    skills: ['Linux', 'Docker', 'AWS Core', 'CI/CD', 'Observability'],
  },
  {
    id: 'qa',
    word: 'QA Engineer',
    form: 'cog',
    palette: 'emerald',
    does: 'writes automated regression suites and API contract checks tailored to your staging app.',
    skills: ['Playwright', 'API Testing', 'Test Plans', 'Bug Triage', 'CI Gates'],
  },
  {
    id: 'ai',
    word: 'Applied AI',
    say: 'Applied AI Engineer',
    form: 'neural',
    palette: 'violet',
    does: 'builds evaluated Python retrieval workflows, structured outputs and latency benchmarks.',
    skills: ['Python', 'FastAPI', 'RAG Evals', 'Guardrails', 'Latency'],
  },
  {
    id: 'design',
    word: 'UI/UX Designer',
    form: 'prism',
    palette: 'coral',
    does: 'ships responsive Figma component systems, user flows and clean engineering handoffs.',
    skills: ['Figma Systems', 'User Flows', 'Accessibility', 'Prototyping', 'Handoff'],
  },
  {
    id: 'threat',
    word: 'Threat Hunter',
    form: 'radar',
    palette: 'cobalt',
    does: 'investigates endpoint telemetry, suspicious logs and simulated escalation runbooks.',
    skills: ['Log Forensics', 'EDR Telemetry', 'Alert Investigation', 'Incident Response'],
  },
  {
    id: 'backend',
    word: 'Backend Dev',
    say: 'Backend Developer',
    form: 'terminal',
    palette: 'indigo',
    does: 'designs resilient services, queues, caching layers and automated integration tests.',
    skills: ['Node / Python', 'SQL Indexing', 'Queues', 'Caching', 'Security'],
  },
  {
    id: 'cyber',
    word: 'Cyber Ops',
    say: 'Cybersecurity Associate',
    form: 'shield',
    palette: 'amber',
    does: 'prepares specifically for your SOC playbooks—never generic textbook cybersecurity.',
    skills: ['SIEM Rules', 'Phishing Analysis', 'Linux CLI', 'Incident Triage'],
  },
  {
    id: 'campus',
    word: 'Campus Cohort',
    form: 'cap',
    palette: 'sky',
    does: 'connects final-year college graduates directly to validated employer interview pipelines.',
    skills: ['Baseline Test', '6–8 Wk Labs', 'Mock Interviews', 'Shortlist'],
  },
  {
    id: 'ready',
    word: 'Ready Hire',
    form: 'check',
    palette: 'emerald',
    does: 'passes practical simulations and arrives pre-evaluated for day-one contribution.',
    skills: ['Evaluated', 'Pre-Trained', 'Job-Matched', 'Interview Ready'],
  },
];

export const DEFAULT_HERO_ROLE: RoleSpec = {
  id: 'default',
  word: 'Meet Vex',
  say: 'Yuvexa',
  form: 'squircle',
  palette: 'amber',
  does: 'trains pre-vetted cohorts around verified corporate hiring requirements',
  skills: ['Employer Demand First', '6–8 Wk Role Cohorts', 'Evaluated Shortlists', 'Direct Interviews'],
};

const KEYWORD_RULES: [RegExp, number][] = [
  [/soc|cyber|security|siem|splunk|phish|edr|incident/i, 0],
  [/stack|react|web|frontend|full|software|sde/i, 1],
  [/data|sql|bi|analytics|analyst|excel|powerbi/i, 2],
  [/cloud|devops|aws|docker|k8s|linux|infra/i, 3],
  [/qa|test|automat|selenium|playwright|sdet/i, 4],
  [/ai|ml|llm|rag|python|machine/i, 5],
  [/design|ux|ui|figma|product/i, 6],
  [/threat|hunter|radar|forensic/i, 7],
  [/back|api|java|node|server|db/i, 8],
  [/college|student|campus|grad|fresher|intern/i, 10],
  [/hire|ready|check|verify/i, 11],
];

const ACRONYMS = new Set(['soc', 'qa', 'ai', 'ml', 'ui', 'ux', 'bi', 'siem', 'edr', 'sde', 'api', 'hr', 'it', 'tpo']);
const STOP_PREFIX = /^(a|an|the|my|our|need|want|hire|train|for|of|build|cohort|team|some|\d+)$/i;

export function interpretDemand(raw: string, avoidPalette?: PaletteKey): RoleSpec | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let hash = 13;
  for (const ch of trimmed.toLowerCase()) hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) % 9973;

  const pickPalette = (pref?: PaletteKey): PaletteKey => {
    if (pref && pref !== avoidPalette) return pref;
    const c = PALETTE_KEYS[hash % PALETTE_KEYS.length];
    return c === avoidPalette ? PALETTE_KEYS[(hash + 1) % PALETTE_KEYS.length] : c;
  };

  const emoji = [...new Intl.Segmenter().segment(trimmed)]
    .map((s) => s.segment)
    .find((s) => /\p{Extended_Pictographic}/u.test(s));
  if (emoji) {
    return {
      id: `emoji-${hash}`,
      word: emoji,
      form: 'badge',
      glyph: emoji,
      palette: pickPalette(),
      does: 'customised around your team brief and evaluated with practical simulations.',
      skills: ['JD Mapping', 'Mentor Labs', 'Practical Eval', 'Shortlist'],
    };
  }

  let tokens = trimmed
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  while (tokens.length > 1 && STOP_PREFIX.test(tokens[0])) tokens.shift();
  if (!tokens.length) return null;

  const label = tokens
    .slice(0, 3)
    .map((w) => (ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
    .slice(0, 22);

  for (const [re, idx] of KEYWORD_RULES) {
    if (re.test(trimmed)) {
      const base = ROLES[idx];
      return {
        ...base,
        id: `custom-${base.id}`,
        word: label,
        say: label,
        palette: pickPalette(base.palette),
      };
    }
  }

  return {
    id: `custom-${hash}`,
    word: label,
    say: label,
    form: 'badge',
    glyph: [...label][0].toUpperCase(),
    palette: pickPalette(),
    does: `trained over 6–8 weeks specifically for your ${label} requirements and practical workflows.`,
    skills: ['Requirement Discovery', 'Skill Mapping', '6–8 Wk Labs', 'Practical Eval', 'Employer Interviews'],
  };
}

export function articleFor(phrase: string): 'a' | 'an' | '' {
  const first = phrase.trim().split(/\s+/)[0] ?? '';
  if (!first) return 'a';
  if (/^[A-Z]{2,}$/.test(first)) return /^[AEFHILMNORSX]/.test(first) ? 'an' : 'a';
  return /^[aeiou]/i.test(first) && !/^(uni|use|eu|one)/i.test(first) ? 'an' : 'a';
}

export const DAY_STORIES = [
  {
    stop: 'story-1',
    tag: 'To Companies',
    ask: 'We need 15 Junior SOC Analysts.',
    heading: 'Pre-trained, evaluated graduates.',
    body: 'Instead of sifting through unvetted resumes, Yuvexa maps your exact toolstack—Networking, Splunk SIEM, EDR, alert & phishing triage, incident response, and Linux—and trains a cohort around them.',
    result: 'Shortlisted, job-ready candidates who match your requirements.',
    role: ROLES[0],
    wallWord: 'COMPANIES',
  },
  {
    stop: 'story-2',
    tag: 'To Colleges',
    ask: 'Our final-year students need real placements.',
    heading: 'Direct industry partnerships.',
    body: 'We partner with Training & Placement Officers (TPOs) and college management to mobilise eligible final-year students only after real corporate hiring demand is validated.',
    result: 'Stronger placement outcomes tied to active openings.',
    role: ROLES[10],
    wallWord: 'COLLEGES',
  },
  {
    stop: 'story-3',
    tag: 'To Students',
    ask: 'Why learn topics companies never test for?',
    heading: 'Training tied to real interviews.',
    body: 'Notice the difference: we aren’t selling generic courses or teaching cybersecurity generally. Every 6–8 week cohort prepares students for a particular job with industry mentors and real simulations.',
    result: 'Practical confidence directly connected to employer interviews.',
    role: ROLES[1],
    wallWord: 'STUDENTS',
  },
] as const;

export const TEAM_STAGES = [
  [
    '01 · Employer Intake & JD Mapping',
    'We capture exact corporate hiring mandates first (e.g. 15 Junior SOC Analysts) and lock day-one skills like Splunk, EDR, and Linux.',
  ],
  [
    '02 · Campus Mobilisation & Screening',
    'Partner college TPOs shortlist eligible final-year cohorts through technical baseline screening before training begins.',
  ],
  [
    '03 · 6–8 Week Mentor-Led Role Sprints',
    'Industry practitioners guide hands-on daily simulations—alert triage, phishing forensics, incident workflows, and code reviews.',
  ],
  [
    '04 · Practical Evaluation & Direct Hiring',
    'Employers interview only top lab-verified finalists who already perform the job with zero generic course fluff.',
  ],
] as const;

export const TEAM_PODS = [
  { id: 't0', num: '01', title: 'Discovery', doing: 'JD & toolstack mapping', role: ROLES[0] },
  { id: 't1', num: '02', title: 'Colleges', doing: 'TPO cohort intake', role: ROLES[10] },
  { id: 't2', num: '03', title: 'Mentors', doing: '6–8 wk live labs', role: ROLES[1] },
  { id: 't3', num: '04', title: 'Hiring Gate', doing: 'evaluated shortlists', role: ROLES[11] },
] as const;

export const PIPELINE_SEVEN = [
  ['01', 'Discovery', 'Capture exact employer role headcount & SLA'],
  ['02', 'Skill Map', 'Map Splunk SIEM, EDR, Linux & phishing workflows'],
  ['03', 'Colleges', 'Partner TPOs select eligible final-year talent'],
  ['04', 'Training', 'Custom 6–8 week practical cohort sprints'],
  ['05', 'Labs', 'Graded real-world simulations & triage drills'],
  ['06', 'Shortlist', 'Rank & verify top job-ready finalists'],
  ['07', 'Hiring', 'Direct company interviews & final offers'],
] as const;

export const VALIDATION_PROMPTS = [
  {
    ask: '15 Junior SOC Analysts completed Splunk & phishing triage sims. View shortlist?',
    yes: ['Approve Shortlist', 'Shortlist confirmed. Scheduling employer interviews now.', 'check'] as const,
    no: ['Hold for Review', 'Held. Extra Linux & incident lab scores attached.', 'clock'] as const,
  },
  {
    ask: '12 Full-Stack candidates passed API & PostgreSQL code reviews. Invite to final round?',
    yes: ['Invite Cohort', 'Sent. Interview slots shared with partner teams.', 'check'] as const,
    no: ['Request Deep-Dive', 'Okay. Full Git PR logs and mentor rubrics attached.', 'clock'] as const,
  },
  {
    ask: 'College TPO cohort is ready for baseline assessment. Launch 6-week pilot?',
    yes: ['Launch Pilot', 'Live! Baseline assessments and mentor calendar set.', 'check'] as const,
    no: ['Refine JD First', 'Paused. Updating the skill checklist before launch.', 'clock'] as const,
  },
];

export const VOWS = [
  ['Demand before training.', 'We never train first and hunt for employers later. Companies validate every cohort upfront.'],
  ['Not generic courses.', 'Every curriculum maps directly to a specific job role, real tools, and day-one expectations.'],
  ['Practical simulations.', 'Candidates are evaluated on real labs, triage drills, and code reviews—not rote multiple-choice tests.'],
  ['Connected end-to-end.', 'Companies, colleges, industry mentors, and final-year talent move inside one transparent pipeline.'],
] as const;

export const FAQS = [
  [
    'Are you selling courses to students?',
    'No. Yuvexa is not a course marketplace. We don’t train students and then search for companies—we partner with hiring companies first, capture exact role requirements, and train shortlisted cohorts specifically for those openings.',
  ],
  [
    'How does the Yuvexa Talent Pipeline Program work?',
    'It works as a customised 7-stage hiring pipeline: Requirement discovery, Skill mapping, College partnership, 6–8 week Training with industry mentors, Practical assessment, Shortlisting, and Employer hiring.',
  ],
  [
    'How is this different from general cybersecurity or coding bootcamps?',
    'General bootcamps teach broad theory. Yuvexa prepares students for a particular open job—for example, training 15 Junior SOC Analysts specifically on Networking, Splunk SIEM, EDR concepts, Alert investigation, Phishing analysis, Incident response, and Linux.',
  ],
  [
    'How do colleges participate?',
    'We work directly with college management and Training & Placement Officers (TPOs) to host introduction sessions and mobilise eligible final-year students once employer demand is confirmed.',
  ],
  [
    'What can I do on this page?',
    'Click or drag our cute role buddies, pull out a study buddy or tap Split Squad, swipe through the role carousel, type any job role at the top, or build a Yuvexa pilot brief at the bottom.',
  ],
] as const;

export const SCENE_PRESETS: Record<string, { palette: PaletteKey; word: string; form: MascotForm }> = {
  be: { palette: DEFAULT_HERO_ROLE.palette, word: 'Meet Vex', form: DEFAULT_HERO_ROLE.form },
  who: { palette: DEFAULT_HERO_ROLE.palette, word: DEFAULT_HERO_ROLE.word, form: DEFAULT_HERO_ROLE.form },
  ...Object.fromEntries(
    DAY_STORIES.map((row) => [row.stop, { palette: row.role.palette, word: row.wallWord, form: row.role.form }]),
  ),
  team: { palette: 'sky', word: 'Pipeline', form: 'squircle' },
  boss: { palette: 'violet', word: 'Verified', form: 'shield' },
  questions: { palette: 'amber', word: 'FAQ', form: 'question' },
  get: { palette: 'emerald', word: 'YUVEXA', form: 'badge' },
};

export const MAX_PIECES = 6;
export const CORE_ID = 'main';
export const slotId = (idx: number) => (idx ? `row${idx}` : CORE_ID);
