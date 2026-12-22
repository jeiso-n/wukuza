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
          <div className="text-xs font-medium text-[var(--primary)]">
            Collaboration Workspace · Sample active project
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--ink)]">{collab.title}</h1>
          <p className="mt-1 text-sm text-[var(--muted)] max-w-3xl">{collab.summary}</p>
        </div>

        <div
          role="group"
          aria-label="Select collaboration project"
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-1 self-start lg:self-auto"
        >
          {state.collaborations.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                item.id === collab.id
                  ? 'bg-[var(--surface-2)] text-[var(--primary)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {item.productName}
            </button>
          ))}
        </div>
      </div>

      {/* Partners & Agreed Terms Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="lg:col-span-4 p-5 flex items-center gap-3.5">
          {owner && (
            <Avatar src={owner.avatarUrl} name={owner.name} initials={owner.initials} />
          )}
          <div className="min-w-0">
            <div className="text-xs text-[var(--primary)] font-medium">Product Owner</div>
            <div className="text-sm font-semibold text-[var(--ink)] truncate">{owner?.name}</div>
            <div className="text-xs text-[var(--muted)] truncate">
              {owner?.experienceLevel} · {owner?.location}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 p-5 flex items-center gap-3.5">
          {creator && (
            <Avatar src={creator.avatarUrl} name={creator.name} initials={creator.initials} />
          )}
          <div className="min-w-0">
            <div className="text-xs text-[var(--coral)] font-medium">Content Creator</div>
            <div className="text-sm font-semibold text-[var(--ink)] truncate">{creator?.name}</div>
            <div className="text-xs text-[var(--muted)] truncate">
              {creator?.experienceLevel} · {creator?.location}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 p-5">
          <div className="text-xs text-[var(--muted)]">Agreed terms &amp; growth pathway</div>
          <div className="mt-1 text-xs font-medium text-[var(--ink)]">
            {collab.compensationSummary}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
            {collab.growthPathNote}
          </p>
        </div>
      </section>

      {/* 8-Step Interactive Collaboration Workflow */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[var(--line)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              8-Stage Collaboration Workflow
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Click any step to preview or update the collaboration stage in real time.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[var(--primary)]">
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
                    ? 'border-[var(--accent)] bg-[var(--primary-soft)]/60'
                    : isCompleted
                      ? 'border-[var(--line)] bg-[var(--bg)]/70 hover:border-[var(--line-strong)]'
                      : 'border-[var(--muted)] bg-[var(--bg)]/40 hover:border-[var(--line-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isActive
                        ? 'text-[var(--primary)]'
                        : isCompleted
                          ? 'text-[var(--ink)]'
                          : 'text-[var(--muted)]'
                    }`}
                  >
                    Step {step.stepNumber}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[var(--primary)]">
                        <Check className="h-3.5 w-3.5" />
                        <span>{step.completedDate ?? 'Done'}</span>
                      </span>
                    ) : isActive ? (
                      <span className="text-[var(--coral)] font-medium">In progress</span>
                    ) : (
                      <span>Upcoming</span>
                    )}
                  </span>
                </div>
                <div className="mt-2 text-sm font-semibold text-[var(--ink)]">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{step.description}</p>
                <div className="mt-2 text-[11px] text-[var(--muted)]">Lead: {step.ownerAction}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Deliverables + Shared Objectives & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Agreed Deliverables Checklist */}
        <section className="lg:col-span-7 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
            <div>
              <h2 className="text-base font-semibold text-[var(--ink)]">Agreed deliverables</h2>
              <p className="text-xs text-[var(--muted)]">
                Check off completed items to update delivery reliability and Growth Index
              </p>
            </div>
            <div className="font-mono text-sm font-semibold tabular-nums text-[var(--primary)]">
              {progress.deliverablePct}% ({progress.completedDeliverables}/{progress.totalDeliverables})
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
              style={{ width: `${progress.deliverablePct}%` }}
            />
          </div>

          <ul className="mt-4 divide-y divide-[var(--line)]">
            {collab.deliverables.map((item) => (
              <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => toggleDeliverable(collab.id, item.id)}
                  className="flex w-full items-start gap-3 text-left group"
                >
                  {item.completed ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-[var(--primary)] mt-0.5" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--muted)] mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium ${
                        item.completed ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--muted)]">
                      {item.platform} · {item.format} · Owner: {item.owner} · Due {item.dueDate}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Shared Objectives & Content Schedule */}
        <section className="lg:col-span-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">Shared objectives</h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink)]">
              {collab.sharedObjectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[var(--line)] pt-4">
            <div className="flex items-center gap-2 text-base font-semibold text-[var(--ink)]">
              <Calendar className="h-4 w-4 text-[var(--coral)]" />
              <h2>Content schedule</h2>
            </div>
            <div className="mt-3 divide-y divide-[var(--line)]">
              {collab.schedule.map((slot) => (
                <div key={slot.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[var(--muted)]">
                      {slot.date} · {slot.platform}
                    </span>
                    <span
                      className={`font-medium ${
                        slot.status === 'Published'
                          ? 'text-[var(--primary)]'
                          : slot.status === 'Scheduled'
                            ? 'text-[var(--coral)]'
                            : 'text-[var(--warning)]'
                      }`}
                    >
                      {slot.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--ink)]">{slot.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--muted)]">{slot.objective}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recorded Performance Results + Log Outcome Form */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[var(--line)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Recorded campaign results
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Tracks both external content attention and concrete business outcomes per deliverable
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-2)] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showLogForm ? 'Hide form' : 'Log Campaign Result'}</span>
          </button>
        </div>

        {showLogForm && (
          <form
            onSubmit={handleLogResult}
            className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[var(--muted)]">Deliverable title</label>
                <input
                  type="text"
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="e.g., YouTube 2-minute shopkeeper setup guide"
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)]">Platform</label>
                <select
                  value={resChannel}
                  onChange={(e) => setResChannel(e.target.value as SocialPlatform)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink)]"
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
                <label className="block text-xs text-[var(--muted)]">Views</label>
                <input
                  type="number"
                  min={0}
                  value={resViews}
                  onChange={(e) => setResViews(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)]">Engagements</label>
                <input
                  type="number"
                  min={0}
                  value={resEngagements}
                  onChange={(e) => setResEngagements(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)]">Link clicks</label>
                <input
                  type="number"
                  min={0}
                  value={resClicks}
                  onChange={(e) => setResClicks(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)]">Inquiries</label>
                <input
                  type="number"
                  min={0}
                  value={resInquiries}
                  onChange={(e) => setResInquiries(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)]">Conversions</label>
                <input
                  type="number"
                  min={0}
                  value={resConversions}
                  onChange={(e) => setResConversions(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-[var(--line)] hover:bg-[var(--accent-hover)]"
              >
                Save Result Entry
              </button>
            </div>
          </form>
        )}

        {/* Summary row */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="text-xs text-[var(--muted)]">Total views (Attention)</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--ink)]">
              {totalViews.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">Tracked link clicks</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--coral)]">
              {totalClicks.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">Customer inquiries</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--ink)]">
              {totalInquiries.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)]">Verified conversions</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--primary)]">
              {totalConversions.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2.5 font-medium">Deliverable</th>
                <th className="py-2.5 font-medium">Channel</th>
                <th className="py-2.5 text-right font-medium">Views</th>
                <th className="py-2.5 text-right font-medium">Engagements</th>
                <th className="py-2.5 text-right font-medium">Clicks</th>
                <th className="py-2.5 text-right font-medium">Inquiries</th>
                <th className="py-2.5 text-right font-medium">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--muted)]">
              {collab.results.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--surface-2)]/60">
                  <td className="py-3 font-medium text-[var(--ink)]">
                    {r.deliverableTitle}
                    <span className="ml-2 font-mono text-[var(--muted)]">{r.date}</span>
                  </td>
                  <td className="py-3 text-[var(--coral)]">{r.channel}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--ink)]">
                    {r.views.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--ink)]">
                    {r.meaningfulEngagements.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--coral)]">
                    {r.linkClicks.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--ink)]">
                    {r.inquiries.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums font-semibold text-[var(--primary)]">
                    {r.conversions} {r.conversionLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mutual Progress Review */}
      <section className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="p-5">
          <div className="text-xs font-medium text-[var(--primary)]">
            Product Owner progress note · {owner?.name}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
            “{collab.reviewNotes.ownerReflection}”
          </p>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-[var(--coral)]">
            Content Creator progress note · {creator?.name}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
            “{collab.reviewNotes.creatorReflection}”
          </p>
        </div>
      </section>
    </div>
  );
}
