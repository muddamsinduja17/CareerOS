import { useState, type FormEvent } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Plus, Search, Trophy } from 'lucide-react';
import type { CareerWorkspace, OpportunityItem } from '../types/career';
import { isSafeHttpUrl } from '../utils/readiness';

interface OpportunitiesModuleProps {
  workspace: CareerWorkspace;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function OpportunitiesModule({
  workspace,
  onUpdateWorkspace,
}: OpportunitiesModuleProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityItem['type']>('All');
  const [sourceFilter, setSourceFilter] = useState<
    'All' | 'Verified Official' | 'Sample Demo' | 'Personal Saved'
  >('All');

  const [newTitle, setNewTitle] = useState('');
  const [newOrganizer, setNewOrganizer] = useState('');
  const [newType, setNewType] = useState<OpportunityItem['type']>('Hackathon');
  const [newDeadline, setNewDeadline] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [newUrl, setNewUrl] = useState('');

  const filtered = workspace.opportunities.filter((item) => {
    if (typeFilter !== 'All' && item.type !== typeFilter) return false;
    if (sourceFilter !== 'All' && item.sourceStatus !== sourceFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleToggleSave = async (id: string) => {
    const next = workspace.opportunities.map((o) =>
      o.id === id ? { ...o, saved: !o.saved } : o
    );
    await onUpdateWorkspace({ ...workspace, opportunities: next });
  };

  const handleAddOpportunity = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: OpportunityItem = {
      id: `opp-${Date.now()}`,
      title: newTitle.trim(),
      organizer: newOrganizer.trim() || 'Self-Tracked Organizer',
      type: newType,
      sourceStatus: 'Personal Saved',
      deadline: newDeadline,
      location: 'Check official event page',
      description: 'Personal opportunity added to deadline tracker.',
      officialUrl: isSafeHttpUrl(newUrl) ? newUrl.trim() : '',
      saved: true,
    };
    setNewTitle('');
    setNewOrganizer('');
    setNewUrl('');
    await onUpdateWorkspace({
      ...workspace,
      opportunities: [item, ...workspace.opportunities],
    });
  };

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    return Math.ceil((target.getTime() - today.getTime()) / 86400000);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-blue-700">Module 05 · Opportunities</p>
        <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
          Hackathons, Competitions, Workshops & Scholarships
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Verified official student programs are explicitly separated from illustrative sample demo
          entries. Bookmark events to surface countdown alerts in your dashboard.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hackathons, scholarships..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | OpportunityItem['type'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="All">All Categories</option>
            <option value="Hackathon">Hackathons</option>
            <option value="Competition">Competitions</option>
            <option value="Workshop">Workshops</option>
            <option value="Event">Events</option>
            <option value="Scholarship">Scholarships</option>
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['All', 'Verified Official', 'Sample Demo', 'Personal Saved'] as const).map(
              (src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceFilter(src)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    sourceFilter === src
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {src}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Trophy className="w-7 h-7 text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-600">No opportunities match your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((opp) => {
            const daysLeft = getDaysUntil(opp.deadline);
            const isSample = opp.sourceStatus === 'Sample Demo';
            return (
              <article
                key={opp.id}
                className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                  isSample ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-medium ${
                        isSample
                          ? 'text-amber-700'
                          : opp.sourceStatus === 'Verified Official'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                      }`}
                    >
                      {opp.sourceStatus} · {opp.type} · {opp.location}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(opp.id)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        opp.saved
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-slate-400 hover:text-slate-700'
                      }`}
                      aria-label={opp.saved ? 'Remove bookmark' : 'Bookmark opportunity'}
                    >
                      {opp.saved ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-display">{opp.title}</h3>
                  <p className="text-xs text-slate-500">Organizer: {opp.organizer}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{opp.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-700">
                    Deadline: {opp.deadline}
                    {daysLeft !== null && daysLeft >= 0 ? ` (${daysLeft}d left)` : ''}
                  </span>

                  {isSafeHttpUrl(opp.officialUrl) && (
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 whitespace-nowrap"
                    >
                      <span>Official Link</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Track Custom Opportunity */}
      <form
        onSubmit={handleAddOpportunity}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-slate-900 font-display">
          Track a Campus or External Opportunity
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Event or scholarship name..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            value={newOrganizer}
            onChange={(e) => setNewOrganizer(e.target.value)}
            placeholder="Organizer"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as OpportunityItem['type'])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="Hackathon">Hackathon</option>
            <option value="Competition">Competition</option>
            <option value="Workshop">Workshop</option>
            <option value="Event">Event</option>
            <option value="Scholarship">Scholarship</option>
          </select>
          <input
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-800"
          />
          <div className="flex gap-2">
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Official URL"
              className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Track</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
