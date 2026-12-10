import { useEffect, useState } from 'react';
import { Award, Compass, Globe } from 'lucide-react';
import type { DiscoverSubTab, NavSection } from '../types/kuzavane';
import { MyPlatformsView } from './MyPlatformsView';
import { NicheDiscoveryView } from './NicheDiscoveryView';
import { SuccessStoriesView } from './SuccessStoriesView';

interface DiscoverHubViewProps {
  initialTab?: DiscoverSubTab;
  onNavigate: (section: NavSection, entityId?: string, discoverTab?: DiscoverSubTab) => void;
  onOpenAiNicheGuidance: () => void;
}

const TABS: { id: DiscoverSubTab; label: string; icon: typeof Globe }[] = [
  { id: 'platforms', label: 'Platforms & Country Rules', icon: Globe },
  { id: 'niche', label: 'Discover Your Niche', icon: Compass },
  { id: 'stories', label: 'Verified Success Stories', icon: Award },
];

export function DiscoverHubView({
  initialTab = 'platforms',
  onNavigate,
  onOpenAiNicheGuidance,
}: DiscoverHubViewProps) {
  const [activeTab, setActiveTab] = useState<DiscoverSubTab>(initialTab);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-6">
      {/* Figma Filter Pills Hub Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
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

      {activeTab === 'platforms' && <MyPlatformsView onNavigate={onNavigate} />}
      {activeTab === 'niche' && (
        <NicheDiscoveryView
          onNavigate={onNavigate}
          onOpenAiNicheGuidance={onOpenAiNicheGuidance}
        />
      )}
      {activeTab === 'stories' && <SuccessStoriesView />}
    </div>
  );
}
