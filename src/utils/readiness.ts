import type { CareerWorkspace } from '../types/career';

export interface ReadinessComponent {
  label: string;
  weight: number;
  rawPercent: number;
  weightedPoints: number;
  detail: string;
}

export interface ReadinessSummary {
  totalScore: number;
  tierLabel: string;
  components: ReadinessComponent[];
}

export interface DeadlineAlert {
  id: string;
  title: string;
  source: string;
  date: string;
  daysLeft: number;
  module: 'opportunities' | 'internships' | 'dashboard';
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function calculateReadinessScore(workspace: CareerWorkspace): ReadinessSummary {
  // 1. Skills Assessment (30%)
  const skills = workspace.skillAssessments;
  const skillRatio =
    skills.length > 0
      ? skills.reduce((acc, s) => acc + Math.min(s.score / Math.max(s.targetScore, 1), 1), 0) /
        skills.length
      : 0;
  const skillsRaw = Math.round(skillRatio * 100);

  // 2. Roadmap Execution (25%)
  const milestones = workspace.roadmap;
  const roadmapRaw =
    milestones.length > 0
      ? Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100)
      : 0;

  // 3. Learning & Upskilling (15%)
  const resources = workspace.learningResources;
  const learningCredits = resources.reduce((acc, r) => {
    if (r.status === 'Completed') return acc + 1;
    if (r.status === 'In Progress') return acc + 0.5;
    return acc;
  }, 0);
  const learningRaw =
    resources.length > 0 ? Math.round((learningCredits / resources.length) * 100) : 0;

  // 4. Portfolio Showcase (15%) — target 3 strong projects
  const projectsCount = workspace.portfolioProjects.length;
  const portfolioRaw = Math.round(Math.min(projectsCount / 3, 1) * 100);

  // 5. Professional Identity & Applications (15%)
  const checklist = workspace.identity.resumeChecklist;
  const checklistRatio =
    checklist.length > 0
      ? checklist.filter((c) => c.done).length / checklist.length
      : 0;
  const activeApps = workspace.internships.filter(
    (i) => i.applicationStatus !== 'Not Applied'
  ).length;
  const appsRatio = Math.min(activeApps / 3, 1);
  const identityRaw = Math.round(((checklistRatio + appsRatio) / 2) * 100);

  const components: ReadinessComponent[] = [
    {
      label: 'Assessed Skills',
      weight: 30,
      rawPercent: skillsRaw,
      weightedPoints: Number(((skillsRaw * 30) / 100).toFixed(1)),
      detail: `${skills.length} competencies measured vs target`,
    },
    {
      label: 'Roadmap Milestones',
      weight: 25,
      rawPercent: roadmapRaw,
      weightedPoints: Number(((roadmapRaw * 25) / 100).toFixed(1)),
      detail: `${milestones.filter((m) => m.completed).length}/${milestones.length} milestones completed`,
    },
    {
      label: 'Learning & Upskilling',
      weight: 15,
      rawPercent: learningRaw,
      weightedPoints: Number(((learningRaw * 15) / 100).toFixed(1)),
      detail: `${resources.filter((r) => r.status === 'Completed').length} completed · ${
        resources.filter((r) => r.status === 'In Progress').length
      } in progress`,
    },
    {
      label: 'Project Portfolio',
      weight: 15,
      rawPercent: portfolioRaw,
      weightedPoints: Number(((portfolioRaw * 15) / 100).toFixed(1)),
      detail: `${projectsCount}/3 target portfolio projects`,
    },
    {
      label: 'Identity & Applications',
      weight: 15,
      rawPercent: identityRaw,
      weightedPoints: Number(((identityRaw * 15) / 100).toFixed(1)),
      detail: `${checklist.filter((c) => c.done).length}/${checklist.length} resume checks · ${activeApps} tracked apps`,
    },
  ];

  const totalScore = Math.round(
    components.reduce((sum, item) => sum + item.weightedPoints, 0)
  );

  let tierLabel = 'Foundation Stage';
  if (totalScore >= 80) tierLabel = 'Interview Ready';
  else if (totalScore >= 60) tierLabel = 'Competitive Candidate';
  else if (totalScore >= 40) tierLabel = 'Momentum Building';

  return { totalScore, tierLabel, components };
}

export function getUpcomingDeadlines(workspace: CareerWorkspace): DeadlineAlert[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parseDaysLeft = (dateStr: string): number | null => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const target = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const alerts: DeadlineAlert[] = [];

  for (const opp of workspace.opportunities) {
    const daysLeft = parseDaysLeft(opp.deadline);
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 30 && (opp.saved || daysLeft <= 14)) {
      alerts.push({
        id: `alert-${opp.id}`,
        title: opp.title,
        source: `${opp.type} · ${opp.sourceStatus}`,
        date: opp.deadline,
        daysLeft,
        module: 'opportunities',
      });
    }
  }

  for (const goal of workspace.goals) {
    if (goal.completed) continue;
    const daysLeft = parseDaysLeft(goal.targetDate);
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 21) {
      alerts.push({
        id: `alert-${goal.id}`,
        title: goal.title,
        source: 'Personal Career Goal',
        date: goal.targetDate,
        daysLeft,
        module: 'dashboard',
      });
    }
  }

  for (const internship of workspace.internships) {
    const daysLeft = parseDaysLeft(internship.deadline);
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 21) {
      alerts.push({
        id: `alert-${internship.id}`,
        title: `${internship.role} (${internship.organization})`,
        source: internship.sourceStatus,
        date: internship.deadline,
        daysLeft,
        module: 'internships',
      });
    }
  }

  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}
