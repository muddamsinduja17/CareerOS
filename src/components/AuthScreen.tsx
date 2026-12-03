import { useState, type FormEvent } from 'react';
import { ArrowRight, Compass, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import type { StudentProfile } from '../types/career';

interface AuthScreenProps {
  onSignIn: (profile: Partial<StudentProfile>) => Promise<void>;
  loading: boolean;
  error: string | null;
  onOpenSetupGuide: () => void;
}

export function AuthScreen({
  onSignIn,
  loading,
  error,
  onOpenSetupGuide,
}: AuthScreenProps) {
  const [name, setName] = useState('Aarav Sharma');
  const [email, setEmail] = useState('aarav.sharma@student.edu');
  const [college, setCollege] = useState('Institute of Engineering & Technology');
  const [degree, setDegree] = useState('B.Tech Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState('2027');
  const [targetRole, setTargetRole] = useState('Full-Stack Software Engineer');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSignIn({
      name,
      email,
      college,
      degree,
      graduationYear,
      targetRole,
      avatarUrl: '/src/assets/images/student_default_avatar_1796275838967.jpg',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm font-display">
              C
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-display">
              CareerOS
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#modules" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              8 Modules
            </a>
            <a href="#readiness" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Readiness Engine
            </a>
            <button
              type="button"
              onClick={onOpenSetupGuide}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Firebase & API Guide
            </button>
          </nav>

          <div className="shrink-0">
            <a
              href="#signin-form"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Launch Workspace
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-blue-700">
              Your AI Career Operating System · Built for Engineering Students
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight font-display [text-wrap:balance]">
              Turn career confusion into structured clarity across every semester.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              CareerOS connects career discovery, beginner-to-advanced roadmaps, curated learning,
              portfolio building, verified opportunities, resume identity, internship tracking, and
              an intelligent Gemini-powered Career Agent inside one unified workspace.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src="/src/assets/images/careeros_workspace_banner_1796275837504.jpg"
              alt="CareerOS engineering student studio workspace"
              referrerPolicy="no-referrer"
              className="w-full h-56 sm:h-64 object-cover"
            />
          </div>

          <div id="modules" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <Compass className="w-5 h-5 text-blue-600 mb-2.5" />
              <h2 className="text-sm font-semibold text-slate-900">Discover & Roadmap</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Map your subjects and skills to clear weekly and monthly engineering milestones.
              </p>
            </div>
            <div id="readiness" className="rounded-lg border border-slate-200 bg-white p-4">
              <Layers className="w-5 h-5 text-purple-600 mb-2.5" />
              <h2 className="text-sm font-semibold text-slate-900">Build & Showcase</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Ship tiered portfolio projects and track a transparent Career Readiness Score.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <Sparkles className="w-5 h-5 text-blue-600 mb-2.5" />
              <h2 className="text-sm font-semibold text-slate-900">CareerOS AI Agent</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Context-aware guidance linked across your skills, deadlines, and internship goals.
              </p>
            </div>
          </div>
        </div>

        <div id="signin-form" className="lg:col-span-5 flex flex-col">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 flex-1 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display">
                Sign in to Student Workspace
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Enter your student details to load or create your persistent CareerOS workspace.
                No password is requested or stored.
              </p>

              <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Workspace Session Mode:</span> Firebase Google
                  Sign-In setup was skipped, so CareerOS runs with signed server session tokens and
                  persistent server storage.{' '}
                  <button
                    type="button"
                    onClick={onOpenSetupGuide}
                    className="underline font-medium hover:text-blue-700 cursor-pointer"
                  >
                    View Firebase OAuth setup guide
                  </button>
                  .
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Degree / Branch
                    </label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 font-mono tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College / University
                  </label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Target Role
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Machine Learning Engineer"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Opening Workspace...' : 'Continue to CareerOS'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
              AI features run securely through server-side Gemini API endpoints. Your progress is
              saved per student email on the CareerOS server.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
