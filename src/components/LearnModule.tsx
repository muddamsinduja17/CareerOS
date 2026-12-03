import { useState, type FormEvent } from 'react';
import { BookOpen, ExternalLink, Loader2, Plus, Search, Sparkles } from 'lucide-react';
import type { CareerWorkspace, LearningResource, SkillLevel } from '../types/career';
import { runLearnAi } from '../utils/api';
import { isSafeHttpUrl } from '../utils/readiness';

interface LearnModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function LearnModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
}: LearnModuleProps) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customProvider, setCustomProvider] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customLevel, setCustomLevel] = useState<SkillLevel>('Beginner');

  const filtered = workspace.learningResources.filter((item) => {
    if (levelFilter !== 'All' && item.level !== levelFilter) return false;
    if (freeOnly && !item.isFree) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.skillsCovered.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const cycleStatus = async (id: string) => {
    const order: LearningResource['status'][] = ['Not Started', 'In Progress', 'Completed'];
    const next = workspace.learningResources.map((r) => {
      if (r.id !== id) return r;
      const idx = order.indexOf(r.status);
      return { ...r, status: order[(idx + 1) % order.length] };
    });
    await onUpdateWorkspace({ ...workspace, learningResources: next });
  };

  const handleRecommend = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await runLearnAi(token, workspace.profile.targetRole);
      onWorkspaceChange(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch AI learning resources.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustom = async (e: FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const item: LearningResource = {
      id: `lr-${Date.now()}`,
      title: customTitle.trim(),
      provider: customProvider.trim() || 'Self-Study',
      category: 'Course',
      level: customLevel,
      isFree: true,
      estimatedHours: 10,
      url: isSafeHttpUrl(customUrl) ? customUrl.trim() : 'https://roadmap.sh',
      skillsCovered: [workspace.profile.targetRole],
      status: 'Not Started',
    };
    setCustomTitle('');
    setCustomProvider('');
    setCustomUrl('');
    await onUpdateWorkspace({
      ...workspace,
      learningResources: [item, ...workspace.learningResources],
    });
  };

  const completedCount = workspace.learningResources.filter((r) => r.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">Module 03 · Learn & Upskill</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            Structured Learning & Free Resources
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Courses, languages, and practice tracks organized by level for{' '}
            <span className="font-semibold text-slate-800">{workspace.profile.targetRole}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecommend}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{loading ? 'Curating Resources...' : 'Refresh AI Course Plan'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, languages, skills..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="rounded border-slate-300 accent-blue-600"
            />
            <span>Free resources only</span>
          </label>
        </div>
      </div>

      {/* Resource Cards */}
      <div className="text-xs text-slate-500 font-mono tabular-nums">
        Showing {filtered.length} resources · {completedCount}/{workspace.learningResources.length}{' '}
        completed
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <BookOpen className="w-7 h-7 text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-600">No learning resources match your current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  {res.level} · {res.category} · {res.isFree ? 'Free' : 'Paid'} ·{' '}
                  <span className="font-mono tabular-nums">{res.estimatedHours}h</span>
                </p>
                <h3 className="text-base font-bold text-slate-900 font-display">{res.title}</h3>
                <p className="text-xs text-slate-600">
                  Provider: <span className="font-medium text-slate-800">{res.provider}</span>
                </p>
                <p className="text-xs text-slate-500">
                  Skills: {res.skillsCovered.join(' · ')}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => cycleStatus(res.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    res.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : res.status === 'In Progress'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {res.status} (Click to update)
                </button>

                {isSafeHttpUrl(res.url) && (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <span>Open Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Custom Resource */}
      <form
        onSubmit={handleAddCustom}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-slate-900 font-display">Add Learning Resource</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Course or documentation title..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            value={customProvider}
            onChange={(e) => setCustomProvider(e.target.value)}
            placeholder="Provider (e.g., MIT OCW)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <div className="flex gap-2">
            <select
              value={customLevel}
              onChange={(e) => setCustomLevel(e.target.value as SkillLevel)}
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
