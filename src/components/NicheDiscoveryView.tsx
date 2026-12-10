import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Info,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS, getFieldById } from '../data/fieldsData';
import { generateNicheSuggestions } from '../lib/kuzavaneEngine';
import type {
  ContentProductionPreference,
  NavSection,
  UserFieldId,
  UserMainObjective,
} from '../types/kuzavane';

interface NicheDiscoveryViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenAiNicheGuidance?: () => void;
}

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

const EVALUATION_CRITERIA = [
  {
    title: '1. Real Audience Need',
    detail: 'Does this topic solve a genuine everyday question, skill gap, or purchasing decision?',
  },
  {
    title: '2. Personal Sustainability',
    detail: 'Can you talk about or demonstrate this consistently for 6+ months without burning out?',
  },
  {
    title: '3. Topic Repeatability',
    detail: 'Can you list at least 15 distinct beginner questions or demonstrations right now?',
  },
  {
    title: '4. Local & Regional Relevance',
    detail: 'Does your local context (e.g., Uganda/East Africa pricing, language, workflows) make your angle unique?',
  },
  {
    title: '5. Realistic Earning Paths',
    detail: 'Are there concrete indirect paths (services, products, bookings, sponsorships) alongside direct payouts?',
  },
  {
    title: '6. Policy Safety',
    detail: 'Can you produce 100% original demonstrations without relying on copyrighted clips or clickbait?',
  },
];

export function NicheDiscoveryView({
  onNavigate,
  onOpenAiNicheGuidance,
}: NicheDiscoveryViewProps) {
  const { state, updateOnboardingProfile, saveSelectedNiche } = useKuzavane();

  const [selectedField, setSelectedField] = useState<UserFieldId>(
    state.onboarding.selectedField || 'technology'
  );
  const [selectedSubfield, setSelectedSubfield] = useState<string>(
    state.onboarding.selectedSubfield || ''
  );
  const [skills, setSkills] = useState(state.onboarding.skills);
  const [passions, setPassions] = useState(state.onboarding.passions);
  const [askedForHelpWith, setAskedForHelpWith] = useState(state.onboarding.askedForHelpWith);
  const [canTeach, setCanTeach] = useState(state.onboarding.canTeach);
  const [objective, setObjective] = useState<UserMainObjective>(state.onboarding.mainObjective);
  const [preference, setPreference] = useState<ContentProductionPreference>(
    state.onboarding.contentPreference
  );

  const [customTitle, setCustomTitle] = useState('');
  const [customAngle, setCustomAngle] = useState('');
  const [customAudience, setCustomAudience] = useState('');

  const activeField = getFieldById(selectedField);

  const suggestions = useMemo(
    () =>
      generateNicheSuggestions({
        selectedField,
        selectedSubfield,
        skills,
        passions,
        askedForHelpWith,
        canTeach,
        objective,
        preference,
      }),
    [selectedField, selectedSubfield, skills, passions, askedForHelpWith, canTeach, objective, preference]
  );

  const handleSaveInputs = () => {
    updateOnboardingProfile({
      selectedField,
      selectedSubfield: selectedSubfield || activeField.subfields[0],
      skills,
      passions,
      askedForHelpWith,
      canTeach,
      mainObjective: objective,
      contentPreference: preference,
    });
  };

  const handleSelectCustom = () => {
    if (!customTitle.trim()) return;
    saveSelectedNiche({
      title: customTitle.trim(),
      angle:
        customAngle.trim() ||
        'Clear, practical step-by-step content rooted in real-world experience.',
      audience: customAudience.trim() || 'Everyday learners and prospective local/online customers',
    });
    setCustomTitle('');
    setCustomAngle('');
    setCustomAudience('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="kz-section-label">GUIDED NICHE WORKSHOP</span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.04em]"
            style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', lineHeight: 1.08 }}
          >
            Discover your niche &amp; direction
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Turn the skills you already practice, the problems people ask you about, or the craft
            you love into a sustainable topic direction.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenAiNicheGuidance && (
            <button type="button" onClick={onOpenAiNicheGuidance} className="kz-btn kz-btn-sm">
              <Sparkles className="h-4 w-4" />
              <span>AI Niche Guidance</span>
            </button>
          )}
          {state.onboarding.selectedNiche && (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="kz-btn kz-btn-ghost kz-btn-sm"
            >
              Active: {state.onboarding.selectedNiche.title.slice(0, 26)}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Workshop Inputs */}
        <section className="kz-card p-5 space-y-4 lg:col-span-5 h-fit">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4" style={{ color: 'var(--primary)' }} />
            <h2 className="font-display text-base font-semibold">Your Real-World Inputs</h2>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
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
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeField.subfields.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubfield(sub)}
                    className="rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    style={{
                      borderColor: selectedSubfield === sub ? 'var(--primary)' : 'var(--line)',
                      background: selectedSubfield === sub ? 'var(--primary-soft)' : 'var(--bg)',
                      color: selectedSubfield === sub ? 'var(--primary)' : 'var(--muted)',
                    }}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                Skills, trade, or profession
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. music, software development, poultry farming, tailoring..."
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                What people ask you for help with
              </label>
              <input
                type="text"
                value={askedForHelpWith}
                onChange={(e) => setAskedForHelpWith(e.target.value)}
                placeholder="e.g. live performances, fixing laptops, budgeting, recipes..."
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                What you could teach a beginner in 5 minutes
              </label>
              <input
                type="text"
                value={canTeach}
                onChange={(e) => setCanTeach(e.target.value)}
                placeholder="e.g. setting up a shop ledger, filming cleanly on a phone..."
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                Topics or interests you enjoy
              </label>
              <input
                type="text"
                value={passions}
                onChange={(e) => setPassions(e.target.value)}
                placeholder="e.g. entertainment, local startups, design, food..."
                className="w-full h-11 rounded-xl border px-3 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                Primary Goal
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value as UserMainObjective)}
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
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                Preferred Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'face', label: 'On-camera' },
                    { id: 'faceless', label: 'Faceless' },
                    { id: 'both', label: 'Mix of both' },
                    { id: 'unsure', label: 'Not sure yet' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreference(opt.id)}
                    className="rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer"
                    style={{
                      borderColor: preference === opt.id ? 'var(--primary)' : 'var(--line)',
                      background: preference === opt.id ? 'var(--primary-soft)' : 'var(--bg)',
                      color: preference === opt.id ? 'var(--primary)' : 'var(--muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="button" onClick={handleSaveInputs} className="kz-btn kz-btn-ghost kz-btn-sm w-full">
            Save inputs to my profile
          </button>
        </section>

        {/* Right Tailored Suggestions & Reality Check */}
        <div className="space-y-6 lg:col-span-7">
          <section className="kz-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                <h2 className="font-display text-base font-semibold">
                  Suggested Niche Directions
                </h2>
              </div>
              <span className="text-xs font-mono" style={{ color: 'var(--muted)' }}>
                {suggestions.length} options
              </span>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {suggestions.map((item) => {
                const isSelected = state.onboarding.selectedNiche?.title === item.title;
                return (
                  <div
                    key={item.id}
                    className="py-4 first:pt-2 last:pb-0 space-y-2.5"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-display text-sm font-semibold">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {item.angle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          saveSelectedNiche({
                            title: item.title,
                            angle: item.angle,
                            audience: item.audience,
                          })
                        }
                        className="kz-btn kz-btn-sm shrink-0"
                        style={
                          isSelected
                            ? {
                                background: 'var(--success-soft)',
                                borderColor: 'var(--success)',
                                color: 'var(--success)',
                              }
                            : undefined
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isSelected ? 'Active' : 'Choose direction'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2" style={{ color: 'var(--muted)' }}>
                      <p>
                        <strong style={{ color: 'var(--ink)' }}>Audience:</strong> {item.audience}
                      </p>
                      <p>
                        <strong style={{ color: 'var(--ink)' }}>Format fit:</strong> {item.formatFit}
                      </p>
                    </div>

                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      <strong style={{ color: 'var(--primary)' }}>Income paths:</strong>{' '}
                      {item.earningPaths.join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Custom Direction */}
          <section className="kz-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              <h2 className="font-display text-base font-semibold">Or Define Your Own Direction</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Your niche title (e.g. Kampala Acoustic Sessions)"
                className="h-10 rounded-xl border px-3 text-xs"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
              <input
                type="text"
                value={customAudience}
                onChange={(e) => setCustomAudience(e.target.value)}
                placeholder="Who is it for? (e.g. event planners & fans)"
                className="h-10 rounded-xl border px-3 text-xs"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={customAngle}
                onChange={(e) => setCustomAngle(e.target.value)}
                placeholder="What makes your angle practical and helpful?"
                className="h-10 flex-1 rounded-xl border px-3 text-xs"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
              <button
                type="button"
                onClick={handleSelectCustom}
                disabled={!customTitle.trim()}
                className="kz-btn kz-btn-sm shrink-0"
              >
                Save custom niche
              </button>
            </div>
          </section>

          {/* 6-Point Reality Check */}
          <section className="kz-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" style={{ color: 'var(--success)' }} />
              <h2 className="font-display text-base font-semibold">6-Point Niche Reality Check</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EVALUATION_CRITERIA.map((criterion) => (
                <div key={criterion.title} className="border-t pt-3 space-y-1" style={{ borderColor: 'var(--line)' }}>
                  <p className="text-xs font-semibold">{criterion.title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {criterion.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 border-t pt-3 text-xs" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Honest note: Choosing a clear niche helps audiences understand why to follow or hire
                you, but no niche guarantees automatic views or income without consistent execution.
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
