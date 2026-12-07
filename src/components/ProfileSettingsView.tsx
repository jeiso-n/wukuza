import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Settings,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { CARBON_FIELDS, getFieldById } from '../data/fieldsData';
import { ALL_PLATFORMS, COUNTRIES } from '../data/monetizationData';
import type {
  ContentProductionPreference,
  EquipmentInventory,
  SocialPlatform,
  UserFieldId,
  UserMainObjective,
} from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';
import { CarbonLogo } from './CarbonLogo';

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
  const { state, updateOnboardingProfile, restartOnboarding, resetDemoData } = useCarbon();

  const [displayName, setDisplayName] = useState(state.onboarding.displayName);
  const [countryCode, setCountryCode] = useState(state.onboarding.countryCode);
  const [primaryPlatform, setPrimaryPlatform] = useState<SocialPlatform>(
    state.onboarding.primaryPlatform
  );
  const [addedPlatforms, setAddedPlatforms] = useState<SocialPlatform[]>(
    state.onboarding.addedPlatforms
  );
  const [mainObjective, setMainObjective] = useState<UserMainObjective>(
    state.onboarding.mainObjective
  );
  const [selectedField, setSelectedField] = useState<UserFieldId>(
    state.onboarding.selectedField || 'technology'
  );
  const [selectedSubfield, setSelectedSubfield] = useState<string>(
    state.onboarding.selectedSubfield || getFieldById(state.onboarding.selectedField).subfields[0]
  );
  const [contentPreference, setContentPreference] = useState<ContentProductionPreference>(
    state.onboarding.contentPreference
  );
  const [equipment, setEquipment] = useState<EquipmentInventory>(state.onboarding.equipment);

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
      displayName: displayName.trim() || 'CARBON Learner',
      countryCode,
      primaryPlatform,
      addedPlatforms: mergedAdded,
      selectedField,
      selectedSubfield,
      mainObjective,
      contentPreference,
      equipment,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              Personalization &amp; Prototype Controls
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              Profile &amp; Settings
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Update your country, platforms, goals, and available equipment anytime. CARBON
              automatically adapts your monetization rules and recommended tools.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-5 py-2.5 text-sm font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save changes
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Core Identity & Platform Setup */}
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#38BDF8]" />
            <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
              Country, Platforms &amp; Learning Goal
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Country (Controls Monetization Eligibility)
              </label>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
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
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">Field / Category</label>
              <select
                value={selectedField}
                onChange={(e) => {
                  const next = e.target.value as UserFieldId;
                  setSelectedField(next);
                  setSelectedSubfield(getFieldById(next).subfields[0]);
                }}
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
              >
                {CARBON_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">Focus Area</label>
              <select
                value={selectedSubfield}
                onChange={(e) => setSelectedSubfield(e.target.value)}
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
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
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1">Main Objective</label>
            <select
              value={mainObjective}
              onChange={(e) => setMainObjective(e.target.value as UserMainObjective)}
              className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
            >
              {OBJECTIVES.map((obj) => (
                <option key={obj} value={obj}>
                  {obj}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
              Primary Learning Platform
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => {
                    setPrimaryPlatform(platform);
                    if (!addedPlatforms.includes(platform)) {
                      setAddedPlatforms((prev) => [platform, ...prev]);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    primaryPlatform === platform
                      ? 'border-[#22D399] bg-[#22D399]/10 text-[#22D399]'
                      : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                  {platform}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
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
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isPrimary
                        ? 'border-[#22D399]/40 bg-[#22D399]/5 text-[#22D399] cursor-default'
                        : active
                          ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8] cursor-pointer'
                          : 'border-[#232B36] bg-[#0B0E11] text-[#6B7280] hover:text-[#F3F4F6] cursor-pointer'
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3 w-3" />}
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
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
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setContentPreference(opt.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    contentPreference === opt.id
                      ? 'border-[#22D399] bg-[#22D399]/10 text-[#22D399]'
                      : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Equipment Checklist + Demo Reset Controls */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#22D399]" />
              <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                Available Equipment &amp; Skills
              </h2>
            </div>

            <div className="space-y-2">
              {EQUIPMENT_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-3 rounded-lg border border-[#232B36] bg-[#0B0E11] p-3 cursor-pointer hover:border-[#374151]"
                >
                  <input
                    type="checkbox"
                    checked={equipment[item.key]}
                    onChange={(e) =>
                      setEquipment((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[#22D399]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#F3F4F6]">{item.label}</p>
                    <p className="text-[11px] text-[#6B7280]">{item.hint}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#9CA3AF]" />
              <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                Onboarding &amp; Demo Data Controls
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#9CA3AF]">
              All prototype edits persist locally in your browser (`localStorage`). Use these
              controls to replay the 7-step onboarding experience or restore the default Uganda
              YouTube learner demo state.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={onRevisitIntro}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#22D399]/50 bg-[#22D399]/10 px-3.5 py-2 text-xs font-semibold text-[#22D399] hover:bg-[#22D399]/20 cursor-pointer"
              >
                Revisit CARBON Introduction
              </button>
              <button
                type="button"
                onClick={onRestartOnboarding ?? restartOnboarding}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#38BDF8]/10 px-3.5 py-2 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restart onboarding
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#171C23] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] cursor-pointer"
              >
                Reset demo data
              </button>
              <a
                href="/carbon-logo.jpg"
                download="carbon-logo.jpg"
                className="inline-flex items-center gap-2 rounded-lg border border-[#232B36] bg-[#171C23] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:border-[#22D399]/60 hover:text-[#22D399]"
              >
                <CarbonLogo size={16} />
                <Download className="h-3.5 w-3.5" />
                <span>Download CARBON logo</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
