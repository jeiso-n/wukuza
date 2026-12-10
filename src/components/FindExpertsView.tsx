import { useEffect, useState } from 'react';
import { Briefcase, FolderKanban, Network, ShieldCheck, Users } from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { getFieldById } from '../data/fieldsData';
import type { ConnectionsSubTab, NavSection } from '../types/kuzavane';
import { Avatar } from './Avatar';
import { DiscoverView } from './DiscoverView';
import { EcosystemNetwork } from './EcosystemNetwork';
import { OpportunitiesView } from './OpportunitiesView';
import { WorkspaceView } from './WorkspaceView';

interface FindExpertsViewProps {
  onNavigate: (section: NavSection, entityId?: string) => void;
  initialEntityId?: string;
}

export function FindExpertsView({ onNavigate, initialEntityId }: FindExpertsViewProps) {
  const { state } = useKuzavane();
  const [activeTab, setActiveTab] = useState<ConnectionsSubTab>('experts');
  const [publishModalOpen, setPublishModalOpen] = useState(false);

  const field = getFieldById(state.onboarding.selectedField);

  useEffect(() => {
    if (!initialEntityId) return;
    if (initialEntityId.startsWith('collab-')) setActiveTab('workspace');
    else if (initialEntityId.startsWith('opp-')) setActiveTab('opportunities');
    else setActiveTab('experts');
  }, [initialEntityId]);

  const handleNetworkNavigate = (section: NavSection, entityId?: string) => {
    if (section === 'connections') {
      if (entityId?.startsWith('collab-')) setActiveTab('workspace');
      else if (entityId?.startsWith('opp-')) setActiveTab('opportunities');
      else setActiveTab('experts');
      return;
    }
    onNavigate(section, entityId);
  };

  const initials = (state.onboarding.displayName || 'KL')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Figma Editorial Connections Intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="kz-section-label">CONNECTIONS · OPTIONAL COLLABORATION</span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.045em]"
            style={{ fontSize: 'clamp(30px, 3.8vw, 46px)', lineHeight: 1.08 }}
          >
            Find people with shared momentum
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Not a noisy feed—a purposeful network connecting skilled builders, entertainers, and
            small businesses with editors, videographers, and creators.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('opportunities');
            setPublishModalOpen(true);
          }}
          className="kz-btn kz-btn-sm self-start sm:self-auto"
        >
          <Briefcase className="h-4 w-4" />
          <span>Post collaboration brief</span>
        </button>
      </div>

      {/* Figma Indigo Connection Banner */}
      <section className="kz-connection-banner p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">
            CURATED FOR {field.label.toUpperCase()}
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-medium text-white">
            People who could move your ideas forward
          </h2>
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
            Learning DIY basics is always free and unblocked. Collaborate with editors, designers,
            or creators whenever you want to scale faster or prefer not to film alone.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className="inline-grid h-14 w-14 place-items-center rounded-full border-2 border-white/40 font-display text-sm font-bold text-white"
            style={{ background: 'rgba(255,255,255,0.16)' }}
          >
            {initials}
          </span>
          <span className="w-12 border-t border-dashed border-white/45" aria-hidden="true" />
          <div className="flex -space-x-2.5">
            {state.profiles.slice(1, 4).map((p) => (
              <Avatar
                key={p.id}
                name={p.name}
                initials={p.initials}
                avatarUrl={p.avatarUrl}
                size="sm"
              />
            ))}
          </div>
        </div>
      </section>

      {/* DIY-First Reassurance + Segmented Tabs */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Connections sections" className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'experts', label: `People & Experts (${state.profiles.length})`, icon: Users },
              {
                id: 'opportunities',
                label: `Opportunities (${state.opportunities.length})`,
                icon: Briefcase,
              },
              {
                id: 'workspace',
                label: `Active Workspace (${state.collaborations.length})`,
                icon: FolderKanban,
              },
              { id: 'network', label: 'Ecosystem Network', icon: Network },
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
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer"
                style={{
                  borderColor: active ? 'var(--ink)' : 'var(--line)',
                  background: active ? 'var(--ink)' : 'var(--surface)',
                  color: active ? 'var(--bg)' : 'var(--muted)',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
          <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
          <span>DIY always comes first · Hiring is optional</span>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'experts' && (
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
