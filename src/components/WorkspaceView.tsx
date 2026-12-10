import React, { useEffect, useState } from 'react';
import { Calendar, Check, CheckSquare, Plus, Square } from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { computeCollaborationProgress } from '../lib/kuzavaneEngine';
import type { SocialPlatform } from '../types/kuzavane';
import { Avatar } from './Avatar';

interface WorkspaceViewProps {
  initialCollaborationId?: string;
}

export function WorkspaceView({ initialCollaborationId }: WorkspaceViewProps) {
  const { state, toggleDeliverable, advanceWorkflowStep, addCampaignResult } = useKuzavane();
  const [selectedId, setSelectedId] = useState<string>(
    initialCollaborationId ?? state.collaborations[0]?.id ?? ''
  );
  const [showLogForm, setShowLogForm] = useState(false);

  // Result logging form state
  const [resTitle, setResTitle] = useState('');
  const [resChannel, setResChannel] = useState<SocialPlatform>('YouTube');
  const [resViews, setResViews] = useState('1450');
  const [resEngagements, setResEngagements] = useState('112');
  const [resClicks, setResClicks] = useState('84');
  const [resInquiries, setResInquiries] = useState('15');
  const [resConversions, setResConversions] = useState('32');

  useEffect(() => {
    if (initialCollaborationId) {
      setSelectedId(initialCollaborationId);
    }
  }, [initialCollaborationId]);

  const collab =
    state.collaborations.find((c) => c.id === selectedId) ?? state.collaborations[0];

  if (!collab) return null;

  const owner = state.profiles.find((p) => p.id === collab.productOwnerId);
  const creator = state.profiles.find((p) => p.id === collab.contentCreatorId);
  const progress = computeCollaborationProgress(collab);

  const totalViews = collab.results.reduce((s, r) => s + r.views, 0);
  const totalClicks = collab.results.reduce((s, r) => s + r.linkClicks, 0);
  const totalInquiries = collab.results.reduce((s, r) => s + r.inquiries, 0);
  const totalConversions = collab.results.reduce((s, r) => s + r.conversions, 0);

  const handleLogResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;
    addCampaignResult(collab.id, {
      channel: resChannel,
      deliverableTitle: resTitle.trim(),
      views: Math.max(0, Number(resViews) || 0),
      meaningfulEngagements: Math.max(0, Number(resEngagements) || 0),
      linkClicks: Math.max(0, Number(resClicks) || 0),
      inquiries: Math.max(0, Number(resInquiries) || 0),
      conversions: Math.max(0, Number(resConversions) || 0),
      conversionLabel: collab.results[0]?.conversionLabel ?? 'signups',
    });
    setResTitle('');
    setShowLogForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header + Collaboration Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs font-medium text-[#22D399]">
            Collaboration Workspace · Sample active project
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[#F1F5F9]">{collab.title}</h1>
          <p className="mt-1 text-sm text-[#94A3B8] max-w-3xl">{collab.summary}</p>
        </div>

        <div
          role="group"
          aria-label="Select collaboration project"
          className="inline-flex items-center gap-1 rounded-lg border border-[#232B36] bg-[#12161C] p-1 self-start lg:self-auto"
        >
          {state.collaborations.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                item.id === collab.id
                  ? 'bg-[#171D25] text-[#22D399]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {item.productName}
            </button>
          ))}
        </div>
      </div>

      {/* Partners & Agreed Terms Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#232B36] rounded-xl border border-[#232B36] bg-[#12161C]">
        <div className="lg:col-span-4 p-5 flex items-center gap-3.5">
          {owner && (
            <Avatar src={owner.avatarUrl} name={owner.name} initials={owner.initials} />
          )}
          <div className="min-w-0">
            <div className="text-xs text-[#22D399] font-medium">Product Owner</div>
            <div className="text-sm font-semibold text-[#F1F5F9] truncate">{owner?.name}</div>
            <div className="text-xs text-[#94A3B8] truncate">
              {owner?.experienceLevel} · {owner?.location}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 flex items-center gap-3.5">
          {creator && (
            <Avatar src={creator.avatarUrl} name={creator.name} initials={creator.initials} />
          )}
          <div className="min-w-0">
            <div className="text-xs text-[#38BDF8] font-medium">Content Creator</div>
            <div className="text-sm font-semibold text-[#F1F5F9] truncate">{creator?.name}</div>
            <div className="text-xs text-[#94A3B8] truncate">
              {creator?.experienceLevel} · {creator?.location}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 p-5">
          <div className="text-xs text-[#94A3B8]">Agreed terms &amp; growth pathway</div>
          <div className="mt-1 text-xs font-medium text-[#F1F5F9]">
            {collab.compensationSummary}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
            {collab.growthPathNote}
          </p>
        </div>
      </section>

      {/* 8-Step Interactive Collaboration Workflow */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#232B36]">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              8-Stage Collaboration Workflow
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Click any step to preview or update the collaboration stage in real time.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[#22D399]">
            {progress.completedSteps} of {progress.totalSteps} stages completed
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {collab.workflow.map((step) => {
            const isCompleted = step.status === 'completed';
            const isActive = step.status === 'active';
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => advanceWorkflowStep(collab.id, step.stepNumber)}
                className={`text-left rounded-lg border p-3.5 transition-colors ${
                  isActive
                    ? 'border-[#22D399] bg-[#10241E]/60'
                    : isCompleted
                      ? 'border-[#232B36] bg-[#0B0E11]/70 hover:border-[#323D4C]'
                      : 'border-[#1E2530] bg-[#0B0E11]/40 hover:border-[#2A3442]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isActive
                        ? 'text-[#22D399]'
                        : isCompleted
                          ? 'text-[#CBD5E1]'
                          : 'text-[#64748B]'
                    }`}
                  >
                    Step {step.stepNumber}
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[#22D399]">
                        <Check className="h-3.5 w-3.5" />
                        <span>{step.completedDate ?? 'Done'}</span>
                      </span>
                    ) : isActive ? (
                      <span className="text-[#38BDF8] font-medium">In progress</span>
                    ) : (
                      <span>Upcoming</span>
                    )}
                  </span>
                </div>
                <div className="mt-2 text-sm font-semibold text-[#F1F5F9]">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{step.description}</p>
                <div className="mt-2 text-[11px] text-[#64748B]">Lead: {step.ownerAction}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Deliverables + Shared Objectives & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Agreed Deliverables Checklist */}
        <section className="lg:col-span-7 rounded-xl border border-[#232B36] bg-[#12161C] p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#232B36]">
            <div>
              <h2 className="text-base font-semibold text-[#F1F5F9]">Agreed deliverables</h2>
              <p className="text-xs text-[#94A3B8]">
                Check off completed items to update delivery reliability and Growth Index
              </p>
            </div>
            <div className="font-mono text-sm font-semibold tabular-nums text-[#22D399]">
              {progress.deliverablePct}% ({progress.completedDeliverables}/{progress.totalDeliverables})
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1C232D]">
            <div
              className="h-full rounded-full bg-[#22D399] transition-all duration-200"
              style={{ width: `${progress.deliverablePct}%` }}
            />
          </div>

          <ul className="mt-4 divide-y divide-[#232B36]">
            {collab.deliverables.map((item) => (
              <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => toggleDeliverable(collab.id, item.id)}
                  className="flex w-full items-start gap-3 text-left group"
                >
                  {item.completed ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-[#22D399] mt-0.5" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#94A3B8] mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium ${
                        item.completed ? 'text-[#94A3B8] line-through' : 'text-[#F1F5F9]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#94A3B8]">
                      {item.platform} · {item.format} · Owner: {item.owner} · Due {item.dueDate}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Shared Objectives & Content Schedule */}
        <section className="lg:col-span-5 rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">Shared objectives</h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
              {collab.sharedObjectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D399]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#232B36] pt-4">
            <div className="flex items-center gap-2 text-base font-semibold text-[#F1F5F9]">
              <Calendar className="h-4 w-4 text-[#38BDF8]" />
              <h2>Content schedule</h2>
            </div>
            <div className="mt-3 divide-y divide-[#232B36]">
              {collab.schedule.map((slot) => (
                <div key={slot.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#94A3B8]">
                      {slot.date} · {slot.platform}
                    </span>
                    <span
                      className={`font-medium ${
                        slot.status === 'Published'
                          ? 'text-[#22D399]'
                          : slot.status === 'Scheduled'
                            ? 'text-[#38BDF8]'
                            : 'text-[#F59E0B]'
                      }`}
                    >
                      {slot.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#F1F5F9]">{slot.title}</div>
                  <div className="mt-0.5 text-xs text-[#94A3B8]">{slot.objective}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recorded Performance Results + Log Outcome Form */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#232B36]">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Recorded campaign results (Sample demo metrics)
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Tracks both external content attention and concrete business outcomes per deliverable
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A3442] bg-[#171D25] px-3.5 py-2 text-xs font-medium text-[#F1F5F9] hover:bg-[#232B36] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showLogForm ? 'Hide form' : 'Log Campaign Result'}</span>
          </button>
        </div>

        {showLogForm && (
          <form
            onSubmit={handleLogResult}
            className="mt-4 rounded-lg border border-[#232B36] bg-[#0B0E11] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#94A3B8]">Deliverable title</label>
                <input
                  type="text"
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="e.g., YouTube 2-minute shopkeeper setup guide"
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-3 py-1.5 text-sm text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8]">Platform</label>
                <select
                  value={resChannel}
                  onChange={(e) => setResChannel(e.target.value as SocialPlatform)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-3 py-1.5 text-sm text-[#F1F5F9]"
                >
                  {(['YouTube', 'TikTok', 'Instagram', 'LinkedIn', 'Facebook', 'X'] as SocialPlatform[]).map(
                    (pl) => (
                      <option key={pl} value={pl}>
                        {pl}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs text-[#94A3B8]">Views</label>
                <input
                  type="number"
                  min={0}
                  value={resViews}
                  onChange={(e) => setResViews(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8]">Engagements</label>
                <input
                  type="number"
                  min={0}
                  value={resEngagements}
                  onChange={(e) => setResEngagements(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8]">Link clicks</label>
                <input
                  type="number"
                  min={0}
                  value={resClicks}
                  onChange={(e) => setResClicks(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8]">Inquiries</label>
                <input
                  type="number"
                  min={0}
                  value={resInquiries}
                  onChange={(e) => setResInquiries(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8]">Conversions</label>
                <input
                  type="number"
                  min={0}
                  value={resConversions}
                  onChange={(e) => setResConversions(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#232B36] bg-[#12161C] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#22D399] px-4 py-1.5 text-xs font-semibold text-[#0B0E11] hover:bg-[#14B881]"
              >
                Save Result Entry
              </button>
            </div>
          </form>
        )}

        {/* Summary row */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#232B36]">
          <div>
            <div className="text-xs text-[#94A3B8]">Total views (Attention)</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#CBD5E1]">
              {totalViews.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#94A3B8]">Tracked link clicks</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#38BDF8]">
              {totalClicks.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#94A3B8]">Customer inquiries</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]">
              {totalInquiries.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#94A3B8]">Verified conversions</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#22D399]">
              {totalConversions.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#232B36] text-[#94A3B8]">
                <th className="py-2.5 font-medium">Deliverable</th>
                <th className="py-2.5 font-medium">Channel</th>
                <th className="py-2.5 text-right font-medium">Views</th>
                <th className="py-2.5 text-right font-medium">Engagements</th>
                <th className="py-2.5 text-right font-medium">Clicks</th>
                <th className="py-2.5 text-right font-medium">Inquiries</th>
                <th className="py-2.5 text-right font-medium">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2530]">
              {collab.results.map((r) => (
                <tr key={r.id} className="hover:bg-[#171D25]/60">
                  <td className="py-3 font-medium text-[#F1F5F9]">
                    {r.deliverableTitle}
                    <span className="ml-2 font-mono text-[#64748B]">{r.date}</span>
                  </td>
                  <td className="py-3 text-[#38BDF8]">{r.channel}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-[#CBD5E1]">
                    {r.views.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[#CBD5E1]">
                    {r.meaningfulEngagements.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[#38BDF8]">
                    {r.linkClicks.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[#F1F5F9]">
                    {r.inquiries.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums font-semibold text-[#22D399]">
                    {r.conversions} {r.conversionLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mutual Progress Review */}
      <section className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#232B36] rounded-xl border border-[#232B36] bg-[#12161C]">
        <div className="p-5">
          <div className="text-xs font-medium text-[#22D399]">
            Product Owner progress note · {owner?.name}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
            “{collab.reviewNotes.ownerReflection}”
          </p>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-[#38BDF8]">
            Content Creator progress note · {creator?.name}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
            “{collab.reviewNotes.creatorReflection}”
          </p>
        </div>
      </section>
    </div>
  );
}
