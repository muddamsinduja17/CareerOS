import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Plus,
  SlidersHorizontal,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  CareerGoal,
  CareerWorkspace,
  ModuleId,
  SkillAssessmentItem,
} from '../types/career';
import { calculateReadinessScore, getUpcomingDeadlines } from '../utils/readiness';
import { ReadinessRingChart, SkillGapBarChart, StageProgressChart } from './Charts';

interface DashboardModuleProps {
  workspace: CareerWorkspace;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
  onNavigate: (module: ModuleId) => void;
}

export function DashboardModule({
  workspace,
  onUpdateWorkspace,
  onNavigate,
}: DashboardModuleProps) {
  const readiness = calculateReadinessScore(workspace);
  const deadlines = getUpcomingDeadlines(workspace);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalDate, setGoalDate] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [goalModule, setGoalModule] = useState<ModuleId>('roadmap');
  const [editingSkills, setEditingSkills] = useState(false);

  const handleSkillChange = async (id: string, score: number) => {
    const updatedSkills: SkillAssessmentItem[] = workspace.skillAssessments.map((s) =>
      s.id === id ? { ...s, score } : s
    );
    await onUpdateWorkspace({ ...workspace, skillAssessments: updatedSkills });
  };

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    const title = goalTitle.trim();
    if (!title) return;
    const newGoal: CareerGoal = {
      id: `goal-${Date.now()}`,
      title,
      targetDate: goalDate,
      module: goalModule,
      progress: 0,
      completed: false,
    };
    setGoalTitle('');
    await onUpdateWorkspace({
      ...workspace,
      goals: [newGoal, ...workspace.goals],
    });
  };

  const handleToggleGoal = async (id: string) => {
    const updated = workspace.goals.map((g) =>
      g.id === id ? { ...g, completed: !g.completed, progress: !g.completed ? 100 : g.progress } : g
    );
    await onUpdateWorkspace({ ...workspace, goals: updated });
  };

  const handleGoalProgress = async (id: string, progress: number) => {
    const updated = workspace.goals.map((g) =>
      g.id === id ? { ...g, progress, completed: progress >= 100 } : g
    );
    await onUpdateWorkspace({ ...workspace, goals: updated });
  };

  const handleDeleteGoal = async (id: string) => {
    await onUpdateWorkspace({
      ...workspace,
      goals: workspace.goals.filter((g) => g.id !== id),
    });
  };

  const quickModules: { id: ModuleId; title: string; metric: string; action: string }[] = [
    {
      id: 'discover',
      title: '01. Discover',
      metric: `${workspace.recommendations.length} AI paths saved`,
      action: 'Explore fits',
    },
    {
      id: 'roadmap',
      title: '02. Roadmap',
      metric: `${workspace.roadmap.filter((m) => m.completed).length}/${workspace.roadmap.length} milestones`,
      action: 'Update plan',
    },
    {
      id: 'learn',
      title: '03. Learn & Upskill',
      metric: `${workspace.learningResources.filter((r) => r.status === 'Completed').length} completed`,
      action: 'Study queue',
    },
    {
      id: 'build',
      title: '04. Build & Showcase',
      metric: `${workspace.portfolioProjects.length} portfolio projects`,
      action: 'Add project',
    },
    {
      id: 'opportunities',
      title: '05. Opportunities',
      metric: `${workspace.opportunities.filter((o) => o.saved).length} saved deadlines`,
      action: 'Browse events',
    },
    {
      id: 'identity',
      title: '06. Professional Identity',
      metric: `${workspace.identity.resumeChecklist.filter((c) => c.done).length}/${workspace.identity.resumeChecklist.length} resume checks`,
      action: 'Polish resume',
    },
    {
      id: 'internships',
      title: '07. Internships & Jobs',
      metric: `${workspace.internships.filter((i) => i.applicationStatus !== 'Not Applied').length} active tracks`,
      action: 'Prep & track',
    },
    {
      id: 'agent',
      title: '08. CareerOS AI Agent',
      metric: `${workspace.agentMessages.length} synced messages`,
      action: 'Ask CareerOS AI',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Student Command Center · {workspace.profile.degree} · Class of{' '}
            <span className="font-mono tabular-nums">{workspace.profile.graduationYear}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 font-display">
            Welcome back, {workspace.profile.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {workspace.profile.careerGoalStatement}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Update Career Discovery
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Open Roadmap
          </button>
        </div>
      </div>

      {/* Transparent Career Readiness Engine */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex items-center gap-6">
            <ReadinessRingChart score={readiness.totalScore} tierLabel={readiness.tierLabel} />
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900 font-display">
                Transparent Career Readiness Score
              </h2>
              <p className="text-xs text-slate-600 max-w-md leading-relaxed">
                Calculated live from five weighted student inputs: Skills (30%) + Roadmap (25%) +
                Learning (15%) + Portfolio (15%) + Identity & Applications (15%). No black-box
                scores.
              </p>
              <p className="text-xs font-mono text-purple-700 pt-1">
                Target Role: {workspace.profile.targetRole}
              </p>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
            {readiness.components.map((comp) => (
              <div key={comp.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{comp.label}</span>
                  <span className="font-mono tabular-nums text-slate-500">{comp.weight}% wt</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-bold font-mono tabular-nums text-blue-700">
                    {comp.weightedPoints}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {comp.rawPercent}% raw
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">{comp.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skill Assessment & Roadmap Stage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 font-display">
                  Skill Assessment vs. Target Benchmark
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Self-assess your current proficiency to recalibrate readiness and AI guidance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSkills((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{editingSkills ? 'Done Editing' : 'Adjust Scores'}</span>
              </button>
            </div>

            {editingSkills ? (
              <div className="space-y-4">
                {workspace.skillAssessments.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">
                        {item.skill}{' '}
                        <span className="text-slate-400 font-normal">· {item.category}</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-blue-700">
                        {item.score}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={item.score}
                      onChange={(e) => handleSkillChange(item.id, Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <SkillGapBarChart skills={workspace.skillAssessments} />
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-700">Roadmap Stage Progress</h3>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                Manage milestones
              </button>
            </div>
            <StageProgressChart roadmap={workspace.roadmap} />
          </div>
        </section>

        {/* Goals & Deadline Alerts */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-600" />
                <h2 className="text-base font-bold text-slate-900 font-display">
                  Active Career Goals
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {workspace.goals.filter((g) => g.completed).length}/{workspace.goals.length} done
              </span>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2 mb-4">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a semester or sprint goal..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-mono text-slate-700 focus:border-blue-600 focus:outline-none"
              />
              <select
                value={goalModule}
                onChange={(e) => setGoalModule(e.target.value as ModuleId)}
                className="rounded-lg border border-slate-300 px-2 py-2 text-xs text-slate-700 bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="roadmap">Roadmap</option>
                <option value="learn">Learn</option>
                <option value="build">Build</option>
                <option value="internships">Internships</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            {workspace.goals.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                No goals tracked yet. Add your first goal above.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {workspace.goals.map((goal) => (
                  <li key={goal.id} className="py-2.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleGoal(goal.id)}
                        className="flex items-start gap-2 text-left cursor-pointer"
                      >
                        {goal.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs font-medium leading-snug ${
                            goal.completed ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {goal.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="text-slate-400 hover:text-red-600 p-0.5 cursor-pointer shrink-0"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 pl-6">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={goal.progress}
                        onChange={(e) => handleGoalProgress(goal.id, Number(e.target.value))}
                        className="flex-1 h-1.5 accent-purple-600 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                        {goal.progress}% · {goal.targetDate}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-800">Upcoming Deadlines</h3>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
              >
                View all
              </button>
            </div>
            {deadlines.length === 0 ? (
              <p className="text-xs text-slate-500">No urgent deadlines in the next 30 days.</p>
            ) : (
              <ul className="space-y-2">
                {deadlines.slice(0, 3).map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{d.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{d.source}</p>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-[11px] font-semibold shrink-0 ${
                        d.daysLeft <= 7 ? 'text-amber-700' : 'text-slate-600'
                      }`}
                    >
                      {d.daysLeft}d left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* All 8 Modules Directory */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 font-display">
            All 8 CareerOS Modules
          </h2>
          <span className="text-xs text-slate-500">Click any module to open</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              className="group text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-400 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 font-display">
                    {mod.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                </div>
                <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
                  {mod.metric}
                </p>
              </div>
              <span className="mt-4 text-xs font-semibold text-blue-600 group-hover:text-blue-800">
                {mod.action} →
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
