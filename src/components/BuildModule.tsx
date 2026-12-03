import { useState, type FormEvent } from 'react';
import { ExternalLink, FolderGit2, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import type {
  CareerWorkspace,
  PortfolioProject,
  ProjectIdea,
  SkillLevel,
} from '../types/career';
import { runProjectsAi } from '../utils/api';
import { isSafeHttpUrl } from '../utils/readiness';

interface BuildModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function BuildModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
}: BuildModuleProps) {
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [highlights, setHighlights] = useState('');
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const item: PortfolioProject = {
      id: `pp-${Date.now()}`,
      title: title.trim(),
      level,
      description: description.trim(),
      techStack: techStack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      repoUrl: isSafeHttpUrl(repoUrl) ? repoUrl.trim() : '',
      liveUrl: isSafeHttpUrl(liveUrl) ? liveUrl.trim() : '',
      highlights: highlights.trim() || 'End-to-end engineering project added to portfolio.',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTitle('');
    setDescription('');
    setTechStack('');
    setRepoUrl('');
    setLiveUrl('');
    setHighlights('');
    await onUpdateWorkspace({
      ...workspace,
      portfolioProjects: [item, ...workspace.portfolioProjects],
    });
  };

  const handlePromoteIdea = async (idea: ProjectIdea) => {
    const newProject: PortfolioProject = {
      id: `pp-${Date.now()}`,
      title: idea.title,
      level: idea.level,
      description: idea.summary,
      techStack: idea.techStack,
      repoUrl: '',
      liveUrl: '',
      highlights: `Target outcomes: ${idea.outcomes.join('; ')}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await onUpdateWorkspace({
      ...workspace,
      portfolioProjects: [newProject, ...workspace.portfolioProjects],
    });
  };

  const handleDeleteProject = async (id: string) => {
    await onUpdateWorkspace({
      ...workspace,
      portfolioProjects: workspace.portfolioProjects.filter((p) => p.id !== id),
    });
  };

  const handleGenerateIdeas = async () => {
    setLoadingIdeas(true);
    setError(null);
    try {
      const res = await runProjectsAi(token, workspace.profile.targetRole);
      onWorkspaceChange(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate project suggestions.');
    } finally {
      setLoadingIdeas(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">Module 04 · Build & Showcase</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            Project Ideas & Personal Portfolio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Bridge learning into proof of work. Generate Beginner, Intermediate, and Advanced ideas
            and publish your own portfolio projects.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateIdeas}
          disabled={loadingIdeas}
          className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          {loadingIdeas ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{loadingIdeas ? 'Generating Ideas...' : 'Suggest AI Projects'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Tiered Suggested Projects */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 font-display">
          Suggested Blueprints ({workspace.profile.targetRole})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {workspace.suggestedProjects.map((idea) => (
            <div
              key={idea.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  {idea.level} · {idea.techStack.join(' / ')}
                </p>
                <h3 className="text-base font-bold text-slate-900 font-display">{idea.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{idea.summary}</p>
                <p className="text-xs text-blue-800 pt-1">
                  Outcomes: {idea.outcomes.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePromoteIdea(idea)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer"
              >
                + Add to My Portfolio
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Add Portfolio Project + Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAddProject}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-3.5 h-fit"
        >
          <h2 className="text-base font-bold text-slate-900 font-display">
            Add Project to Portfolio
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Distributed Rate Limiter"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tech Stack
              </label>
              <input
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="React, Node, Redis"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem does it solve and how is it architected?"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Key Impact / Outcome
            </label>
            <input
              type="text"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              placeholder="e.g., Handled 1,000 req/s in benchmark tests"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="GitHub URL (https://...)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="Live Demo URL (optional)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save to Portfolio</span>
          </button>
        </form>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 font-display">
              My Personal Project Portfolio ({workspace.portfolioProjects.length})
            </h2>
            <span className="text-xs text-slate-500">Counts toward Readiness Score</span>
          </div>

          {workspace.portfolioProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
              <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">Your portfolio is empty</p>
              <p className="text-xs text-slate-500">
                Add a project on the left or promote one of the AI project blueprints above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {workspace.portfolioProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {project.level} · Added{' '}
                        <span className="font-mono tabular-nums">{project.createdAt}</span>
                      </p>
                      <h3 className="text-base font-bold text-slate-900 font-display mt-0.5">
                        {project.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{project.description}</p>
                  <p className="text-xs text-emerald-700 font-medium">{project.highlights}</p>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {project.techStack.join(' · ') || 'Engineering Build'}
                    </span>
                    <div className="flex items-center gap-3">
                      {isSafeHttpUrl(project.repoUrl) && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          <span>Repository</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {isSafeHttpUrl(project.liveUrl) && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-800"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
