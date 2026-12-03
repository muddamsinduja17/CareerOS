import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CareerWorkspace } from '../types/career';
import { runIdentityAi } from '../utils/api';

interface IdentityModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function IdentityModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
}: IdentityModuleProps) {
  const [headline, setHeadline] = useState(workspace.identity.headline);
  const [summary, setSummary] = useState(workspace.identity.summary);
  const [linkedinUrl, setLinkedinUrl] = useState(workspace.identity.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(workspace.identity.githubUrl);
  const [portfolioUrl, setPortfolioUrl] = useState(workspace.identity.portfolioUrl);
  const [newBullet, setNewBullet] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    await onUpdateWorkspace({
      ...workspace,
      identity: {
        ...workspace.identity,
        headline,
        summary,
        linkedinUrl,
        githubUrl,
        portfolioUrl,
      },
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleOptimizeWithAi = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await runIdentityAi(token);
      setHeadline(res.identity.headline);
      setSummary(res.identity.summary);
      onWorkspaceChange(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate identity suggestions.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddBullet = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBullet.trim()) return;
    const updated = [...workspace.identity.resumeBullets, newBullet.trim()];
    setNewBullet('');
    await onUpdateWorkspace({
      ...workspace,
      identity: { ...workspace.identity, resumeBullets: updated },
    });
  };

  const handleDeleteBullet = async (index: number) => {
    const updated = workspace.identity.resumeBullets.filter((_, idx) => idx !== index);
    await onUpdateWorkspace({
      ...workspace,
      identity: { ...workspace.identity, resumeBullets: updated },
    });
  };

  const handleToggleChecklist = async (id: string) => {
    const updated = workspace.identity.resumeChecklist.map((c) =>
      c.id === id ? { ...c, done: !c.done } : c
    );
    await onUpdateWorkspace({
      ...workspace,
      identity: { ...workspace.identity, resumeChecklist: updated },
    });
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">Module 06 · Professional Identity</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            Resume Prep, LinkedIn Optimization & Profile
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Craft recruiter-ready summaries, measurable resume bullets, and LinkedIn improvements
            grounded in your real portfolio projects.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOptimizeWithAi}
          disabled={generating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          {generating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{generating ? 'Optimizing Identity...' : 'AI Generate Summary & Bullets'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile & Summary Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 font-display">
              Professional Headline & Summary
            </h2>
            {savedNotice && <span className="text-xs font-medium text-emerald-700">Saved</span>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">
                LinkedIn / Resume Headline
              </label>
              <button
                type="button"
                onClick={() => handleCopy(headline, 'headline')}
                className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                {copiedId === 'headline' ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{copiedId === 'headline' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Professional Summary</label>
              <button
                type="button"
                onClick={() => handleCopy(summary, 'summary')}
                className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                {copiedId === 'summary' ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{copiedId === 'summary' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 leading-relaxed focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Portfolio URL
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Save Identity Profile
          </button>
        </form>

        {/* ATS Resume Checklist & LinkedIn Suggestions */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 font-display">
                ATS Resume Checklist
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {workspace.identity.resumeChecklist.filter((c) => c.done).length}/
                {workspace.identity.resumeChecklist.length}
              </span>
            </div>
            <ul className="space-y-2.5">
              {workspace.identity.resumeChecklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleToggleChecklist(item.id)}
                    className="flex items-start gap-2.5 text-left w-full cursor-pointer"
                  >
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span
                      className={`text-xs ${
                        item.done ? 'line-through text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900 font-display">
              LinkedIn Improvement Suggestions
            </h2>
            <ul className="space-y-2.5 list-disc pl-4 text-xs text-slate-700 leading-relaxed">
              {workspace.identity.linkedinSuggestions.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Resume Bullet Workshop */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 font-display">
            Resume Impact Bullet Library ({workspace.identity.resumeBullets.length})
          </h2>
          <span className="text-xs text-slate-500">Action verb + architecture + outcome</span>
        </div>

        <form onSubmit={handleAddBullet} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newBullet}
            onChange={(e) => setNewBullet(e.target.value)}
            placeholder="Add a quantified resume bullet point..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Bullet</span>
          </button>
        </form>

        <ul className="divide-y divide-slate-100">
          {workspace.identity.resumeBullets.map((bullet, idx) => (
            <li key={idx} className="py-3 flex items-start justify-between gap-3">
              <p className="text-xs text-slate-800 leading-relaxed">{bullet}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(bullet, `bullet-${idx}`)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 cursor-pointer"
                  aria-label="Copy bullet"
                >
                  {copiedId === `bullet-${idx}` ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteBullet(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label="Delete bullet"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
