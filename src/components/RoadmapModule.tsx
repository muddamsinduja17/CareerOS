import { useState, type FormEvent } from 'react';
import { CheckCircle2, Circle, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { CareerWorkspace, RoadmapMilestone, SkillLevel } from '../types/career';
import { runRoadmapAi } from '../utils/api';
import { StageProgressChart } from './Charts';

interface RoadmapModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function RoadmapModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
}: RoadmapModuleProps) {
  const [stageFilter, setStageFilter] = useState<'All' | SkillLevel>('All');
  const [cadenceFilter, setCadenceFilter] = useState<'All' | 'Weekly' | 'Monthly'>('All');
  const [targetRole, setTargetRole] = useState(workspace.profile.targetRole);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newStage, setNewStage] = useState<SkillLevel>('Intermediate');
  const [newCadence, setNewCadence] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [newTimeframe, setNewTimeframe] = useState('Week 3');
  const [newDeliverable, setNewDeliverable] = useState('');

  const filtered = workspace.roadmap.filter((item) => {
    if (stageFilter !== 'All' && item.stage !== stageFilter) return false;
    if (cadenceFilter !== 'All' && item.cadence !== cadenceFilter) return false;
    return true;
  });

  const handleToggleMilestone = async (id: string) => {
    const next = workspace.roadmap.map((m) =>
      m.id === id ? { ...m, completed: !m.completed } : m
    );
    await onUpdateWorkspace({ ...workspace, roadmap: next });
  };

  const handleDeleteMilestone = async (id: string) => {
    await onUpdateWorkspace({
      ...workspace,
      roadmap: workspace.roadmap.filter((m) => m.id !== id),
    });
  };

  const handleAddMilestone = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: RoadmapMilestone = {
      id: `rm-${Date.now()}`,
      stage: newStage,
      cadence: newCadence,
      timeframe: newTimeframe.trim() || 'Upcoming',
      title: newTitle.trim(),
      description: 'Custom student milestone added to career roadmap.',
      deliverable: newDeliverable.trim() || 'Completed deliverable verified',
      completed: false,
    };
    setNewTitle('');
    setNewDeliverable('');
    await onUpdateWorkspace({ ...workspace, roadmap: [...workspace.roadmap, item] });
  };

  const handleGenerateAiRoadmap = async () => {
    setGenerating(true);
    setError(null);
    try {
      const result = await runRoadmapAi(
        token,
        targetRole.trim() || workspace.profile.targetRole,
        workspace.discoveryInput.weeklyHours
      );
      onWorkspaceChange(result.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate personalized roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const completedCount = workspace.roadmap.filter((m) => m.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">Module 02 · Career Roadmap</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            Personalized Career Roadmap
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured Beginner, Intermediate, and Advanced stages with weekly and monthly
            deliverables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target role..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleGenerateAiRoadmap}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {generating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{generating ? 'Generating...' : 'Regenerate AI Roadmap'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Overall Milestone Completion</span>
          <span className="font-mono tabular-nums text-slate-600">
            {completedCount}/{workspace.roadmap.length} completed
          </span>
        </div>
        <StageProgressChart roadmap={workspace.roadmap} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                stageFilter === stage
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['All', 'Weekly', 'Monthly'] as const).map((cadence) => (
            <button
              key={cadence}
              type="button"
              onClick={() => setCadenceFilter(cadence)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                cadenceFilter === cadence
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cadence === 'All' ? 'All Cadences' : cadence}
            </button>
          ))}
        </div>
      </div>

      {/* Milestone List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
          No milestones match the selected stage and cadence filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => handleToggleMilestone(m.id)}
                className="flex items-start gap-3.5 text-left flex-1 cursor-pointer"
              >
                {m.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    {m.stage} · {m.cadence} ·{' '}
                    <span className="font-mono tabular-nums">{m.timeframe}</span>
                  </p>
                  <h3
                    className={`text-sm font-bold font-display ${
                      m.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                  <p className="text-xs text-blue-700 font-medium pt-0.5">
                    Deliverable: {m.deliverable}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMilestone(m.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                aria-label="Remove milestone"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Custom Milestone */}
      <form
        onSubmit={handleAddMilestone}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-slate-900 font-display">Add Custom Milestone</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Milestone title..."
            className="lg:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <select
            value={newStage}
            onChange={(e) => setNewStage(e.target.value as SkillLevel)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 bg-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            value={newCadence}
            onChange={(e) => setNewCadence(e.target.value as 'Weekly' | 'Monthly')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 bg-white"
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
          <input
            type="text"
            value={newTimeframe}
            onChange={(e) => setNewTimeframe(e.target.value)}
            placeholder="e.g., Week 6"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newDeliverable}
            onChange={(e) => setNewDeliverable(e.target.value)}
            placeholder="Concrete deliverable (e.g., Shipped REST service with unit tests)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Milestone</span>
          </button>
        </div>
      </form>
    </div>
  );
}
