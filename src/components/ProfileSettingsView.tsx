import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  ExternalLink,
  Globe,
  HardDrive,
  Loader2,
  LogOut,
  RefreshCw,
  Save,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS, getFieldById } from '../data/fieldsData';
import { COUNTRIES, getCountryByCode } from '../data/monetizationData';
import {
  createObsArtifact,
  fetchHuaweiArchitecture,
  fetchObsArtifacts,
  runHuaweiVerification,
  verifyObsArtifact,
  type ArchitectureReport,
  type ObsArtifactDto,
  type VerifyReport,
} from '../lib/backendClient';
import type {
  ContentProductionPreference,
  EquipmentInventory,
  ParticipationPathway,
  UserFieldId,
  UserMainObjective,
} from '../types/kuzavane';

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

export function ProfileSettingsView() {
  const {
    state,
    learningProgress,
    totalXp,
    authUser,
    syncStatus,
    backendEngine,
    lastSyncedAt,
    signIn,
    registerAccount,
    signInJudgeDemo,
    signOut,
    syncProgressToCloud,
    updateOnboardingProfile,
  } = useKuzavane();

  // Cloud auth & Huawei verification state
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [archReport, setArchReport] = useState<ArchitectureReport | null>(null);
  const [verifyReport, setVerifyReport] = useState<VerifyReport | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [obsArtifacts, setObsArtifacts] = useState<ObsArtifactDto[]>([]);
  const [obsBusy, setObsBusy] = useState(false);
  const [obsStatusMsg, setObsStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchHuaweiArchitecture().then((res) => {
      if (res.ok) setArchReport(res.data);
    });
  }, []);

  useEffect(() => {
    if (!authUser) {
      setObsArtifacts([]);
      return;
    }
    fetchObsArtifacts().then((res) => {
      if (res.ok) setObsArtifacts(res.data.artifacts);
    });
  }, [authUser]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const res =
      authTab === 'login'
        ? await signIn(authEmail, authPassword)
        : await registerAccount({
            email: authEmail,
            password: authPassword,
            displayName: authName,
          });
    setAuthBusy(false);
    if (!res.ok) setAuthError(res.message ?? 'Authentication failed.');
  };

  const handleJudgeLogin = async () => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await signInJudgeDemo();
    setAuthBusy(false);
    if (!res.ok) setAuthError(res.message ?? 'Judge demo login failed.');
  };

  const handleRunVerify = async () => {
    setVerifying(true);
    const res = await runHuaweiVerification();
    setVerifying(false);
    if (res.ok) {
      setVerifyReport(res.data);
    }
  };

  const handleArchiveObs = async () => {
    setObsBusy(true);
    setObsStatusMsg(null);
    const res = await createObsArtifact({
      artifactType: 'progress_certificate',
      title: `WUKUZA Progress Snapshot — ${state.activePlatform} (${totalXp} XP)`,
    });
    setObsBusy(false);
    if (!res.ok) {
      setObsStatusMsg(res.message);
      return;
    }
    setObsArtifacts((prev) => [res.data.artifact, ...prev]);
    setObsStatusMsg(
      `Archived ${res.data.artifact.byteSize}B (${res.data.artifact.storageBackend}) · SHA-256 ${res.data.artifact.sha256Checksum.slice(0, 14)}...`
    );
  };

  const handleVerifyObs = async (artifactId: string) => {
    const res = await verifyObsArtifact(artifactId);
    if (!res.ok) {
      setObsStatusMsg(res.message);
      return;
    }
    setObsStatusMsg(
      res.data.verified
        ? `SHA-256 VERIFIED: exact match (${res.data.computedSha256?.slice(0, 16)}...)`
        : 'SHA-256 integrity mismatch detected.'
    );
  };

  const [displayName, setDisplayName] = useState(state.onboarding.displayName);
  const [countryCode, setCountryCode] = useState(state.onboarding.countryCode);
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

  const handleSave = () => {
    updateOnboardingProfile({
      displayName: displayName.trim(),
      countryCode,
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
        </div>
      </div>

      {/* CLOUD ACCOUNT, HUAWEI openGauss SYNC & OBS ARTIFACT ARCHIVING */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="kz-card p-6 space-y-4 lg:col-span-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-base font-semibold">
                Cloud Account &amp; openGauss Sync
              </h2>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold"
              style={{
                background:
                  syncStatus === 'synced'
                    ? 'var(--success-soft)'
                    : syncStatus === 'offline'
                      ? 'var(--danger-soft)'
                      : 'var(--primary-soft)',
                color:
                  syncStatus === 'synced'
                    ? 'var(--success)'
                    : syncStatus === 'offline'
                      ? 'var(--danger)'
                      : 'var(--accent)',
              }}
            >
              {syncStatus.replace('_', ' ')}
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
            Active engine:{' '}
            <code className="font-mono font-semibold" style={{ color: 'var(--ink)' }}>
              {backendEngine ?? 'checking...'}
            </code>
            . Syncs onboarding, roadmap XP, practical assignments, manual outcomes, and Growth Index
            weights (SUM = 100 enforced).
          </p>

          {authUser ? (
            <div className="space-y-4">
              <div
                className="rounded-xl border p-4 flex flex-col gap-2 text-xs"
                style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{authUser.displayName}</span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--success)' }}>
                    Authenticated
                  </span>
                </div>
                <span style={{ color: 'var(--muted)' }}>{authUser.email}</span>
                {lastSyncedAt && (
                  <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Last synced: {new Date(lastSyncedAt).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={syncProgressToCloud} className="kz-btn kz-btn-sm">
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  onClick={handleArchiveObs}
                  disabled={obsBusy}
                  className="kz-btn kz-btn-ghost kz-btn-sm"
                >
                  {obsBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <HardDrive className="h-3.5 w-3.5" />
                  )}
                  <span>Archive OBS Snapshot</span>
                </button>
                <button type="button" onClick={signOut} className="kz-btn kz-btn-ghost kz-btn-sm">
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>

              {obsStatusMsg && (
                <p
                  className="rounded-lg border px-3 py-2 font-mono text-[11px]"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)', color: 'var(--success)' }}
                >
                  {obsStatusMsg}
                </p>
              )}

              {obsArtifacts.length > 0 && (
                <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
                  <span className="kz-section-label">Huawei OBS Verified Snapshots</span>
                  {obsArtifacts.slice(0, 3).map((art) => (
                    <div
                      key={art.id}
                      className="rounded-xl border p-3 flex items-center justify-between gap-2 text-xs"
                      style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{art.title}</p>
                        <p className="font-mono text-[10px] truncate" style={{ color: 'var(--muted)' }}>
                          {art.storageBackend} · {art.byteSize}B · {art.sha256Checksum.slice(0, 14)}...
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleVerifyObs(art.id)}
                        className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
                        style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                      >
                        Verify SHA-256
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {(['login', 'register'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAuthTab(tab)}
                    className="rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer"
                    style={{
                      borderColor: authTab === tab ? 'var(--accent)' : 'var(--line)',
                      background: authTab === tab ? 'var(--primary-soft)' : 'var(--bg)',
                      color: authTab === tab ? 'var(--accent)' : 'var(--muted)',
                    }}
                  >
                    {tab === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleJudgeLogin}
                  disabled={authBusy}
                  className="ml-auto rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer"
                  style={{ borderColor: 'var(--success)', color: 'var(--success)' }}
                >
                  Judge Demo Sign-In
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                {authTab === 'register' && (
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Display name"
                    required
                    className="w-full h-10 rounded-xl border px-3 text-xs"
                    style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                  />
                )}
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  className="w-full h-10 rounded-xl border px-3 text-xs"
                  style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                />
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password (min 8 chars)"
                  required
                  className="w-full h-10 rounded-xl border px-3 text-xs"
                  style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                />
                {authError && (
                  <p className="text-xs" style={{ color: 'var(--danger)' }}>
                    {authError}
                  </p>
                )}
                <button type="submit" disabled={authBusy} className="kz-btn kz-btn-sm">
                  {authBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{authTab === 'login' ? 'Sign in & Sync' : 'Create Account & Sync'}</span>
                </button>
              </form>
            </div>
          )}
        </section>

        {/* HUAWEI ICT COMPETITION ARCHITECTURE & LIVE SELF-VERIFICATION */}
        <section className="kz-card p-6 space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-base font-semibold">
                Huawei Backend &amp; Verification Console
              </h2>
            </div>
            <a
              href="/api/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <span>OpenAPI 3.1 (APIG)</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {archReport && (
            <div className="space-y-2">
              {archReport.components.map((comp) => (
                <div
                  key={comp.id}
                  className="rounded-xl border px-3 py-2.5 text-xs space-y-0.5"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{comp.name}</span>
                    <span
                      className="rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold"
                      style={{
                        background:
                          comp.status === 'live_connected'
                            ? 'var(--success-soft)'
                            : comp.status === 'awaiting_credentials'
                              ? 'var(--warning-soft)'
                              : 'var(--primary-soft)',
                        color:
                          comp.status === 'live_connected'
                            ? 'var(--success)'
                            : comp.status === 'awaiting_credentials'
                              ? 'var(--warning)'
                              : 'var(--accent)',
                      }}
                    >
                      {comp.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    {comp.summary}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleRunVerify}
              disabled={verifying}
              className="kz-btn kz-btn-sm"
            >
              {verifying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              <span>Run Live Backend Self-Verification</span>
            </button>
            {verifyReport && (
              <span
                className="font-mono text-[11px] font-semibold"
                style={{ color: verifyReport.allPassed ? 'var(--success)' : 'var(--danger)' }}
              >
                {verifyReport.allPassed ? 'ALL 5/5 PASSED' : 'VERIFICATION FAILED'} ·{' '}
                {verifyReport.totalDurationMs}ms
              </span>
            )}
          </div>

          {verifyReport && (
            <div className="space-y-1.5 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
              {verifyReport.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="rounded-lg border px-3 py-2 flex items-start justify-between gap-2 text-[11px]"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: chk.passed ? 'var(--success)' : 'var(--danger)' }}
                      />
                      <span>{chk.name}</span>
                    </div>
                    <p style={{ color: 'var(--muted)' }}>{chk.detail}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px]" style={{ color: 'var(--muted)' }}>
                    {chk.durationMs}ms
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
