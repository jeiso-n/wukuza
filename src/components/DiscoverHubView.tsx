import { useEffect, useState } from 'react';
import { Award, Compass, Globe } from 'lucide-react';
import type { DiscoverSubTab, NavSection } from '../types/kuzavane';
import { MyPlatformsView } from './MyPlatformsView';
import { NicheDiscoveryView } from './NicheDiscoveryView';
import { SuccessStoriesView } from './SuccessStoriesView';
import { Tabs } from '../ui';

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
      <Tabs
        ariaLabel="Discover sections"
        tabs={TABS.map((tab) => ({ id: tab.id, label: tab.label }))}
        value={activeTab}
        onChange={(id) => setActiveTab(id as DiscoverSubTab)}
      />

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
