import { useState, type ReactNode } from 'react';
import {
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  FolderGit2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import type { ModuleId, StudentProfile } from '../types/career';
import type { DeadlineAlert } from '../utils/readiness';

export const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  shortDesc: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortDesc: 'Readiness & overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', shortDesc: 'Interests & career paths', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', shortDesc: 'Stages & milestones', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', shortDesc: 'Courses & languages', icon: BookOpen },
  { id: 'build', label: 'Build & Showcase', shortDesc: 'Projects & portfolio', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', shortDesc: 'Hackathons & grants', icon: Trophy },
  { id: 'identity', label: 'Professional Identity', shortDesc: 'Resume & LinkedIn', icon: UserCheck },
  { id: 'internships', label: 'Internships & Jobs', shortDesc: 'Portals & interview prep', icon: Briefcase },
  { id: 'agent', label: 'AI Career Agent', shortDesc: 'CareerOS AI coach', icon: Bot },
];

interface LayoutShellProps {
  profile: StudentProfile;
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  onLogout: () => void;
  onOpenSetupGuide: () => void;
  readinessScore: number;
  alerts: DeadlineAlert[];
  saving: boolean;
  children: ReactNode;
}

export function LayoutShell({
  profile,
  activeModule,
  onSelectModule,
  onLogout,
  onOpenSetupGuide,
  readinessScore,
  alerts,
  saving,
  children,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0];

  const handleNavClick = (id: ModuleId) => {
    onSelectModule(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm font-display">
            C
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
            CareerOS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
          <span className="font-medium">Career Readiness</span>
          <span className="font-mono font-semibold text-blue-700 tabular-nums">
            {readinessScore}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
            style={{ width: `${readinessScore}%` }}
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="CareerOS Modules">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeModule;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                active
                  ? item.id === 'agent'
                    ? 'bg-purple-50 text-purple-800 font-semibold'
                    : 'bg-blue-50 text-blue-800 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active
                    ? item.id === 'agent'
                      ? 'text-purple-600'
                      : 'text-blue-600'
                    : 'text-slate-400'
                }`}
              />
              <span className="text-sm truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-2">
        <button
          type="button"
          onClick={() => {
            onOpenSetupGuide();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
          <span>Setup & Deployment Guide</span>
        </button>

        <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-200">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">{profile.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{profile.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>CareerOS</span>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-slate-800 truncate">{currentNav.label}</span>
                {saving && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-600">Saving...</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 hidden sm:block truncate">
                Target Track: <span className="font-medium text-slate-700">{profile.targetRole}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                className="relative inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="Upcoming deadlines"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">Deadlines</span>
                <span className="font-mono tabular-nums text-blue-700 font-semibold">
                  {alerts.length}
                </span>
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-900">
                      Upcoming Deadlines ({alerts.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAlertsOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {alerts.length === 0 ? (
                    <p className="py-4 text-xs text-slate-500 text-center">
                      No deadlines within the next 30 days.
                    </p>
                  ) : (
                    <ul className="mt-2 max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {alerts.map((alert) => (
                        <li key={alert.id} className="py-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectModule(alert.module);
                              setAlertsOpen(false);
                            }}
                            className="w-full text-left hover:bg-slate-50 rounded-md p-1 transition-colors cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {alert.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {alert.source} ·{' '}
                              <span
                                className={`font-mono tabular-nums font-medium ${
                                  alert.daysLeft <= 7 ? 'text-amber-700' : 'text-slate-700'
                                }`}
                              >
                                {alert.daysLeft === 0
                                  ? 'Due today'
                                  : `${alert.daysLeft}d left (${alert.date})`}
                              </span>
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectModule('agent')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask CareerOS AI</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
