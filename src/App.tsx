import { useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { CarbonProvider, useCarbon } from './context/CarbonContext';
import { AnalyticsView } from './components/AnalyticsView';
import { DiscoverView } from './components/DiscoverView';
import { LearningHubView } from './components/LearningHubView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { OverviewView } from './components/OverviewView';
import { ProgressionView } from './components/ProgressionView';
import { Sidebar } from './components/Sidebar';
import { WorkspaceView } from './components/WorkspaceView';
import type { NavSection } from './types/carbon';

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Overview',
  discover: 'Discover Collaborators',
  opportunities: 'Opportunities',
  workspace: 'Collaboration Workspace',
  learning: 'Learning Hub',
  analytics: 'Analytics & Growth',
  progression: 'Levels & Progression',
};

function CarbonShell() {
  const { toast, dismissToast } = useCarbon();
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [focusedProfileId, setFocusedProfileId] = useState<string | undefined>(undefined);
  const [focusedCollabId, setFocusedCollabId] = useState<string | undefined>(undefined);

  const handleNavigate = (section: NavSection, entityId?: string) => {
    setActiveSection(section);
    if (section === 'discover') {
      setFocusedProfileId(entityId);
    } else if (section === 'workspace') {
      setFocusedCollabId(entityId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPublish = () => {
    setActiveSection('opportunities');
    setPublishModalOpen(true);
  };

  return (
    <div className="min-h-screen flex bg-[#0B0E11] text-[#F1F5F9]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean single-row Top Bar adhering to SaaS Top Bar Contract */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-6 border-b border-[#232B36] bg-[#0B0E11]/95 backdrop-blur px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9] lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-[#94A3B8] hidden sm:inline whitespace-nowrap">
                CARBON
              </span>
              <span className="text-[#475569] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#F1F5F9] truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenPublish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-3.5 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Publish Opportunity</span>
          </button>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'overview' && (
            <OverviewView
              onNavigate={handleNavigate}
              onOpenPublishModal={handleOpenPublish}
            />
          )}
          {activeSection === 'discover' && (
            <DiscoverView initialProfileId={focusedProfileId} />
          )}
          {activeSection === 'opportunities' && (
            <OpportunitiesView
              publishModalOpen={publishModalOpen}
              onOpenPublishModal={() => setPublishModalOpen(true)}
              onClosePublishModal={() => setPublishModalOpen(false)}
            />
          )}
          {activeSection === 'workspace' && (
            <WorkspaceView initialCollaborationId={focusedCollabId} />
          )}
          {activeSection === 'learning' && <LearningHubView />}
          {activeSection === 'analytics' && <AnalyticsView />}
          {activeSection === 'progression' && (
            <ProgressionView onNavigate={handleNavigate} />
          )}
        </main>

        <footer className="border-t border-[#232B36] px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>CARBON — Build it. Show it. Grow it. · Huawei ICT Competition Prototype</span>
          <span>Sample demo dataset · Huawei openGauss SQL schema ready for Milestone 2</span>
        </footer>
      </div>

      {/* Non-blocking Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-[#22D399]/40 bg-[#12161C] px-4 py-3 text-xs font-medium text-[#F1F5F9] shadow-lg"
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#94A3B8] hover:text-[#F1F5F9]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CarbonProvider>
      <CarbonShell />
    </CarbonProvider>
  );
}
