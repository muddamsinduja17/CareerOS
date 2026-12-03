import fs from 'node:fs';
import path from 'node:path';
import type { CareerWorkspace, StudentProfile } from '../src/types/career.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'careeros_store.json');

interface StoreSchema {
  workspaces: Record<string, CareerWorkspace>;
}

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreSchema = { workspaces: {} };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readStore(): StoreSchema {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreSchema;
    if (!parsed || typeof parsed.workspaces !== 'object') {
      return { workspaces: {} };
    }
    return parsed;
  } catch {
    return { workspaces: {} };
  }
}

function writeStore(store: StoreSchema): void {
  ensureStoreFile();
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function normalizeEmailKey(email: string): string {
  return email.trim().toLowerCase();
}

export function createInitialWorkspace(profile: StudentProfile): CareerWorkspace {
  const now = new Date();
  const addDaysIso = (days: number): string => {
    const d = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  };

  return {
    profile,
    discoveryInput: {
      interests: ['Full-Stack Engineering', 'Applied AI Systems', 'Developer Tools'],
      currentSkills: ['TypeScript', 'Python', 'Data Structures', 'Git'],
      favoriteSubjects: ['Algorithms', 'Operating Systems', 'Database Systems'],
      workStyle: 'Hands-on building & iterative problem solving',
      weeklyHours: 12,
    },
    recommendations: [],
    roadmap: [
      {
        id: 'rm-1',
        stage: 'Beginner',
        cadence: 'Weekly',
        timeframe: 'Week 1–2',
        title: 'Solidify Core Programming & Git Workflow',
        description:
          'Practice clean modular code, branching, pull requests, and core data structures.',
        deliverable: '30 solved array/tree problems & 1 clean GitHub repository',
        completed: true,
      },
      {
        id: 'rm-2',
        stage: 'Beginner',
        cadence: 'Monthly',
        timeframe: 'Month 1',
        title: 'Ship First Full-Stack CRUD Application',
        description:
          'Connect a TypeScript React interface to a REST API with validation and persistent storage.',
        deliverable: 'Deployed web app with README and architecture diagram',
        completed: false,
      },
      {
        id: 'rm-3',
        stage: 'Intermediate',
        cadence: 'Weekly',
        timeframe: 'Week 5–8',
        title: 'API Design, Auth & Database Modeling',
        description:
          'Learn relational/document modeling, authentication flows, and automated testing.',
        deliverable: 'Backend API suite with integration tests and documented schema',
        completed: false,
      },
      {
        id: 'rm-4',
        stage: 'Intermediate',
        cadence: 'Monthly',
        timeframe: 'Month 3',
        title: 'Build an AI-Integrated Flagship Engineering Project',
        description:
          'Combine structured LLM outputs with deterministic business logic and real user state.',
        deliverable: 'Live flagship project with metrics and technical case study',
        completed: false,
      },
      {
        id: 'rm-5',
        stage: 'Advanced',
        cadence: 'Monthly',
        timeframe: 'Month 4–5',
        title: 'System Design, Performance & Mock Interviews',
        description:
          'Practice scalable architecture trade-offs, caching, observability, and timed coding rounds.',
        deliverable: '5 completed mock interviews & 10 system design write-ups',
        completed: false,
      },
    ],
    learningResources: [
      {
        id: 'lr-1',
        title: 'CS50x: Introduction to Computer Science',
        provider: 'Harvard / edX',
        category: 'Course',
        level: 'Beginner',
        isFree: true,
        estimatedHours: 40,
        url: 'https://cs50.harvard.edu/x/',
        skillsCovered: ['C', 'Python', 'SQL', 'Algorithms'],
        status: 'Completed',
      },
      {
        id: 'lr-2',
        title: 'TypeScript Handbook & Type Gymnastics',
        provider: 'TypeScript Official Docs',
        category: 'Documentation',
        level: 'Beginner',
        isFree: true,
        estimatedHours: 12,
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        skillsCovered: ['TypeScript', 'Generics', 'Type Safety'],
        status: 'In Progress',
      },
      {
        id: 'lr-3',
        title: 'Full Stack Open: Modern Web Development',
        provider: 'University of Helsinki',
        category: 'Course',
        level: 'Intermediate',
        isFree: true,
        estimatedHours: 60,
        url: 'https://fullstackopen.com/en/',
        skillsCovered: ['React', 'Node.js', 'REST', 'Testing'],
        status: 'Not Started',
      },
      {
        id: 'lr-4',
        title: 'NeetCode 150 & Pattern-Based DSA',
        provider: 'NeetCode',
        category: 'Practice',
        level: 'Intermediate',
        isFree: true,
        estimatedHours: 45,
        url: 'https://neetcode.io/roadmap',
        skillsCovered: ['Graphs', 'Dynamic Programming', 'Trees'],
        status: 'In Progress',
      },
      {
        id: 'lr-5',
        title: 'System Design Primer',
        provider: 'Open Source / GitHub',
        category: 'Documentation',
        level: 'Advanced',
        isFree: true,
        estimatedHours: 30,
        url: 'https://github.com/donnemartin/system-design-primer',
        skillsCovered: ['Caching', 'Load Balancing', 'Sharding'],
        status: 'Not Started',
      },
    ],
    suggestedProjects: [
      {
        id: 'sp-1',
        title: 'Campus Course & Prerequisite Visualizer',
        level: 'Beginner',
        summary:
          'Interactive DAG visualizer helping engineering students map course dependencies and semester workload.',
        techStack: ['React', 'TypeScript', 'Tailwind CSS'],
        outcomes: ['Graph traversal practice', 'Clean interactive UI'],
      },
      {
        id: 'sp-2',
        title: 'GitHub PR Readiness & Complexity Analyzer',
        level: 'Intermediate',
        summary:
          'REST service and dashboard that parses repository diffs, estimates review load, and flags missing test coverage.',
        techStack: ['Node.js', 'Express', 'TypeScript', 'PostgreSQL'],
        outcomes: ['Backend API design', 'Webhook & parser engineering'],
      },
      {
        id: 'sp-3',
        title: 'Distributed Task Queue with Telemetry Dashboard',
        level: 'Advanced',
        summary:
          'Fault-tolerant worker queue supporting retries, dead-letter queues, and real-time throughput metrics.',
        techStack: ['Go or TypeScript', 'Redis', 'Docker', 'WebSockets'],
        outcomes: ['Concurrency & reliability', 'Production observability'],
      },
    ],
    portfolioProjects: [
      {
        id: 'pp-1',
        title: 'AlgoTrace — Visual Recursion & Graph Explorer',
        level: 'Intermediate',
        description:
          'Step-by-step execution tracer for Dijkstra, BFS, DFS, and dynamic programming tables built for fellow CS sophomores.',
        techStack: ['TypeScript', 'React', 'SVG Canvas'],
        repoUrl: 'https://github.com/topics/algorithm-visualizer',
        liveUrl: '',
        highlights: 'Used by 80+ peers during semester exam prep; reduced debugging confusion on graph traversal.',
        createdAt: now.toISOString().slice(0, 10),
      },
    ],
    opportunities: [
      {
        id: 'opp-1',
        title: 'Google Summer of Code (GSoC)',
        organizer: 'Google Open Source',
        type: 'Competition',
        sourceStatus: 'Verified Official',
        deadline: addDaysIso(42),
        location: 'Global · Remote',
        description:
          'Global open-source mentorship program pairing college students with established open-source organizations.',
        officialUrl: 'https://summerofcode.withgoogle.com/',
        saved: true,
      },
      {
        id: 'opp-2',
        title: 'Major League Hacking (MLH) Season Hackathons',
        organizer: 'Major League Hacking',
        type: 'Hackathon',
        sourceStatus: 'Verified Official',
        deadline: addDaysIso(12),
        location: 'Global · Hybrid & Online',
        description:
          'Official collegiate hackathon league listing verified weekend student hackathons and builder events.',
        officialUrl: 'https://mlh.io/seasons/2026/events',
        saved: true,
      },
      {
        id: 'opp-3',
        title: 'ICPC International Collegiate Programming Contest',
        organizer: 'ICPC Foundation',
        type: 'Competition',
        sourceStatus: 'Verified Official',
        deadline: addDaysIso(28),
        location: 'Regional University Sites',
        description:
          'Premier collegiate algorithmic programming contest for teams of three university students.',
        officialUrl: 'https://icpc.global/',
        saved: false,
      },
      {
        id: 'opp-4',
        title: 'GitHub Campus & Student Developer Pack Workshops',
        organizer: 'GitHub Education',
        type: 'Workshop',
        sourceStatus: 'Verified Official',
        deadline: addDaysIso(19),
        location: 'Global · Online',
        description:
          'Verified student developer tooling benefits, cloud credits, and hands-on engineering workshops.',
        officialUrl: 'https://education.github.com/pack',
        saved: false,
      },
      {
        id: 'opp-5',
        title: 'Generation Google Scholarship',
        organizer: 'Google',
        type: 'Scholarship',
        sourceStatus: 'Verified Official',
        deadline: addDaysIso(35),
        location: 'Regional Cohorts',
        description:
          'Merit and leadership scholarship supporting computer science and engineering undergraduates.',
        officialUrl: 'https://buildyourfuture.withgoogle.com/scholarships',
        saved: false,
      },
      {
        id: 'opp-6',
        title: 'Sample Demo: FinTech Campus Buildathon 2026',
        organizer: 'CareerOS Demo Directory',
        type: 'Hackathon',
        sourceStatus: 'Sample Demo',
        deadline: addDaysIso(6),
        location: 'Sample Demo · Virtual',
        description:
          'Illustrative sample hackathon entry showing how deadline alerts and saved event tracking work inside CareerOS.',
        officialUrl: 'https://mlh.io/',
        saved: false,
      },
    ],
    identity: {
      headline: `${profile.degree || 'Engineering'} Student · ${profile.targetRole || 'Full-Stack & AI Engineer'}`,
      summary:
        'Undergraduate engineering student focused on building reliable full-stack systems and applied AI tools. Experienced with TypeScript, Python, and structured problem solving, seeking hands-on software engineering internships.',
      linkedinUrl: '',
      githubUrl: '',
      portfolioUrl: '',
      resumeBullets: [
        'Built AlgoTrace, an interactive graph and recursion visualizer in TypeScript and React adopted by 80+ peers for exam preparation.',
        'Completed 40+ hours of foundational CS and algorithmic problem-solving coursework across Python, SQL, and TypeScript.',
      ],
      linkedinSuggestions: [
        'Update your LinkedIn headline to combine your degree, target role, and top 2 technical strengths rather than just "Student at University".',
        'Pin your top 2 GitHub repositories or live demos in the LinkedIn Featured section with concise 2-line outcome descriptions.',
        'Quantify impact in every experience bullet (e.g., latency reduced, users served, test coverage achieved).',
      ],
      resumeChecklist: [
        { id: 'rc-1', label: 'Single-page clean layout with ATS-readable headings', done: true },
        { id: 'rc-2', label: 'Quantified impact metrics in project bullet points', done: true },
        { id: 'rc-3', label: 'Clickable GitHub, LinkedIn, and live demo links', done: false },
        { id: 'rc-4', label: 'Tailored skills section matching target internship JD', done: false },
      ],
    },
    internships: [
      {
        id: 'int-1',
        role: 'Software Engineering Internships (Official Student Portal)',
        organization: 'Google Careers — Students',
        sourceStatus: 'Verified Career Portal',
        locationType: 'Global Portal',
        eligibility: 'Enrolled Bachelor’s/Master’s CS or related engineering student',
        requiredSkills: ['Data Structures', 'Algorithms', 'Python or C++ or Java', 'System Basics'],
        applyUrl: 'https://www.google.com/about/careers/applications/students/',
        deadline: 'Check official portal',
        applicationStatus: 'Saved',
        notes: 'Official student careers portal — check active regional openings directly on site.',
      },
      {
        id: 'int-2',
        role: 'University & Internship Openings (Official Portal)',
        organization: 'Microsoft University Recruiting',
        sourceStatus: 'Verified Career Portal',
        locationType: 'Global Portal',
        eligibility: 'Pursuing BS/MS in CS, EE, or related technical discipline',
        requiredSkills: ['OOP', 'TypeScript or C# or Python', 'Debugging', 'Collaboration'],
        applyUrl: 'https://careers.microsoft.com/v2/global/en/students',
        deadline: 'Check official portal',
        applicationStatus: 'Not Applied',
        notes: 'Official university recruiting portal with seasonal internship cycles.',
      },
      {
        id: 'int-3',
        role: 'Early-Stage Startup Engineering Roles',
        organization: 'Wellfound (formerly AngelList Talent)',
        sourceStatus: 'Verified Career Portal',
        locationType: 'Global Portal',
        eligibility: 'Students & graduates with strong project portfolios',
        requiredSkills: ['React', 'TypeScript', 'Node.js', 'Product Ownership'],
        applyUrl: 'https://wellfound.com/jobs',
        deadline: 'Rolling',
        applicationStatus: 'Not Applied',
        notes: 'Filter by Internship and Remote/Hybrid on the official portal.',
      },
      {
        id: 'int-4',
        role: 'Sample Demo Template: Full-Stack Engineering Intern',
        organization: 'Sample Tech Company (Demo Benchmark)',
        sourceStatus: 'Sample Demo Template',
        locationType: 'Hybrid',
        eligibility: 'Pre-final or final year engineering student · Demo template only (not a live vacancy)',
        requiredSkills: ['TypeScript', 'React', 'Node.js', 'SQL', 'Git'],
        applyUrl: 'https://wellfound.com/jobs',
        deadline: addDaysIso(14),
        applicationStatus: 'Not Applied',
        notes: 'Sample benchmark template to compare your skill readiness and practice interview questions.',
      },
    ],
    interviewPrep: {
      targetRole: profile.targetRole || 'Full-Stack Software Engineer Intern',
      questions: [
        {
          id: 'iq-1',
          category: 'Technical',
          question: 'How would you design rate limiting for a public REST API used by student clients?',
          whatInterviewersLookFor: 'Understanding of token bucket / sliding window algorithms, Redis atomicity, and HTTP 429 headers.',
          answerFramework: 'Clarify scale -> compare Fixed Window vs Sliding Window Log vs Token Bucket -> discuss distributed state & Retry-After.',
        },
        {
          id: 'iq-2',
          category: 'Project Deep-Dive',
          question: 'Walk through the hardest technical bug or architectural bottleneck in your portfolio project.',
          whatInterviewersLookFor: 'Ownership, systematic debugging, trade-off reasoning, and measurable resolution.',
          answerFramework: 'Context (15s) -> Symptom & hypothesis -> Diagnostic steps -> Fix & measurable verification.',
        },
        {
          id: 'iq-3',
          category: 'Behavioral',
          question: 'Tell me about a time you had to learn an unfamiliar technology quickly to ship a deliverable.',
          whatInterviewersLookFor: 'Learning velocity, structured documentation reading, and delivering under constraints.',
          answerFramework: 'STAR method: Situation -> Task -> Rapid prototyping & feedback loop -> Shipped outcome.',
        },
      ],
    },
    skillAssessments: [
      { id: 'sa-1', skill: 'Data Structures & Algorithms', category: 'CS Fundamentals', score: 62, targetScore: 85 },
      { id: 'sa-2', skill: 'TypeScript & Frontend Architecture', category: 'Engineering', score: 74, targetScore: 90 },
      { id: 'sa-3', skill: 'Backend APIs & Databases', category: 'Engineering', score: 58, targetScore: 85 },
      { id: 'sa-4', skill: 'Applied AI & Prompt Engineering', category: 'Data & AI', score: 66, targetScore: 80 },
      { id: 'sa-5', skill: 'System Design & Testing', category: 'CS Fundamentals', score: 45, targetScore: 75 },
      { id: 'sa-6', skill: 'Technical Communication & Resume', category: 'Product & Soft Skills', score: 70, targetScore: 85 },
    ],
    goals: [
      {
        id: 'goal-1',
        title: 'Complete Intermediate Backend & API Milestones',
        targetDate: addDaysIso(21),
        module: 'roadmap',
        progress: 40,
        completed: false,
      },
      {
        id: 'goal-2',
        title: 'Publish 2 Deployed Portfolio Projects with Case Studies',
        targetDate: addDaysIso(30),
        module: 'build',
        progress: 50,
        completed: false,
      },
      {
        id: 'goal-3',
        title: 'Finish Resume Checklist & Submit 5 Verified Internship Applications',
        targetDate: addDaysIso(15),
        module: 'internships',
        progress: 25,
        completed: false,
      },
    ],
    agentMessages: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: `Welcome to CareerOS, ${profile.name}. Your workspace is linked across Discovery, Roadmap, Learning, Portfolio, Opportunities, Professional Identity, and Internships. Tell me what you feel most stuck on right now—choosing a track, building standout projects, or preparing for internships—and I will map concrete next steps to your active goals.`,
        linkedModules: ['discover', 'roadmap', 'build'],
        suggestedActions: [
          'Review my Career Readiness Score bottlenecks',
          'Suggest a 4-week sprint to prepare for SWE internships',
          'Critique my skills against my target role',
        ],
        timestamp: now.toISOString(),
      },
    ],
    updatedAt: now.toISOString(),
  };
}

export function getOrCreateWorkspace(profile: StudentProfile): CareerWorkspace {
  const store = readStore();
  const key = normalizeEmailKey(profile.email);
  const existing = store.workspaces[key];
  if (existing) {
    // Sync latest basic profile identity fields on login without erasing user progress
    const updated: CareerWorkspace = {
      ...existing,
      profile: {
        ...existing.profile,
        name: profile.name || existing.profile.name,
        avatarUrl: profile.avatarUrl || existing.profile.avatarUrl,
        college: profile.college || existing.profile.college,
        degree: profile.degree || existing.profile.degree,
        graduationYear: profile.graduationYear || existing.profile.graduationYear,
      },
      updatedAt: new Date().toISOString(),
    };
    store.workspaces[key] = updated;
    writeStore(store);
    return updated;
  }

  const created = createInitialWorkspace(profile);
  store.workspaces[key] = created;
  writeStore(store);
  return created;
}

export function getWorkspaceByEmail(email: string): CareerWorkspace | null {
  const store = readStore();
  return store.workspaces[normalizeEmailKey(email)] ?? null;
}

export function saveWorkspaceByEmail(email: string, workspace: CareerWorkspace): CareerWorkspace {
  const store = readStore();
  const key = normalizeEmailKey(email);
  const next: CareerWorkspace = {
    ...workspace,
    updatedAt: new Date().toISOString(),
  };
  store.workspaces[key] = next;
  writeStore(store);
  return next;
}
