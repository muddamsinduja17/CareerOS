import { useState, type FormEvent } from 'react';
import { ArrowRight, Bot, Loader2, Plus, Send } from 'lucide-react';
import type { CareerGoal, CareerWorkspace, ModuleId } from '../types/career';
import { runAgentChat } from '../utils/api';
import { NAV_ITEMS } from './LayoutShell';

interface AgentModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
  onNavigate: (module: ModuleId) => void;
}

export function AgentModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
  onNavigate,
}: AgentModuleProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [goalAddedMsg, setGoalAddedMsg] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(null);
    setInput('');
    try {
      const res = await runAgentChat(token, trimmed);
      onWorkspaceChange(res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CareerOS AI could not respond.');
      setInput(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await sendMessage(input);
  };

  const handleSaveActionAsGoal = async (actionText: string) => {
    const d = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const newGoal: CareerGoal = {
      id: `goal-${Date.now()}`,
      title: actionText,
      targetDate: d,
      module: 'roadmap',
      progress: 0,
      completed: false,
    };
    await onUpdateWorkspace({
      ...workspace,
      goals: [newGoal, ...workspace.goals],
    });
    setGoalAddedMsg(`Saved "${actionText}" to Dashboard Goals`);
    setTimeout(() => setGoalAddedMsg(null), 2500);
  };

  const getModuleLabel = (id: ModuleId) =>
    NAV_ITEMS.find((item) => item.id === id)?.label ?? id;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-purple-700">Module 08 · AI Career Agent</p>
          <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
            CareerOS AI — Connected Career Coach
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Remembers your target role ({workspace.profile.targetRole}), skills, roadmap progress,
            portfolio, and saved deadlines across all modules.
          </p>
        </div>

        {goalAddedMsg && (
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
            {goalAddedMsg}
          </span>
        )}
      </div>

      {/* Quick Context Strip */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
        <span>
          <strong className="text-slate-900">Target:</strong> {workspace.profile.targetRole}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          <strong className="text-slate-900">Roadmap:</strong>{' '}
          {workspace.roadmap.filter((r) => r.completed).length}/{workspace.roadmap.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          <strong className="text-slate-900">Projects:</strong> {workspace.portfolioProjects.length}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          <strong className="text-slate-900">Active Goals:</strong> {workspace.goals.length}
        </span>
      </div>

      {/* Chat Thread */}
      <div className="rounded-xl border border-slate-200 bg-white flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {workspace.agentMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-700 mb-1.5">
                      <Bot className="w-3.5 h-3.5" />
                      <span>CareerOS AI</span>
                    </div>
                  )}
                  {msg.content}
                </div>

                {!isUser && msg.linkedModules && msg.linkedModules.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 max-w-2xl">
                    {msg.linkedModules.map((modId) => (
                      <button
                        key={modId}
                        type="button"
                        onClick={() => onNavigate(modId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        <span>Open {getModuleLabel(modId)}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}

                {!isUser && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 max-w-2xl">
                    {msg.suggestedActions.map((act, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => sendMessage(act)}
                          className="px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {act}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveActionAsGoal(act)}
                          title="Pin as Dashboard Goal"
                          className="px-2 py-1 border-l border-slate-200 text-purple-600 hover:bg-purple-50 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-purple-700 bg-purple-50 border border-purple-200 rounded-lg px-3.5 py-2.5 w-fit">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>CareerOS AI is analyzing your workspace...</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 bg-slate-50/70 flex items-center gap-2 rounded-b-xl"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CareerOS AI about your roadmap, skill gaps, projects, resume, or internships..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
