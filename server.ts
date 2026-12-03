import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  generateDiscoverRecommendations,
  generateInterviewQuestions,
  generateLearningRecommendations,
  generatePersonalizedRoadmap,
  generateProfessionalIdentity,
  generateProjectSuggestions,
  runCareerAgentChat,
} from './server/gemini.ts';
import {
  getOrCreateWorkspace,
  getWorkspaceByEmail,
  saveWorkspaceByEmail,
} from './server/store.ts';
import type { AgentMessage, CareerWorkspace, DiscoveryInput, StudentProfile } from './src/types/career.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  email: string;
  name: string;
  exp: number;
}

function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload.email || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  studentSession?: SessionPayload;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to CareerOS.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.studentSession = verified;
  next();
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function getAiErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: msg };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key appears invalid or lacks permission. Check Settings > Secrets.',
    };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'CareerOS' });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body as Partial<StudentProfile> | undefined;
    const name = sanitizeString(body?.name, 80);
    const email = sanitizeString(body?.email, 120).toLowerCase();

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid full name and email address.' });
      return;
    }

    const avatarUrl =
      sanitizeString(body?.avatarUrl, 300) ||
      '/src/assets/images/student_default_avatar_1796275838967.jpg';

    const profile: StudentProfile = {
      id: crypto.createHash('sha256').update(email).digest('hex').slice(0, 16),
      name,
      email,
      avatarUrl,
      college: sanitizeString(body?.college, 120) || 'Engineering Institute',
      degree: sanitizeString(body?.degree, 120) || 'B.Tech Computer Science & Engineering',
      graduationYear: sanitizeString(body?.graduationYear, 12) || '2027',
      targetRole: sanitizeString(body?.targetRole, 100) || 'Full-Stack Software Engineer',
      careerGoalStatement:
        sanitizeString(body?.careerGoalStatement, 300) ||
        'Secure a high-impact software engineering internship by building production projects and mastering core CS fundamentals.',
    };

    const workspace = getOrCreateWorkspace(profile);
    const token = signSessionToken({
      email: workspace.profile.email,
      name: workspace.profile.name,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ token, workspace });
  });

  app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    const email = req.studentSession!.email;
    const workspace = getWorkspaceByEmail(email);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }
    res.json({ workspace });
  });

  app.put('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    const email = req.studentSession!.email;
    const existing = getWorkspaceByEmail(email);
    if (!existing) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const body = req.body as { workspace?: CareerWorkspace } | undefined;
    if (!body?.workspace || typeof body.workspace !== 'object') {
      res.status(400).json({ error: 'Invalid workspace payload.' });
      return;
    }

    // Preserve immutable identity email/id on the server
    const nextWorkspace: CareerWorkspace = {
      ...body.workspace,
      profile: {
        ...body.workspace.profile,
        id: existing.profile.id,
        email: existing.profile.email,
      },
    };

    const saved = saveWorkspaceByEmail(email, nextWorkspace);
    res.json({ workspace: saved });
  });

  app.post('/api/ai/discover', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { input?: DiscoveryInput } | undefined;
      if (!body?.input) {
        res.status(400).json({ error: 'Discovery preferences are required.' });
        return;
      }

      const recommendations = await generateDiscoverRecommendations(
        body.input,
        workspace.profile.degree
      );
      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        discoveryInput: body.input,
        recommendations,
      });

      res.json({ recommendations, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/roadmap', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { targetRole?: string; weeklyHours?: number } | undefined;
      const targetRole = sanitizeString(body?.targetRole, 100) || workspace.profile.targetRole;
      const weeklyHours =
        typeof body?.weeklyHours === 'number' && body.weeklyHours > 0
          ? Math.min(body.weeklyHours, 60)
          : workspace.discoveryInput.weeklyHours;

      const roadmap = await generatePersonalizedRoadmap(
        targetRole,
        workspace.discoveryInput.currentSkills,
        weeklyHours
      );

      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        profile: { ...workspace.profile, targetRole },
        roadmap,
      });

      res.json({ roadmap, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/learn', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { targetRole?: string } | undefined;
      const targetRole = sanitizeString(body?.targetRole, 100) || workspace.profile.targetRole;
      const skillGaps = workspace.skillAssessments
        .filter((s) => s.score < s.targetScore)
        .map((s) => s.skill);

      const generated = await generateLearningRecommendations(targetRole, skillGaps);
      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        learningResources: generated,
      });

      res.json({ learningResources: generated, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/projects', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { targetRole?: string } | undefined;
      const targetRole = sanitizeString(body?.targetRole, 100) || workspace.profile.targetRole;
      const suggestedProjects = await generateProjectSuggestions(
        targetRole,
        workspace.discoveryInput.currentSkills
      );

      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        suggestedProjects,
      });

      res.json({ suggestedProjects, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/identity', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const aiIdentity = await generateProfessionalIdentity(workspace);
      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        identity: {
          ...workspace.identity,
          headline: aiIdentity.headline,
          summary: aiIdentity.summary,
          resumeBullets: aiIdentity.resumeBullets,
          linkedinSuggestions: aiIdentity.linkedinSuggestions,
        },
      });

      res.json({ identity: saved.identity, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/interview-prep', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { targetRole?: string } | undefined;
      const targetRole = sanitizeString(body?.targetRole, 100) || workspace.profile.targetRole;
      const questions = await generateInterviewQuestions(
        targetRole,
        workspace.discoveryInput.currentSkills
      );

      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        interviewPrep: { targetRole, questions },
      });

      res.json({ interviewPrep: saved.interviewPrep, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/agent', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const email = req.studentSession!.email;
      const workspace = getWorkspaceByEmail(email);
      if (!workspace) {
        res.status(404).json({ error: 'Workspace not found.' });
        return;
      }

      const body = req.body as { message?: string } | undefined;
      const message = sanitizeString(body?.message, 1500);
      if (!message) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const userMsg: AgentMessage = {
        id: `msg-${Date.now()}-u`,
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
      };

      const aiResult = await runCareerAgentChat(workspace, message);

      const assistantMsg: AgentMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        content: aiResult.reply,
        linkedModules: aiResult.linkedModules,
        suggestedActions: aiResult.suggestedActions,
        timestamp: new Date().toISOString(),
      };

      const nextMessages = [...workspace.agentMessages, userMsg, assistantMsg].slice(-40);
      const saved = saveWorkspaceByEmail(email, {
        ...workspace,
        agentMessages: nextMessages,
      });

      res.json({ message: assistantMsg, workspace: saved });
    } catch (err) {
      const { status, message } = getAiErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
