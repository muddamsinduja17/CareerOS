/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AgentModule } from './components/AgentModule';
import { AuthScreen } from './components/AuthScreen';
import { BuildModule } from './components/BuildModule';
import { DashboardModule } from './components/DashboardModule';
import { DiscoverModule } from './components/DiscoverModule';
import { IdentityModule } from './components/IdentityModule';
import { InternshipsModule } from './components/InternshipsModule';
import { LayoutShell } from './components/LayoutShell';
import { LearnModule } from './components/LearnModule';
import { OpportunitiesModule } from './components/OpportunitiesModule';
import { RoadmapModule } from './components/RoadmapModule';
import { SetupGuideModal } from './components/SetupGuideModal';
import type { CareerWorkspace, ModuleId, StudentProfile } from './types/career';
import { loginStudent, saveWorkspace } from './utils/api';
import { calculateReadinessScore, getUpcomingDeadlines } from './utils/readiness';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<CareerWorkspace | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);

  const handleSignIn = async (profile: Partial<StudentProfile>) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await loginStudent(profile);
      setToken(res.token);
      setWorkspace(res.workspace);
      setActiveModule('dashboard');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setWorkspace(null);
    setActiveModule('dashboard');
    setSyncError(null);
  };

  const handleUpdateWorkspace = async (next: CareerWorkspace) => {
    if (!token) return;
    setWorkspace(next);
    setSaving(true);
    setSyncError(null);
    try {
      const res = await saveWorkspace(token, next);
      setWorkspace(res.workspace);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  if (!token || !workspace) {
    return (
      <>
        <AuthScreen
          onSignIn={handleSignIn}
          loading={authLoading}
          error={authError}
          onOpenSetupGuide={() => setSetupOpen(true)}
        />
        <SetupGuideModal open={setupOpen} onClose={() => setSetupOpen(false)} />
      </>
    );
  }

  const readiness = calculateReadinessScore(workspace);
  const alerts = getUpcomingDeadlines(workspace);

  return (
    <>
      <LayoutShell
        profile={workspace.profile}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        onLogout={handleLogout}
        onOpenSetupGuide={() => setSetupOpen(true)}
        readinessScore={readiness.totalScore}
        alerts={alerts}
        saving={saving}
      >
        {syncError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {syncError}
          </div>
        )}

        {activeModule === 'dashboard' && (
          <DashboardModule
            workspace={workspace}
            onUpdateWorkspace={handleUpdateWorkspace}
            onNavigate={setActiveModule}
          />
        )}
        {activeModule === 'discover' && (
          <DiscoverModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
            onNavigate={setActiveModule}
          />
        )}
        {activeModule === 'roadmap' && (
          <RoadmapModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'learn' && (
          <LearnModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'build' && (
          <BuildModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'opportunities' && (
          <OpportunitiesModule
            workspace={workspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'identity' && (
          <IdentityModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'internships' && (
          <InternshipsModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
          />
        )}
        {activeModule === 'agent' && (
          <AgentModule
            token={token}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onUpdateWorkspace={handleUpdateWorkspace}
            onNavigate={setActiveModule}
          />
        )}
      </LayoutShell>

      <SetupGuideModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </>
  );
}
