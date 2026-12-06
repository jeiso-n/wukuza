import {
  Award,
  BarChart3,
  BookOpen,
  Compass,
  Globe,
  RotateCcw,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { getCountryByCode } from '../data/monetizationData';
import type { NavSection } from '../types/carbon';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenOnboarding?: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Compass; subtitle?: string }[] = [
  { id: 'my_growth', label: 'My Growth', icon: TrendingUp },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'niche', label: 'Discover Your Niche', icon: Sparkles },
  { id: 'stories', label: 'Success Stories', icon: Award },
  { id: 'platforms', label: 'My Platforms', icon: Globe },
  { id: 'analytics', label: 'Progress & Analytics', icon: BarChart3 },
  { id: 'experts', label: 'Find Experts', icon: Users },
  { id: 'settings', label: 'Profile & Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  onOpenOnboarding,
}: SidebarProps) {
  const { state, learningProgress, restartOnboarding, resetDemoData } = useCarbon();
  const country = getCountryByCode(state.onboarding.countryCode);

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#10141A] border-r border-[#232B36]">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#232B36]">
          <button
            type="button"
            onClick={() => {
              onSelectSection('my_growth');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="12,2 21,7 21,17 12,22 3,17 3,7"
                stroke="#22D399"
                strokeWidth="1.75"
                fill="#10241E"
              />
              <circle cx="12" cy="12" r="3" fill="#22D399" />
              <line x1="12" y1="5" x2="12" y2="9" stroke="#38BDF8" strokeWidth="1.4" />
              <line x1="14.5" y1="13.5" x2="18.2" y2="15.5" stroke="#38BDF8" strokeWidth="1.4" />
              <line x1="9.5" y1="13.5" x2="5.8" y2="15.5" stroke="#22D399" strokeWidth="1.4" />
            </svg>
            <div>
              <span className="block font-display text-base font-bold tracking-[0.08em] text-[#F1F5F9] whitespace-nowrap leading-none">
                CARBON
              </span>
              <span className="mt-0.5 block text-[10px] text-[#6B7280] whitespace-nowrap">
                Build · Show · Grow
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9] lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 8-Item Education-First Navigation */}
        <nav aria-label="Primary navigation" className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171D25] text-[#22D399]'
                    : 'text-[#94A3B8] hover:bg-[#151B23] hover:text-[#F1F5F9]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Learner Context & Quick Reset */}
      <div className="border-t border-[#232B36] p-4 space-y-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#F1F5F9] truncate">
            {state.onboarding.displayName || 'CARBON Learner'}
          </div>
          <div className="text-xs text-[#94A3B8]">
            {country.name} · {state.activePlatform}
          </div>
          <div className="font-mono text-[11px] tabular-nums text-[#22D399]">
            Level {learningProgress.currentLevel.levelNumber}/{learningProgress.levels.length} ·{' '}
            {learningProgress.completionPct}% complete
          </div>
        </div>

        <div className="border-t border-[#232B36] pt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (onOpenOnboarding) {
                onOpenOnboarding();
              } else {
                restartOnboarding();
              }
              onCloseMobile();
            }}
            className="text-xs font-medium text-[#38BDF8] hover:underline whitespace-nowrap cursor-pointer"
          >
            Onboarding
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#CBD5E1] hover:bg-[#171D25] hover:text-[#F1F5F9] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset demo</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{content}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-68 max-w-[82vw] h-full">{content}</div>
        </div>
      )}
    </>
  );
}
