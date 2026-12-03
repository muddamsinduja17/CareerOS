import { GoogleGenAI, Type } from '@google/genai';
import type {
  AgentMessage,
  CareerRecommendation,
  CareerWorkspace,
  DiscoveryInput,
  InterviewQuestion,
  LearningResource,
  ProjectIdea,
  RoadmapMilestone,
} from '../src/types/career.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonSafely<T>(rawText: string | undefined, fallbackMsg: string): T {
  if (!rawText) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    throw new Error(`${fallbackMsg} (Invalid JSON payload returned by model)`);
  }
}

export async function generateDiscoverRecommendations(
  input: DiscoveryInput,
  degree: string
): Promise<CareerRecommendation[]> {
  const ai = getAiClient();
  const prompt = `You are CareerOS, an engineering career advisor for college students.
Student Degree/Background: ${degree || 'Engineering Undergraduate'}
Interests: ${input.interests.join(', ') || 'Software & Problem Solving'}
Current Skills: ${input.currentSkills.join(', ') || 'Programming basics'}
Favorite Subjects: ${input.favoriteSubjects.join(', ') || 'Computer Science'}
Preferred Work Style: ${input.workStyle}
Weekly Study Capacity: ${input.weeklyHours} hours/week

Recommend 3 distinct, realistic career paths suited for this engineering student. Explain clearly why each matches their inputs, identify concrete skill gaps, typical entry roles, and one immediate first action.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            matchReason: { type: Type.STRING },
            fitSummary: { type: Type.STRING },
            coreSkillsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
            skillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
            firstAction: { type: Type.STRING },
          },
          required: [
            'id',
            'title',
            'matchReason',
            'fitSummary',
            'coreSkillsNeeded',
            'skillGaps',
            'entryRoles',
            'firstAction',
          ],
        },
      },
    },
  });

  return parseJsonSafely<CareerRecommendation[]>(
    response.text,
    'Could not generate career recommendations.'
  );
}

export async function generatePersonalizedRoadmap(
  targetRole: string,
  currentSkills: string[],
  weeklyHours: number
): Promise<RoadmapMilestone[]> {
  const ai = getAiClient();
  const prompt = `Create a personalized 6-milestone engineering career roadmap for a college student targeting: "${targetRole}".
Current skills: ${currentSkills.join(', ') || 'Foundational programming'}.
Weekly commitment: ${weeklyHours} hours/week.
Include milestones across Beginner, Intermediate, and Advanced stages, mixing Weekly and Monthly cadences, each with a concrete deliverable.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            stage: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
            cadence: { type: Type.STRING, enum: ['Weekly', 'Monthly'] },
            timeframe: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            deliverable: { type: Type.STRING },
          },
          required: ['id', 'stage', 'cadence', 'timeframe', 'title', 'description', 'deliverable'],
        },
      },
    },
  });

  const items = parseJsonSafely<Omit<RoadmapMilestone, 'completed'>[]>(
    response.text,
    'Could not generate personalized roadmap.'
  );

  return items.map((item, idx) => ({
    ...item,
    id: item.id || `rm-ai-${Date.now()}-${idx}`,
    completed: false,
  }));
}

export async function generateLearningRecommendations(
  targetRole: string,
  skillGaps: string[]
): Promise<LearningResource[]> {
  const ai = getAiClient();
  const prompt = `Recommend 6 high-signal, real, well-known learning resources (languages, courses, official documentation, practice platforms) for a college engineering student targeting "${targetRole}".
Focus on bridging these gaps: ${skillGaps.join(', ') || 'Full-stack architecture, DSA, system design'}.
Prioritize genuinely free official resources (e.g. CS50, Full Stack Open, official docs, MIT OCW, freeCodeCamp, roadmap.sh, NeetCode). Only include real, stable public URLs.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            provider: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['Language', 'Course', 'Documentation', 'Practice'],
            },
            level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
            isFree: { type: Type.BOOLEAN },
            estimatedHours: { type: Type.INTEGER },
            url: { type: Type.STRING },
            skillsCovered: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'id',
            'title',
            'provider',
            'category',
            'level',
            'isFree',
            'estimatedHours',
            'url',
            'skillsCovered',
          ],
        },
      },
    },
  });

  const items = parseJsonSafely<Omit<LearningResource, 'status'>[]>(
    response.text,
    'Could not generate learning recommendations.'
  );

  return items.map((item, idx) => ({
    ...item,
    id: item.id || `lr-ai-${Date.now()}-${idx}`,
    status: 'Not Started',
  }));
}

export async function generateProjectSuggestions(
  targetRole: string,
  currentSkills: string[]
): Promise<ProjectIdea[]> {
  const ai = getAiClient();
  const prompt = `Suggest 3 practical engineering portfolio projects (1 Beginner, 1 Intermediate, 1 Advanced) for a college student targeting "${targetRole}" with current skills: ${currentSkills.join(', ')}.
Avoid generic to-do lists; make each project realistic, resume-worthy, and measurable.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
            summary: { type: Type.STRING },
            techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
            outcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['id', 'title', 'level', 'summary', 'techStack', 'outcomes'],
        },
      },
    },
  });

  return parseJsonSafely<ProjectIdea[]>(response.text, 'Could not generate project ideas.');
}

export async function generateProfessionalIdentity(
  workspace: CareerWorkspace
): Promise<{
  headline: string;
  summary: string;
  resumeBullets: string[];
  linkedinSuggestions: string[];
}> {
  const ai = getAiClient();
  const projectSummary = workspace.portfolioProjects
    .map((p) => `${p.title} (${p.techStack.join(', ')}): ${p.description}`)
    .join('\n');

  const prompt = `Improve the professional identity for this college engineering student:
Name: ${workspace.profile.name}
Degree: ${workspace.profile.degree}, Class of ${workspace.profile.graduationYear}
Target Role: ${workspace.profile.targetRole}
Goal Statement: ${workspace.profile.careerGoalStatement}
Top Skills: ${workspace.skillAssessments.map((s) => `${s.skill} (${s.score}%)`).join(', ')}
Portfolio Projects:
${projectSummary || 'No saved projects yet'}

Generate:
1. A crisp LinkedIn headline (max 120 chars)
2. A strong 3-sentence professional summary
3. 3 high-impact, action-verb resume bullets tailored to their target role and projects (do not fabricate fake metrics; use [X%] placeholders only if metric isn't provided)
4. 3 specific LinkedIn profile improvement suggestions.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          summary: { type: Type.STRING },
          resumeBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
          linkedinSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['headline', 'summary', 'resumeBullets', 'linkedinSuggestions'],
      },
    },
  });

  return parseJsonSafely(response.text, 'Could not generate professional identity assets.');
}

export async function generateInterviewQuestions(
  targetRole: string,
  skills: string[]
): Promise<InterviewQuestion[]> {
  const ai = getAiClient();
  const prompt = `Generate 5 realistic internship/entry-level interview preparation questions for a college student targeting "${targetRole}".
Student skills: ${skills.join(', ')}.
Include a mix of Technical, System Design, Behavioral, and Project Deep-Dive questions, plus what interviewers look for and a concise answer framework.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['Technical', 'System Design', 'Behavioral', 'Project Deep-Dive'],
            },
            question: { type: Type.STRING },
            whatInterviewersLookFor: { type: Type.STRING },
            answerFramework: { type: Type.STRING },
          },
          required: ['id', 'category', 'question', 'whatInterviewersLookFor', 'answerFramework'],
        },
      },
    },
  });

  return parseJsonSafely<InterviewQuestion[]>(
    response.text,
    'Could not generate interview preparation questions.'
  );
}

export async function runCareerAgentChat(
  workspace: CareerWorkspace,
  userMessage: string
): Promise<{
  reply: string;
  linkedModules: AgentMessage['linkedModules'];
  suggestedActions: string[];
}> {
  const ai = getAiClient();

  const completedRoadmap = workspace.roadmap.filter((r) => r.completed).length;
  const completedLearning = workspace.learningResources.filter((l) => l.status === 'Completed').length;
  const savedOpps = workspace.opportunities.filter((o) => o.saved).map((o) => `${o.title} (deadline ${o.deadline})`);
  const appliedInternships = workspace.internships.filter(
    (i) => i.applicationStatus !== 'Not Applied'
  );

  const systemContext = `You are CareerOS AI, an intelligent, pragmatic career agent for college engineering students.
You connect all 8 modules of CareerOS: discover, roadmap, learn, build, opportunities, identity, internships, and dashboard.

Student Account Context (remembered across their workspace):
- Name: ${workspace.profile.name}
- Degree & Year: ${workspace.profile.degree} (${workspace.profile.graduationYear})
- Target Career Role: ${workspace.profile.targetRole}
- Career Goal Statement: ${workspace.profile.careerGoalStatement}
- Discovery Interests: ${workspace.discoveryInput.interests.join(', ')}
- Skill Assessments: ${workspace.skillAssessments.map((s) => `${s.skill}: ${s.score}/${s.targetScore}`).join('; ')}
- Roadmap Progress: ${completedRoadmap}/${workspace.roadmap.length} milestones completed
- Learning Progress: ${completedLearning}/${workspace.learningResources.length} resources completed
- Portfolio Projects (${workspace.portfolioProjects.length}): ${workspace.portfolioProjects.map((p) => p.title).join(', ') || 'None yet'}
- Saved Opportunities: ${savedOpps.join(', ') || 'None yet'}
- Resume Headline: ${workspace.identity.headline}
- Tracked Internships: ${appliedInternships.map((i) => `${i.role} @ ${i.organization} [${i.applicationStatus}]`).join(', ') || 'None yet'}
- Active Goals: ${workspace.goals.map((g) => `${g.title} (${g.progress}%)`).join('; ')}

Instructions:
- Be personalized, concise, structured, and actionable.
- Reference the student's actual data above (gaps, completed milestones, projects, or deadlines).
- Explicitly connect your advice to the relevant CareerOS modules (use module IDs from: discover, roadmap, learn, build, opportunities, identity, internships).
- Provide 2-3 short follow-up action prompts the student can take next.`;

  const recentHistory = workspace.agentMessages
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS AI'}: ${m.content}`)
    .join('\n\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `${recentHistory ? `Recent Conversation:\n${recentHistory}\n\n` : ''}Student Question: ${userMessage}`,
    config: {
      systemInstruction: systemContext,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          linkedModules: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
              enum: [
                'dashboard',
                'discover',
                'roadmap',
                'learn',
                'build',
                'opportunities',
                'identity',
                'internships',
              ],
            },
          },
          suggestedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['reply', 'linkedModules', 'suggestedActions'],
      },
    },
  });

  return parseJsonSafely(response.text, 'CareerOS AI could not process your request.');
}
