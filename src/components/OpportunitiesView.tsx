import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, Send, ShieldCheck, X } from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { filterOpportunities, type OpportunityFilters } from '../lib/kuzavaneEngine';
import type {
  CompensationType,
  ExperienceLevel,
  Opportunity,
  SocialPlatform,
} from '../types/kuzavane';

interface OpportunitiesViewProps {
  publishModalOpen: boolean;
  onOpenPublishModal: () => void;
  onClosePublishModal: () => void;
}

const DEFAULT_FILTERS: OpportunityFilters = {
  query: '',
  compensation: 'all',
  platform: 'all',
  experienceLevel: 'all',
};

const COMP_TYPES: CompensationType[] = [
  'Paid collaboration',
  'Revenue sharing',
  'Skill exchange',
  'Learning partnership',
];
const PLATFORMS: SocialPlatform[] = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X'];
const LEVELS: ExperienceLevel[] = ['Beginner', 'Developing', 'Intermediate', 'Advanced'];

export function OpportunitiesView({
  publishModalOpen,
  onOpenPublishModal,
  onClosePublishModal,
}: OpportunitiesViewProps) {
  const { state, publishOpportunity, expressInterest } = useKuzavane();
  const [filters, setFilters] = useState<OpportunityFilters>(DEFAULT_FILTERS);
  const [applyingOpp, setApplyingOpp] = useState<Opportunity | null>(null);

  // Express interest form state
  const [applicantName, setApplicantName] = useState('Amina Namono');
  const [applicantRole, setApplicantRole] = useState('Videographer & Short-Form Creator');
  const [proposedFormat, setProposedFormat] = useState('');
  const [applicationNote, setApplicationNote] = useState('');

  // Publish opportunity form state
  const [title, setTitle] = useState('');
  const [productOrService, setProductOrService] = useState('');
  const [problemSolved, setProblemSolved] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [contentNeeded, setContentNeeded] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['TikTok', 'YouTube']);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Beginner');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [campaignObjective, setCampaignObjective] = useState('');
  const [compensationType, setCompensationType] = useState<CompensationType>('Paid collaboration');
  const [compensationDetails, setCompensationDetails] = useState('');
  const [timeline, setTimeline] = useState('3 weeks');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterOpportunities(state.opportunities, filters),
    [state.opportunities, filters]
  );

  const togglePlatformChoice = (pl: SocialPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(pl) ? prev.filter((item) => item !== pl) : [...prev, pl]
    );
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !productOrService.trim() || !problemSolved.trim() || !compensationDetails.trim()) {
      setFormError('Please fill in the title, product/service, problem solved, and explicit compensation terms.');
      return;
    }
    if (selectedPlatforms.length === 0) {
      setFormError('Select at least one preferred social platform.');
      return;
    }

    const expectedDeliverables = deliverablesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    publishOpportunity({
      title: title.trim(),
      productOrService: productOrService.trim(),
      problemSolved: problemSolved.trim(),
      targetAudience: targetAudience.trim() || 'Small businesses and early adopters',
      contentNeeded: contentNeeded.trim() || 'Practical product demonstration clips',
      preferredPlatforms: selectedPlatforms,
      experienceLevel,
      expectedDeliverables:
        expectedDeliverables.length > 0
          ? expectedDeliverables
          : ['3 short-form product walkthrough clips', 'Tracked CTA link setup'],
      campaignObjective:
        campaignObjective.trim() || 'Generate measurable product inquiries and beta signups',
      compensationType,
      compensationDetails: compensationDetails.trim(),
      timeline: timeline.trim() || '3 weeks',
    });

    setTitle('');
    setProductOrService('');
    setProblemSolved('');
    setTargetAudience('');
    setContentNeeded('');
    setDeliverablesText('');
    setCampaignObjective('');
    setCompensationDetails('');
    setFormError(null);
    onClosePublishModal();
  };

  const handleInterestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingOpp || !applicationNote.trim()) return;
    expressInterest(applyingOpp.id, {
      applicantName: applicantName.trim() || 'Creator Member',
      applicantRole: applicantRole.trim() || 'Content Creator',
      proposedFormat: proposedFormat.trim() || 'Short problem-first product demonstration',
      note: applicationNote.trim(),
    });
    setProposedFormat('');
    setApplicationNote('');
    setApplyingOpp(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F1F5F9]">Opportunities</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Structured briefs where product owners explain what they built and agree on clear terms with creators.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPublishModal}
          className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-4 py-2.5 text-sm font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Publish Opportunity</span>
        </button>
      </div>

      {/* Transparent Terms Principle Bar */}
      <div className="flex items-start gap-3 rounded-xl border border-[#232B36] bg-[#12161C] px-4 py-3.5 text-xs text-[#CBD5E1]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#22D399] mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#F1F5F9]">Fair & transparent terms required: </span>
          Unpaid work is never the default on Kuzavane. Every brief states whether it is a paid collaboration, revenue share, mutual skill exchange, or structured learning partnership before work begins.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search products, problems solved, or creators..."
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by compensation type"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#232B36] bg-[#0B0E11] p-1"
          >
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, compensation: 'all' }))}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filters.compensation === 'all'
                  ? 'bg-[#171D25] text-[#22D399]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              All terms
            </button>
            {COMP_TYPES.map((comp) => (
              <button
                key={comp}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, compensation: comp }))}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  filters.compensation === comp
                    ? 'bg-[#171D25] text-[#22D399]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by platform"
            value={filters.platform}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                platform: e.target.value as OpportunityFilters['platform'],
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by experience level"
            value={filters.experienceLevel}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                experienceLevel: e.target.value as OpportunityFilters['experienceLevel'],
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All experience levels</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          {(filters.query ||
            filters.compensation !== 'all' ||
            filters.platform !== 'all' ||
            filters.experienceLevel !== 'all') && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#171D25] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#F1F5F9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </section>

      {/* Opportunity List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#232B36] bg-[#12161C] px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-[#F1F5F9]">No matching opportunities</h2>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Adjust your filters or publish a new brief for your product or service.
          </p>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-4 rounded-lg bg-[#22D399] px-4 py-2 text-sm font-semibold text-[#0B0E11]"
          >
            Show all opportunities
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-semibold text-[#22D399]">{opp.compensationType}</span>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span className="text-[#38BDF8]">{opp.status}</span>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span className="text-[#94A3B8]">{opp.experienceLevel} level welcome</span>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span className="text-[#94A3B8]">Timeline: {opp.timeline}</span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-[#F1F5F9]">{opp.title}</h2>
                  <div className="mt-1 text-xs text-[#94A3B8]">
                    Published by {opp.ownerName} ({opp.ownerLocation}) · Platforms:{' '}
                    {opp.preferredPlatforms.join(', ')}
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setApplyingOpp(opp)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors whitespace-nowrap"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Express Interest</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#232B36] pt-4 text-sm">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Product or service</div>
                    <div className="mt-0.5 text-[#F1F5F9]">{opp.productOrService}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Problem being solved</div>
                    <p className="mt-0.5 text-[#CBD5E1] leading-relaxed">{opp.problemSolved}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Target audience</div>
                    <div className="mt-0.5 text-[#CBD5E1]">{opp.targetAudience}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Content needed &amp; deliverables</div>
                    <p className="mt-0.5 text-[#CBD5E1]">{opp.contentNeeded}</p>
                    <ul className="mt-2 space-y-1 text-xs text-[#E2E8F0]">
                      {opp.expectedDeliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Campaign objective</div>
                    <div className="mt-0.5 text-[#F1F5F9]">{opp.campaignObjective}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Agreed terms / compensation</div>
                    <div className="mt-0.5 text-[#22D399]">{opp.compensationDetails}</div>
                  </div>
                </div>
              </div>

              {opp.applications.length > 0 && (
                <div className="mt-4 border-t border-[#232B36] pt-3">
                  <div className="text-xs font-medium text-[#94A3B8]">
                    Creator expressions of interest ({opp.applications.length})
                  </div>
                  <div className="mt-2 space-y-2">
                    {opp.applications.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-lg bg-[#0B0E11] px-3.5 py-2.5 text-xs text-[#CBD5E1]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#F1F5F9]">
                            {app.applicantName} · {app.applicantRole}
                          </span>
                          <span className="font-mono text-[#94A3B8]">{app.submittedAt}</span>
                        </div>
                        <div className="mt-1 text-[#38BDF8]">Format: {app.proposedFormat}</div>
                        <p className="mt-1 text-[#CBD5E1]">{app.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Express Interest Modal */}
      {applyingOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70"
            aria-hidden="true"
            onClick={() => setApplyingOpp(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Express interest in opportunity"
            className="relative z-10 w-full max-w-lg rounded-xl border border-[#232B36] bg-[#12161C] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5F9]">Express collaboration interest</h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">{applyingOpp.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyingOpp(null)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleInterestSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Your name</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Creator focus</label>
                  <input
                    type="text"
                    required
                    value={applicantRole}
                    onChange={(e) => setApplicantRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Proposed content format or hook idea
                </label>
                <input
                  type="text"
                  required
                  value={proposedFormat}
                  onChange={(e) => setProposedFormat(e.target.value)}
                  placeholder="e.g., 45s real-customer walkthrough showing the core problem first"
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Why you want to collaborate &amp; confirm terms fit
                </label>
                <textarea
                  rows={3}
                  required
                  value={applicationNote}
                  onChange={(e) => setApplicationNote(e.target.value)}
                  placeholder="Share how you would explain this product and confirm the listed compensation arrangement works for you."
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingOpp(null)}
                  className="rounded-lg border border-[#2A3442] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#171D25]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#14B881]"
                >
                  Submit Interest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Publish Opportunity Modal */}
      {publishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70"
            aria-hidden="true"
            onClick={onClosePublishModal}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Publish a new collaboration opportunity"
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#232B36] bg-[#12161C] p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#232B36] pb-4">
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5F9]">Publish a new opportunity</h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Explain what you built, what content you need, and transparent terms for collaborators.
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePublishModal}
                aria-label="Close publish form"
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishSubmit} className="mt-4 space-y-4">
              {formError && (
                <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3.5 py-2.5 text-xs text-[#FDA4AF]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">Opportunity title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Product demo videos for small-business invoicing app"
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Product or service *</label>
                  <input
                    type="text"
                    value={productOrService}
                    onChange={(e) => setProductOrService(e.target.value)}
                    placeholder="e.g., QuickBill Mobile App"
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Target audience</label>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., Freelance designers & local clinics"
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">Problem being solved *</label>
                <textarea
                  rows={2}
                  value={problemSolved}
                  onChange={(e) => setProblemSolved(e.target.value)}
                  placeholder="Explain the real-world frustration your product solves in plain language."
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Content needed</label>
                  <input
                    type="text"
                    value={contentNeeded}
                    onChange={(e) => setContentNeeded(e.target.value)}
                    placeholder="e.g., 3 short vertical demos + 1 YouTube guide"
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Campaign objective</label>
                  <input
                    type="text"
                    value={campaignObjective}
                    onChange={(e) => setCampaignObjective(e.target.value)}
                    placeholder="e.g., Drive 80 beta registrations in 30 days"
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">Preferred platforms *</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PLATFORMS.map((pl) => {
                    const active = selectedPlatforms.includes(pl);
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => togglePlatformChoice(pl)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#22D399] bg-[#10241E] text-[#22D399]'
                            : 'border-[#232B36] bg-[#0B0E11] text-[#94A3B8] hover:text-[#F1F5F9]'
                        }`}
                      >
                        {pl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Compensation model</label>
                  <select
                    value={compensationType}
                    onChange={(e) => setCompensationType(e.target.value as CompensationType)}
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                  >
                    {COMP_TYPES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Experience level</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">Timeline</label>
                  <input
                    type="text"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Transparent compensation details *
                </label>
                <input
                  type="text"
                  value={compensationDetails}
                  onChange={(e) => setCompensationDetails(e.target.value)}
                  placeholder="e.g., $150 fixed fee split 50/50 or 15% revenue share on tracked signups"
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Expected deliverables (one per line)
                </label>
                <textarea
                  rows={2}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  placeholder={'3 vertical demo reels with captions\n1 tracked signup CTA script'}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#232B36] pt-4">
                <button
                  type="button"
                  onClick={onClosePublishModal}
                  className="rounded-lg border border-[#2A3442] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#171D25]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#14B881]"
                >
                  Publish Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
