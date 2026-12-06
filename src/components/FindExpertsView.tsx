import { useState } from 'react';
import { Briefcase, FolderKanban, Network, ShieldCheck, Users } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import type { NavSection } from '../types/carbon';
import { DiscoverView } from './DiscoverView';
import { EcosystemNetwork } from './EcosystemNetwork';
import { OpportunitiesView } from './OpportunitiesView';
import { WorkspaceView } from './WorkspaceView';

interface FindExpertsViewProps {
  onNavigate: (section: NavSection, entityId?: string) => void;
  initialEntityId?: string;
}

type ExpertsTab = 'discover' | 'opportunities' | 'workspace' | 'network';

export function FindExpertsView({ onNavigate, initialEntityId }: FindExpertsViewProps) {
  const { state } = useCarbon();
  const [activeTab, setActiveTab] = useState<ExpertsTab>('discover');
  const [publishModalOpen, setPublishModalOpen] = useState(false);

  const handleNetworkNavigate = (section: NavSection, entityId?: string) => {
    if (section === 'experts') {
      if (entityId?.startsWith('collab-')) {
        setActiveTab('workspace');
      } else if (entityId?.startsWith('opp-')) {
        setActiveTab('opportunities');
      } else {
        setActiveTab('discover');
      }
      return;
    }
    onNavigate(section, entityId);
  };

  return (
    <div className="space-y-6">
      {/* Header & DIY-First Reassurance Banner */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#38BDF8]">
              Optional Support &amp; Collaboration
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              Find Experts &amp; Collaborators
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              Need help editing videos, shooting product demos, designing thumbnails, or running a
              campaign? Connect with skilled professionals or post a clear collaboration brief
              whenever you are ready.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#22D399]/30 bg-[#0B0E11] px-4 py-3 text-xs text-[#D1D5DB]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22D399]" />
          <p>
            <span className="font-semibold text-[#F3F4F6]">DIY always comes first:</span> You never
            need to hire anyone to complete CARBON’s lessons or grow your channel. Learning the
            basics yourself is always free and unblocked — hiring or collaborating is strictly
            optional.
          </p>
        </div>

        {/* Clean Segmented Sub-Navigation */}
        <div
          role="tablist"
          aria-label="Find Experts sections"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#0B0E11] p-1"
        >
          {(
            [
              { id: 'discover', label: 'Discover Experts', icon: Users },
              {
                id: 'opportunities',
                label: `Briefs & Opportunities (${state.opportunities.length})`,
                icon: Briefcase,
              },
              {
                id: 'workspace',
                label: `Active Workspace (${state.collaborations.length})`,
                icon: FolderKanban,
              },
              { id: 'network', label: 'Ecosystem Network (Optional)', icon: Network },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#22D399] text-[#0B0E11]'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tab Content */}
      {activeTab === 'discover' && (
        <DiscoverView
          initialProfileId={initialEntityId?.startsWith('prof-') ? initialEntityId : undefined}
        />
      )}

      {activeTab === 'opportunities' && (
        <OpportunitiesView
          publishModalOpen={publishModalOpen}
          onOpenPublishModal={() => setPublishModalOpen(true)}
          onClosePublishModal={() => setPublishModalOpen(false)}
        />
      )}

      {activeTab === 'workspace' && (
        <WorkspaceView
          initialCollaborationId={
            initialEntityId?.startsWith('collab-') ? initialEntityId : undefined
          }
        />
      )}

      {activeTab === 'network' && (
        <EcosystemNetwork
          onNavigate={handleNetworkNavigate}
          opportunityCount={state.opportunities.length}
          activeCollaborationCount={state.collaborations.length}
        />
      )}
    </div>
  );
}
