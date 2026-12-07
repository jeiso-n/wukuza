import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Info,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { CARBON_FIELDS, getFieldById } from '../data/fieldsData';
import { generateNicheSuggestions } from '../lib/carbonEngine';
import type { ContentProductionPreference, NavSection, UserFieldId, UserMainObjective } from '../types/carbon';

interface NicheDiscoveryViewProps {
  onNavigate: (section: NavSection) => void;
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
    detail: 'Can you talk about or demonstrate this topic consistently for 6+ months without burning out?',
  },
  {
    title: '3. Topic Repeatability',
    detail: 'Can you list at least 15 distinct beginner questions or demonstrations right now?',
  },
  {
    title: '4. Local & Regional Relevance',
    detail: 'Does your local context (e.g. Uganda/East Africa pricing, language, workflows) make your angle uniquely useful?',
  },
  {
    title: '5. Realistic Earning Paths',
    detail: 'Are there concrete indirect paths (services, products, workshops, sponsorships) alongside any direct platform payouts?',
  },
  {
    title: '6. Policy Safety',
    detail: 'Can you produce 100% original demonstrations without relying on copyrighted clips or clickbait?',
  },
];

export function NicheDiscoveryView({ onNavigate }: NicheDiscoveryViewProps) {
  const { state, updateOnboardingProfile, saveSelectedNiche } = useCarbon();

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
      {/* Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#38BDF8]">
              Guided Niche Workshop
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              Discover Your Niche &amp; Content Direction
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              You do not need to invent a fake online persona. Turn the skills you already have, the
              problems people ask you about, or the work you do every day into a sustainable topic
              direction.
            </p>
          </div>

          {state.onboarding.selectedNiche && (
            <div className="rounded-lg border border-[#22D399]/35 bg-[#0B0E11] px-4 py-3 max-w-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#22D399]">
                Active Direction Saved
              </p>
              <p className="mt-1 text-sm font-semibold text-[#F3F4F6]">
                {state.onboarding.selectedNiche.title}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('my_growth')}
                className="mt-1.5 text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
              >
                View on My Growth →
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Workshop Inputs (5 cols) */}
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4 lg:col-span-5 h-fit">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#22D399]" />
            <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
              Your Real-World Inputs
            </h2>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Field / Category
              </label>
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
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeField.subfields.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubfield(sub)}
                    className={`rounded-md border px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                      selectedSubfield === sub
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#F3F4F6]'
                        : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                What skills, trade, or profession do you already practice?
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. software development, poultry farming, tailoring, accounting..."
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                What do friends, coworkers, or customers often ask you for help with?
              </label>
              <input
                type="text"
                value={askedForHelpWith}
                onChange={(e) => setAskedForHelpWith(e.target.value)}
                placeholder="e.g. fixing laptops, choosing crops, budgeting, cooking affordable meals..."
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                What could you teach a complete beginner in 5 minutes?
              </label>
              <input
                type="text"
                value={canTeach}
                onChange={(e) => setCanTeach(e.target.value)}
                placeholder="e.g. setting up a simple shop ledger, filming cleanly on a phone..."
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Topics or interests you genuinely enjoy exploring
              </label>
              <input
                type="text"
                value={passions}
                onChange={(e) => setPassions(e.target.value)}
                placeholder="e.g. local entrepreneurship, design, practical tech, food..."
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Primary Goal
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value as UserMainObjective)}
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
                Preferred Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'face', label: 'On-camera (Face)' },
                    { id: 'faceless', label: 'Faceless content' },
                    { id: 'both', label: 'Mix of both' },
                    { id: 'unsure', label: 'Not sure yet' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreference(opt.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      preference === opt.id
                        ? 'border-[#22D399] bg-[#22D399]/10 text-[#22D399]'
                        : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveInputs}
            className="w-full rounded-lg border border-[#232B36] bg-[#171C23] px-4 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-[#22D399] hover:text-[#22D399] cursor-pointer"
          >
            Save inputs to my profile
          </button>
        </section>

        {/* Right Tailored Suggestions & 6-Point Evaluation Criteria (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#22D399]" />
                <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Suggested Niche Directions Based on Your Inputs
                </h2>
              </div>
              <span className="text-xs text-[#6B7280]">{suggestions.length} options</span>
            </div>

            <div className="divide-y divide-[#232B36] border-t border-[#232B36]">
              {suggestions.map((item) => {
                const isSelected = state.onboarding.selectedNiche?.title === item.title;
                return (
                  <div key={item.id} className="py-4 first:pt-4 last:pb-0 space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#F3F4F6]">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#D1D5DB]">{item.angle}</p>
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
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border border-[#22D399]/50 bg-[#22D399]/10 text-[#22D399]'
                            : 'bg-[#22D399] text-[#0B0E11] hover:bg-[#1EC18B]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isSelected ? 'Active direction' : 'Set as my direction'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 text-xs text-[#9CA3AF] sm:grid-cols-2">
                      <p>
                        <span className="font-medium text-[#F3F4F6]">Audience:</span> {item.audience}
                      </p>
                      <p>
                        <span className="font-medium text-[#F3F4F6]">Format fit:</span>{' '}
                        {item.formatFit}
                      </p>
                    </div>

                    <p className="text-xs text-[#9CA3AF]">
                      <span className="font-medium text-[#38BDF8]">Possible income paths:</span>{' '}
                      {item.earningPaths.join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Write Your Own Custom Direction */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#38BDF8]" />
              <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                Or Define Your Own Custom Direction
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Your niche title (e.g. Kampala Solar Repair Tips)"
                className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
              <input
                type="text"
                value={customAudience}
                onChange={(e) => setCustomAudience(e.target.value)}
                placeholder="Who is it for? (e.g. rural homeowners & shops)"
                className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={customAngle}
                onChange={(e) => setCustomAngle(e.target.value)}
                placeholder="What makes your angle practical and helpful?"
                className="flex-1 rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSelectCustom}
                disabled={!customTitle.trim()}
                className="rounded-lg border border-[#38BDF8] bg-[#38BDF8]/10 px-4 py-2 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Save custom niche
              </button>
            </div>
          </section>

          {/* 6-Point Honest Niche Evaluation Framework */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#22D399]" />
              <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                6-Point Niche Reality Check
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EVALUATION_CRITERIA.map((criterion) => (
                <div
                  key={criterion.title}
                  className="border-t border-[#232B36] pt-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-[#F3F4F6]">{criterion.title}</p>
                  <p className="text-xs leading-relaxed text-[#9CA3AF]">{criterion.detail}</p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 border-t border-[#232B36] pt-3 text-xs text-[#6B7280]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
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
