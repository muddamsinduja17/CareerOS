import type {
  AgentMessage,
  CareerRecommendation,
  CareerWorkspace,
  DiscoveryInput,
  InterviewQuestion,
  LearningResource,
  ProfessionalIdentity,
  ProjectIdea,
  RoadmapMilestone,
  StudentProfile,
} from '../types/career';

async function requestJson<T>(
  url: string,
  options: RequestInit,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }
  return payload;
}

export async function loginStudent(profile: Partial<StudentProfile>): Promise<{
  token: string;
  workspace: CareerWorkspace;
}> {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
}

export async function saveWorkspace(
  token: string,
  workspace: CareerWorkspace
): Promise<{ workspace: CareerWorkspace }> {
  return requestJson(
    '/api/workspace',
    {
      method: 'PUT',
      body: JSON.stringify({ workspace }),
    },
    token
  );
}

export async function runDiscoverAi(
  token: string,
  input: DiscoveryInput
): Promise<{ recommendations: CareerRecommendation[]; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/discover',
    {
      method: 'POST',
      body: JSON.stringify({ input }),
    },
    token
  );
}

export async function runRoadmapAi(
  token: string,
  targetRole: string,
  weeklyHours: number
): Promise<{ roadmap: RoadmapMilestone[]; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/roadmap',
    {
      method: 'POST',
      body: JSON.stringify({ targetRole, weeklyHours }),
    },
    token
  );
}

export async function runLearnAi(
  token: string,
  targetRole: string
): Promise<{ learningResources: LearningResource[]; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/learn',
    {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    },
    token
  );
}

export async function runProjectsAi(
  token: string,
  targetRole: string
): Promise<{ suggestedProjects: ProjectIdea[]; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/projects',
    {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    },
    token
  );
}

export async function runIdentityAi(
  token: string
): Promise<{ identity: ProfessionalIdentity; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/identity',
    {
      method: 'POST',
      body: JSON.stringify({}),
    },
    token
  );
}

export async function runInterviewPrepAi(
  token: string,
  targetRole: string
): Promise<{
  interviewPrep: { targetRole: string; questions: InterviewQuestion[] };
  workspace: CareerWorkspace;
}> {
  return requestJson(
    '/api/ai/interview-prep',
    {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    },
    token
  );
}

export async function runAgentChat(
  token: string,
  message: string
): Promise<{ message: AgentMessage; workspace: CareerWorkspace }> {
  return requestJson(
    '/api/ai/agent',
    {
      method: 'POST',
      body: JSON.stringify({ message }),
    },
    token
  );
}
