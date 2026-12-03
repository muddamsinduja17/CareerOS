export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'internships'
  | 'agent';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  college: string;
  degree: string;
  graduationYear: string;
  targetRole: string;
  careerGoalStatement: string;
}

export interface DiscoveryInput {
  interests: string[];
  currentSkills: string[];
  favoriteSubjects: string[];
  workStyle: string;
  weeklyHours: number;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchReason: string;
  fitSummary: string;
  coreSkillsNeeded: string[];
  skillGaps: string[];
  entryRoles: string[];
  firstAction: string;
}

export interface RoadmapMilestone {
  id: string;
  stage: SkillLevel;
  cadence: 'Weekly' | 'Monthly';
  timeframe: string;
  title: string;
  description: string;
  deliverable: string;
  completed: boolean;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  category: 'Language' | 'Course' | 'Documentation' | 'Practice';
  level: SkillLevel;
  isFree: boolean;
  estimatedHours: number;
  url: string;
  skillsCovered: string[];
  status: 'Not Started' | 'In Progress' | 'Completed';
}

export interface ProjectIdea {
  id: string;
  title: string;
  level: SkillLevel;
  summary: string;
  techStack: string[];
  outcomes: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  level: SkillLevel;
  description: string;
  techStack: string[];
  repoUrl: string;
  liveUrl: string;
  highlights: string;
  createdAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  type: 'Hackathon' | 'Competition' | 'Workshop' | 'Event' | 'Scholarship';
  sourceStatus: 'Verified Official' | 'Sample Demo' | 'Personal Saved';
  deadline: string;
  location: string;
  description: string;
  officialUrl: string;
  saved: boolean;
}

export interface ProfessionalIdentity {
  headline: string;
  summary: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  resumeBullets: string[];
  linkedinSuggestions: string[];
  resumeChecklist: {
    id: string;
    label: string;
    done: boolean;
  }[];
}

export interface InternshipListing {
  id: string;
  role: string;
  organization: string;
  sourceStatus: 'Verified Career Portal' | 'Sample Demo Template' | 'My Application';
  locationType: 'Remote' | 'Hybrid' | 'On-site' | 'Global Portal';
  eligibility: string;
  requiredSkills: string[];
  applyUrl: string;
  deadline: string;
  applicationStatus: 'Not Applied' | 'Saved' | 'Applied' | 'Interviewing' | 'Offer';
  notes: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'Technical' | 'System Design' | 'Behavioral' | 'Project Deep-Dive';
  question: string;
  whatInterviewersLookFor: string;
  answerFramework: string;
}

export interface SkillAssessmentItem {
  id: string;
  skill: string;
  category: 'CS Fundamentals' | 'Engineering' | 'Data & AI' | 'Product & Soft Skills';
  score: number; // 0 to 100
  targetScore: number;
}

export interface CareerGoal {
  id: string;
  title: string;
  targetDate: string;
  module: ModuleId;
  progress: number; // 0 to 100
  completed: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  linkedModules?: ModuleId[];
  suggestedActions?: string[];
  timestamp: string;
}

export interface CareerWorkspace {
  profile: StudentProfile;
  discoveryInput: DiscoveryInput;
  recommendations: CareerRecommendation[];
  roadmap: RoadmapMilestone[];
  learningResources: LearningResource[];
  suggestedProjects: ProjectIdea[];
  portfolioProjects: PortfolioProject[];
  opportunities: OpportunityItem[];
  identity: ProfessionalIdentity;
  internships: InternshipListing[];
  interviewPrep: {
    targetRole: string;
    questions: InterviewQuestion[];
  };
  skillAssessments: SkillAssessmentItem[];
  goals: CareerGoal[];
  agentMessages: AgentMessage[];
  updatedAt: string;
}
