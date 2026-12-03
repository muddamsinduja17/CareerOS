import { useState, type FormEvent } from 'react';
import { Check, Compass, Loader2, Sparkles } from 'lucide-react';
import type { CareerRecommendation, CareerWorkspace, ModuleId } from '../types/career';
import { runDiscoverAi } from '../utils/api';

interface DiscoverModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
  onNavigate: (module: ModuleId) => void;
}

export function DiscoverModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
  onNavigate,
}: DiscoverModuleProps) {
  const [interestsText, setInterestsText] = useState(
    workspace.discoveryInput.interests.join(', ')
  );
  const [skillsText, setSkillsText] = useState(
    workspace.discoveryInput.currentSkills.join(', ')
  );
  const [subjectsText, setSubjectsText] = useState(
    workspace.discoveryInput.favoriteSubjects.join(', ')
  );
  const [workStyle, setWorkStyle] = useState(workspace.discoveryInput.workStyle);
  const [weeklyHours, setWeeklyHours] = useState(workspace.discoveryInput.weeklyHours);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const splitList = (raw: string) =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleDiscover = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const input = {
        interests: splitList(interestsText),
        currentSkills: splitList(skillsText),
        favoriteSubjects: splitList(subjectsText),
        workStyle,
        weeklyHours,
      };
      const result = await runDiscoverAi(token, input);
      onWorkspaceChange(result.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTargetRole = async (rec: CareerRecommendation) => {
    await onUpdateWorkspace({
      ...workspace,
      profile: {
        ...workspace.profile,
        targetRole: rec.title,
        careerGoalStatement: `Pursue ${rec.title} — ${rec.firstAction}`,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">Module 01 · Career Discovery</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            Discover Your Best-Fit Engineering Paths
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Share your technical interests, current skills, and favorite subjects. CareerOS uses
            Gemini AI to recommend aligned career tracks with clear reasoning and skill gaps.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleDiscover}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Technical Interests (comma-separated)
            </label>
            <textarea
              rows={2}
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="e.g., Distributed Systems, Applied AI, Web Products"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Current Skills (comma-separated)
            </label>
            <textarea
              rows={2}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g., Python, TypeScript, SQL, Git"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Favorite College Subjects
            </label>
            <textarea
              rows={2}
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              placeholder="e.g., Algorithms, Operating Systems, Linear Algebra"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Preferred Work Style
            </label>
            <input
              type="text"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Weekly Study Hours ({weeklyHours} hrs/wk)
            </label>
            <input
              type="range"
              min={3}
              max={40}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500">
            Current target role:{' '}
            <strong className="text-slate-800">{workspace.profile.targetRole}</strong>
          </span>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loading ? 'Analyzing Career Fit...' : 'Generate AI Career Matches'}</span>
          </button>
        </div>
      </form>

      {workspace.recommendations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <Compass className="w-8 h-8 text-blue-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 font-display">
            No AI career recommendations generated yet
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Review your interests, skills, and favorite subjects above and click &ldquo;Generate AI
            Career Matches&rdquo; to explore personalized engineering career paths.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {workspace.recommendations.map((rec) => {
            const isTarget =
              workspace.profile.targetRole.toLowerCase() === rec.title.toLowerCase();
            return (
              <article
                key={rec.id}
                className={`rounded-xl border bg-white p-5 flex flex-col justify-between space-y-4 ${
                  isTarget ? 'border-blue-500 ring-2 ring-blue-600/10' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {isTarget ? 'Active Target Role' : 'Recommended Path'} ·{' '}
                      {rec.entryRoles.slice(0, 2).join(' / ')}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 font-display mt-1">
                      {rec.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{rec.matchReason}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{rec.fitSummary}</p>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <p className="text-xs text-slate-700">
                      <span className="font-semibold">Core Skills:</span>{' '}
                      {rec.coreSkillsNeeded.join(' · ')}
                    </p>
                    <p className="text-xs text-amber-800">
                      <span className="font-semibold">Skill Gaps:</span>{' '}
                      {rec.skillGaps.join(' · ')}
                    </p>
                    <p className="text-xs text-blue-800">
                      <span className="font-semibold">First Step:</span> {rec.firstAction}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectTargetRole(rec)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isTarget
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isTarget && <Check className="w-3.5 h-3.5" />}
                    <span>{isTarget ? 'Selected Target' : 'Set as Target Role'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('roadmap')}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Roadmap
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
