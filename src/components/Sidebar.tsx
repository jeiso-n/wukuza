import {
  BarChart3,
  ChevronRight,
  Compass,
  GraduationCap,
  Home,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import type { NavSection } from '../types/kuzavane';
import { KuzavaneLogo } from './KuzavaneLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const KUZAVANE_NAV_ITEMS: { id: NavSection; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', shortLabel: 'Learn', icon: GraduationCap },
  { id: 'discover', label: 'Discover', shortLabel: 'Discover', icon: Compass },
  { id: 'connections', label: 'Connections', shortLabel: 'People', icon: Users },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'ai_coach', label: 'Viany', shortLabel: 'Viany', icon: Sparkles },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { state, learningProgress, totalXp } = useKuzavane();

  const trimmedName = state.onboarding.displayName.trim();
  const initials = trimmedName
    ? trimmedName
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'ME';

  const connectedCount = state.profiles.filter((p) => p.connected).length;

  const sidebarBody = (
    <div
      className="flex h-full flex-col border-r px-5 py-7"
      style={{ background: 'var(--sidebar)', borderColor: 'var(--line)' }}
    >
      {/* Top KV Logo + Mobile Close */}
      <div className="flex items-center justify-between px-2 pb-8">
        <button
          type="button"
          onClick={() => {
            onSelectSection('home');
            onCloseMobile();
          }}
          className="cursor-pointer focus:outline-none"
        >
          <KuzavaneLogo size={32} theme={state.theme} showWordmark />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="kz-icon-btn lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary navigation" className="flex flex-col gap-1">
        {KUZAVANE_NAV_ITEMS.map((item) => {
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
              className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-[13.5px] font-medium transition-all cursor-pointer"
              style={{
                background: active ? 'var(--surface)' : 'transparent',
                color: active ? 'var(--ink)' : 'var(--muted)',
                boxShadow: active ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <Icon
                className="h-[18px] w-[18px] shrink-0"
                style={{ color: active ? 'var(--primary)' : 'currentColor' }}
              />
              <span className="truncate">{item.label}</span>
              {item.id === 'connections' && connectedCount > 0 && (
                <span
                  className="ml-auto inline-grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold"
                  style={{ background: 'var(--primary)', color: 'var(--primary-ink)' }}
                >
                  {connectedCount}
                </span>
              )}
              {item.id === 'ai_coach' && (
                <span
                  className="ml-auto rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase"
                  style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                >
                  AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Figma Current Journey Card */}
      <div
        className="mt-auto rounded-2xl border p-4"
        style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div
          className="flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-[0.09em]"
          style={{ color: 'var(--primary)' }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Current journey</span>
        </div>
        <strong className="mt-2 block text-xs font-semibold truncate">
          {state.activePlatform} · Stage {learningProgress.currentLevel.levelNumber}
        </strong>
        <div
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
          style={{ background: 'var(--surface-2)' }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.max(6, learningProgress.completionPct)}%`, background: 'var(--lime)' }}
          />
        </div>
        <small className="mt-2 block text-[10px] font-mono tabular-nums" style={{ color: 'var(--muted)' }}>
          {learningProgress.completedLessons}/{learningProgress.totalLessons} lessons · {totalXp} XP
        </small>
      </div>

      {/* Bottom Profile Switcher */}
      <button
        type="button"
        onClick={() => {
          onSelectSection('profile');
          onCloseMobile();
        }}
        className="mt-4 flex items-center gap-2.5 px-1 pt-2 text-left cursor-pointer"
      >
        <span
          className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold"
          style={{ background: 'var(--primary)', color: 'var(--primary-ink)' }}
        >
          {initials}
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block text-xs font-semibold truncate">
            {trimmedName || 'My Profile'}
          </strong>
          <small className="block text-[10px]" style={{ color: 'var(--muted)' }}>
            Stage {learningProgress.currentLevel.levelNumber} · {learningProgress.completionPct}%
          </small>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--muted)' }} />
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-[252px] lg:shrink-0">
        <div className="fixed inset-y-0 left-0 z-20 w-[252px]">{sidebarBody}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[276px] max-w-[84vw]">{sidebarBody}</div>
        </div>
      )}

      {/* Figma Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t backdrop-blur-md lg:hidden"
        style={{
          background: 'color-mix(in srgb, var(--surface) 94%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        {KUZAVANE_NAV_ITEMS.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className="flex flex-1 flex-col items-center justify-center gap-1 py-1 text-[10px] font-medium cursor-pointer"
              style={{ color: active ? 'var(--primary)' : 'var(--muted)' }}
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
