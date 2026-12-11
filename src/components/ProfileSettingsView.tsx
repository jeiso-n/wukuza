import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  Moon,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sun,
  Wrench,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS, getFieldById } from '../data/fieldsData';
import { ALL_PLATFORMS, COUNTRIES, getCountryByCode } from '../data/monetizationData';
import type {
  ContentProductionPreference,
  EquipmentInventory,
  ParticipationPathway,
  SocialPlatform,
  UserFieldId,
  UserMainObjective,
} from '../types/kuzavane';
import { KuzavaneLogo } from './KuzavaneLogo';
import { PlatformIcon } from './PlatformIcon';

const OBJECTIVES: UserMainObjective[] = [
  'Earn directly from content',
  'Attract customers to an existing business',
  'Find clients for my skills or services',
  'Build a professional reputation',
  'Teach people what I know',
  'Showcase my products',
  'Build an audience around an interest or passion',
  'Explore opportunities before deciding',
];

const EQUIPMENT_LABELS: { key: keyof EquipmentInventory; label: string; hint: string }[] = [
  { key: 'smartphone', label: 'Smartphone', hint: 'Enough to film, edit, and upload starter content' },
  { key: 'uploadInternet', label: 'Reliable upload internet', hint: 'Mobile data or Wi-Fi for publishing' },
  { key: 'computer', label: 'Laptop or desktop computer', hint: 'Enables OBS Studio, Audacity, DaVinci Resolve' },
  { key: 'microphone', label: 'External microphone', hint: 'Helpful later, optional at the start' },
  { key: 'lighting', label: 'Dedicated lighting', hint: 'Window daylight works great for free' },
  { key: 'camera', label: 'Standalone camera', hint: 'Completely optional for beginners' },
  { key: 'canEditVideos', label: 'Already know basic video editing', hint: 'Skip absolute editing basics if checked' },
  { key: 'canDesignGraphics', label: 'Already know basic graphic design', hint: 'Thumbnails, slides, and banners' },
];

interface ProfileSettingsViewProps {
  onRevisitIntro: () => void;
  onRestartOnboarding?: () => void;
}

export function ProfileSettingsView({
  onRevisitIntro,
  onRestartOnboarding,
}: ProfileSettingsViewProps) {
  const {
    state,
    learningProgress,
    totalXp,
    toggleTheme,
    updateOnboardingProfile,
    restartOnboarding,
    resetDemoData,
  } = useKuzavane();

  const [displayName, setDisplayName] = useState(state.onboarding.displayName);
  const [countryCode, setCountryCode] = useState(state.onboarding.countryCode);
  const [primaryPlatform, setPrimaryPlatform] = useState<SocialPlatform>(
    state.onboarding.primaryPlatform
  );
  const [addedPlatforms, setAddedPlatforms] = useState<SocialPlatform[]>(
    state.onboarding.addedPlatforms
  );
  const [selectedField, setSelectedField] = useState<UserFieldId>(
    state.onboarding.selectedField || 'technology'
  );
  const [selectedSubfield, setSelectedSubfield] = useState<string>(
    state.onboarding.selectedSubfield || getFieldById(state.onboarding.selectedField).subfields[0]
  );
  const [mainObjective, setMainObjective] = useState<UserMainObjective>(
    state.onboarding.mainObjective
  );
  const [participationPathway, setParticipationPathway] = useState<ParticipationPathway>(
    state.onboarding.participationPathway || 'create'
  );
  const [contentPreference, setContentPreference] = useState<ContentProductionPreference>(
    state.onboarding.contentPreference
  );
  const [equipment, setEquipment] = useState<EquipmentInventory>(state.onboarding.equipment);

  const country = getCountryByCode(countryCode);
  const field = getFieldById(selectedField);
  const trimmedName = displayName.trim();
  const initials = trimmedName
    ? trimmedName
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'ME';

  const skillTags = (state.onboarding.skills || field.label)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);

  const toggleAddedPlatform = (platform: SocialPlatform) => {
    if (platform === primaryPlatform) return;
    setAddedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleSave = () => {
    const mergedAdded = addedPlatforms.includes(primaryPlatform)
      ? addedPlatforms
      : [primaryPlatform, ...addedPlatforms];
    updateOnboardingProfile({
      displayName: displayName.trim(),
      countryCode,
      primaryPlatform,
      addedPlatforms: mergedAdded,
      selectedField,
      selectedSubfield,
      mainObjective,
      participationPathway,
      contentPreference,
      equipment,
    });
  };

  return (
    <div className="space-y-6">
      {/* FIGMA PROFILE HERO */}
      <section className="kz-card overflow-hidden">
        <div className="kz-profile-cover h-32" />
        <div className="px-6 pb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <span
              className="-mt-10 inline-grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 font-display text-2xl font-bold"
              style={{
                background: 'var(--primary)',
                color: 'var(--primary-ink)',
                borderColor: 'var(--surface)',
              }}
            >
              {initials}
            </span>
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-semibold">
                {trimmedName || 'My Profile'}
              </h1>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {field.label} · {selectedSubfield} · {mainObjective}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />
                  {country.name}
                </span>
                <span>·</span>
                <span>{state.activePlatform} ({learningProgress.completionPct}%)</span>
                <span>·</span>
                <span className="font-mono font-semibold" style={{ color: 'var(--primary)' }}>
                  {totalXp} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={toggleTheme} className="kz-btn kz-btn-ghost kz-btn-sm">
              {state.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{state.theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button type="button" onClick={handleSave} className="kz-btn kz-btn-sm">
              <Save className="h-4 w-4" />
              <span>Save profile</span>
            </button>
          </div>
        </div>

        {skillTags.length > 0 && (
          <div className="border-t px-6 py-4 flex flex-wrap gap-2" style={{ borderColor: 'var(--line)' }}>
            {skillTags.map((tag, idx) => (
              <span
                key={tag}
                className="rounded-full border px-3 py-1 text-xs font-medium"
                style={
                  idx < 2
                    ? {
                        background: 'var(--primary-soft)',
                        borderColor: 'var(--primary)',
                        color: 'var(--primary)',
                      }
                    : { borderColor: 'var(--line)', color: 'var(--muted)' }
                }
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Core Personalization Settings */}
        <section className="kz-card p-6 space-y-5 lg:col-span-7">
          <span className="kz-section-label">PERSONALIZATION &amp; LEARNING SETTINGS</span>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-11 rounded-xl border px-3.5 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                Country (Monetization Eligibility)
              </label>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} {c.hasVerifiedData ? '(Verified)' : '(Needs verification)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                Field / Category
              </label>
              <select
                value={selectedField}
                onChange={(e) => {
                  const next = e.target.value as UserFieldId;
                  setSelectedField(next);
                  setSelectedSubfield(getFieldById(next).subfields[0]);
                }}
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                {KUZAVANE_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                Focus Area
              </label>
              <select
                value={selectedSubfield}
                onChange={(e) => setSelectedSubfield(e.target.value)}
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                {getFieldById(selectedField).subfields.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
              Main Objective
            </label>
            <select
              value={mainObjective}
              onChange={(e) => setMainObjective(e.target.value as UserMainObjective)}
              className="w-full h-11 rounded-xl border px-3 text-sm"
              style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              {OBJECTIVES.map((obj) => (
                <option key={obj} value={obj}>
                  {obj}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--muted)' }}>
              Primary Learning Platform
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((platform) => {
                const active = primaryPlatform === platform;
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => {
                      setPrimaryPlatform(platform);
                      if (!addedPlatforms.includes(platform)) {
                        setAddedPlatforms((prev) => [platform, ...prev]);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--primary)' : 'var(--line)',
                      background: active ? 'var(--primary-soft)' : 'var(--bg)',
                      color: active ? 'var(--primary)' : 'var(--muted)',
                    }}
                  >
                    <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                    <span>{platform}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--muted)' }}>
              Secondary Platforms in Your Dashboard
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((platform) => {
                const isPrimary = platform === primaryPlatform;
                const active = addedPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    disabled={isPrimary}
                    onClick={() => toggleAddedPlatform(platform)}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60 disabled:cursor-default"
                    style={{
                      borderColor: active ? 'var(--primary)' : 'var(--line)',
                      background: active ? 'var(--primary-soft)' : 'var(--bg)',
                      color: active ? 'var(--primary)' : 'var(--muted)',
                    }}
                  >
                    {active && <CheckCircle2 className="h-3 w-3" />}
                    <span>{platform}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--muted)' }}>
              Participation Pathway
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'create', label: 'Create yourself' },
                  { id: 'commission', label: 'Work with a creator' },
                  { id: 'coordinate', label: 'Manage & coordinate creators' },
                ] as const
              ).map((opt) => {
                const active = participationPathway === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setParticipationPathway(opt.id)}
                    className="rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--primary)' : 'var(--line)',
                      background: active ? 'var(--primary-soft)' : 'var(--bg)',
                      color: active ? 'var(--primary)' : 'var(--muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {participationPathway === 'create' && (
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--muted)' }}>
                Face vs. Faceless Production Preference
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { id: 'face', label: 'On-camera' },
                    { id: 'faceless', label: 'Faceless' },
                    { id: 'both', label: 'Mix of both' },
                    { id: 'unsure', label: 'Deciding' },
                  ] as const
                ).map((opt) => {
                  const active = contentPreference === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setContentPreference(opt.id)}
                      className="rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer"
                      style={{
                        borderColor: active ? 'var(--primary)' : 'var(--line)',
                        background: active ? 'var(--primary-soft)' : 'var(--bg)',
                        color: active ? 'var(--primary)' : 'var(--muted)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right: Equipment & Prototype Controls */}
        <div className="space-y-6 lg:col-span-5">
          <section className="kz-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              <h2 className="font-display text-base font-semibold">Available Equipment &amp; Skills</h2>
            </div>

            <div className="space-y-2">
              {EQUIPMENT_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-3 rounded-xl border p-3 cursor-pointer"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                >
                  <input
                    type="checkbox"
                    checked={equipment[item.key]}
                    onChange={(e) =>
                      setEquipment((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded"
                  />
                  <div>
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                      {item.hint}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className="kz-card p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              <h2 className="font-display text-base font-semibold">Brand &amp; Session Controls</h2>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              Your progress persists locally in <code className="font-mono">kuzavane_state_v1</code>{' '}
              (migrated safely from legacy storage). Replay onboarding or reset demo data anytime.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={onRevisitIntro} className="kz-btn kz-btn-ghost kz-btn-sm">
                Revisit Welcome
              </button>
              <button
                type="button"
                onClick={onRestartOnboarding ?? restartOnboarding}
                className="kz-btn kz-btn-ghost kz-btn-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart onboarding</span>
              </button>
              <button type="button" onClick={resetDemoData} className="kz-btn kz-btn-ghost kz-btn-sm">
                Reset demo data
              </button>
              <a
                href="/kuzavane-logo.jpg"
                download="kuzavane-logo.jpg"
                className="kz-btn kz-btn-ghost kz-btn-sm"
              >
                <KuzavaneLogo size={18} theme={state.theme} />
                <Download className="h-3.5 w-3.5" />
                <span>Download KV Logo</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
