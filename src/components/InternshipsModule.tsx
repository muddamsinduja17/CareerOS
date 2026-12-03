import { useState, type FormEvent } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import type { CareerWorkspace, InternshipListing } from '../types/career';
import { runInterviewPrepAi } from '../utils/api';
import { isSafeHttpUrl } from '../utils/readiness';

interface InternshipsModuleProps {
  token: string;
  workspace: CareerWorkspace;
  onWorkspaceChange: (next: CareerWorkspace) => void;
  onUpdateWorkspace: (next: CareerWorkspace) => Promise<void>;
}

export function InternshipsModule({
  token,
  workspace,
  onWorkspaceChange,
  onUpdateWorkspace,
}: InternshipsModuleProps) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<
    'All' | InternshipListing['sourceStatus']
  >('All');
  const [prepRole, setPrepRole] = useState(
    workspace.interviewPrep.targetRole || workspace.profile.targetRole
  );
  const [loadingPrep, setLoadingPrep] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [expandedQ, setExpandedQ] = useState<string | null>(
    workspace.interviewPrep.questions[0]?.id ?? null
  );

  const [role, setRole] = useState('');
  const [org, setOrg] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [skills, setSkills] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [deadline, setDeadline] = useState('');

  const filtered = workspace.internships.filter((item) => {
    if (sourceFilter !== 'All' && item.sourceStatus !== sourceFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.role.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleStatusChange = async (
    id: string,
    status: InternshipListing['applicationStatus']
  ) => {
    const updated = workspace.internships.map((item) =>
      item.id === id ? { ...item, applicationStatus: status } : item
    );
    await onUpdateWorkspace({ ...workspace, internships: updated });
  };

  const handleAddApplication = async (e: FormEvent) => {
    e.preventDefault();
    if (!role.trim() || !org.trim()) return;
    const item: InternshipListing = {
      id: `int-${Date.now()}`,
      role: role.trim(),
      organization: org.trim(),
      sourceStatus: 'My Application',
      locationType: 'Hybrid',
      eligibility: eligibility.trim() || 'Check official job posting',
      requiredSkills: skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      applyUrl: isSafeHttpUrl(applyUrl) ? applyUrl.trim() : '',
      deadline: deadline.trim() || 'Rolling',
      applicationStatus: 'Saved',
      notes: 'Student-logged internship or job application.',
    };
    setRole('');
    setOrg('');
    setEligibility('');
    setSkills('');
    setApplyUrl('');
    setDeadline('');
    await onUpdateWorkspace({
      ...workspace,
      internships: [item, ...workspace.internships],
    });
  };

  const handleGeneratePrep = async () => {
    setLoadingPrep(true);
    setPrepError(null);
    try {
      const res = await runInterviewPrepAi(
        token,
        prepRole.trim() || workspace.profile.targetRole
      );
      onWorkspaceChange(res.workspace);
      setExpandedQ(res.interviewPrep.questions[0]?.id ?? null);
    } catch (err) {
      setPrepError(
        err instanceof Error ? err.message : 'Failed to generate interview questions.'
      );
    } finally {
      setLoadingPrep(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-blue-700">Module 07 · Internships & Jobs</p>
        <h1 className="text-2xl font-bold text-slate-900 font-display mt-1">
          Verified Career Portals, Application Tracker & Interview Prep
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          CareerOS never invents fake job vacancies. Browse verified official student hiring
          portals, inspect sample benchmark templates, log your own real applications, and practice
          role-specific interview questions.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles, portals, required skills..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              'All',
              'Verified Career Portal',
              'Sample Demo Template',
              'My Application',
            ] as const
          ).map((src) => (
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
          ))}
        </div>
      </div>

      {/* Listings */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Briefcase className="w-7 h-7 text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-600">No internship entries match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isSample = item.sourceStatus === 'Sample Demo Template';
            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                  isSample ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <p
                    className={`text-xs font-medium ${
                      isSample
                        ? 'text-amber-700'
                        : item.sourceStatus === 'Verified Career Portal'
                          ? 'text-emerald-700'
                          : 'text-blue-700'
                    }`}
                  >
                    {item.sourceStatus} · {item.locationType}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 font-display">{item.role}</h3>
                  <p className="text-xs font-medium text-slate-600">{item.organization}</p>
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Eligibility:</span> {item.eligibility}
                  </p>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold">Skills:</span>{' '}
                    {item.requiredSkills.join(' · ') || 'General SWE'}
                  </p>
                  <p className="text-xs text-slate-500">{item.notes}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={item.applicationStatus}
                    onChange={(e) =>
                      handleStatusChange(
                        item.id,
                        e.target.value as InternshipListing['applicationStatus']
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="Not Applied">Not Applied</option>
                    <option value="Saved">Saved</option>
                    <option value="Applied">Applied</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Offer">Offer</option>
                  </select>

                  {isSafeHttpUrl(item.applyUrl) && (
                    <a
                      href={item.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 whitespace-nowrap"
                    >
                      <span>Open Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Log Real Application */}
      <form
        onSubmit={handleAddApplication}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-slate-900 font-display">
          Log a Real Internship or Job Application
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role title (e.g., Backend Intern)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            required
            value={org}
            onChange={(e) => setOrg(e.target.value)}
            placeholder="Company / Organization"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            value={eligibility}
            onChange={(e) => setEligibility(e.target.value)}
            placeholder="Eligibility (e.g., 2027 grads)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Required skills (comma-separated)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="url"
            value={applyUrl}
            onChange={(e) => setApplyUrl(e.target.value)}
            placeholder="Application URL (https://...)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-800"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </form>

      {/* AI Interview Preparation Studio */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">
              AI Interview Preparation Studio
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Practice Technical, System Design, Behavioral, and Project Deep-Dive questions
              tailored to your target role.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={prepRole}
              onChange={(e) => setPrepRole(e.target.value)}
              placeholder="Role to prep for..."
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="button"
              onClick={handleGeneratePrep}
              disabled={loadingPrep}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {loadingPrep ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{loadingPrep ? 'Generating...' : 'Generate Questions'}</span>
            </button>
          </div>
        </div>

        {prepError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {prepError}
          </div>
        )}

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {workspace.interviewPrep.questions.map((q) => {
            const isOpen = expandedQ === q.id;
            return (
              <div key={q.id} className="bg-white">
                <button
                  type="button"
                  onClick={() => setExpandedQ(isOpen ? null : q.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] font-medium text-purple-700">{q.category}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{q.question}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 bg-slate-50/70 space-y-2 border-t border-slate-100">
                    <p className="text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">
                        What interviewers look for:
                      </span>{' '}
                      {q.whatInterviewersLookFor}
                    </p>
                    <p className="text-xs text-blue-900">
                      <span className="font-semibold">Answer framework:</span> {q.answerFramework}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
