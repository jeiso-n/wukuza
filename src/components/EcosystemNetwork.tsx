import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  Globe,
  Layers,
  Radio,
  Users,
  Video,
  X,
} from 'lucide-react';
import { ECOSYSTEM_EDGES, ECOSYSTEM_NODES } from '../data/seedData';
import type { EcosystemNode, EcosystemNodeCategory, NavSection } from '../types/kuzavane';

interface EcosystemNetworkProps {
  onNavigate: (section: NavSection, entityId?: string) => void;
  opportunityCount: number;
  activeCollaborationCount: number;
}

type GraphFilter = 'all' | 'people' | 'market' | 'channels';

const CATEGORY_META: Record<
  EcosystemNodeCategory,
  { label: string; stroke: string; fill: string; text: string }
> = {
  hub: { label: 'Ecosystem Hub', stroke: 'var(--accent)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  developer: { label: 'Developer', stroke: 'var(--accent)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  creator: { label: 'Content Creator', stroke: 'var(--coral)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  business: { label: 'Business', stroke: 'var(--accent)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  product: { label: 'Product', stroke: 'var(--muted)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  campaign: { label: 'Campaign', stroke: 'var(--coral)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  audience: { label: 'Audience', stroke: 'var(--accent)', fill: 'var(--surface-2)', text: 'var(--ink)' },
  platform: { label: 'Social Platform', stroke: 'var(--coral)', fill: 'var(--surface-2)', text: 'var(--ink)' },
};

function renderCategoryIcon(category: EcosystemNodeCategory) {
  const cls = 'h-4 w-4';
  switch (category) {
    case 'hub':
      return <Compass className={cls} />;
    case 'developer':
      return <Code2 className={cls} />;
    case 'creator':
      return <Video className={cls} />;
    case 'business':
      return <Briefcase className={cls} />;
    case 'product':
      return <Layers className={cls} />;
    case 'campaign':
      return <Radio className={cls} />;
    case 'audience':
      return <Users className={cls} />;
    case 'platform':
      return <Globe className={cls} />;
  }
}

function matchesFilter(category: EcosystemNodeCategory, filter: GraphFilter): boolean {
  if (filter === 'all' || category === 'hub') return true;
  if (filter === 'people') return category === 'developer' || category === 'creator';
  if (filter === 'market')
    return category === 'business' || category === 'product' || category === 'audience';
  if (filter === 'channels') return category === 'campaign' || category === 'platform';
  return true;
}

export function EcosystemNetwork({
  onNavigate,
  opportunityCount,
  activeCollaborationCount,
}: EcosystemNetworkProps) {
  const [filter, setFilter] = useState<GraphFilter>('all');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node-campaign-launch');

  const activeFocusId = hoveredNodeId ?? selectedNodeId;

  const selectedNode: EcosystemNode | null = useMemo(
    () => ECOSYSTEM_NODES.find((n) => n.id === selectedNodeId) ?? null,
    [selectedNodeId]
  );

  const connectedToFocus = useMemo(() => {
    if (!activeFocusId) return new Set<string>();
    const set = new Set<string>([activeFocusId]);
    ECOSYSTEM_EDGES.forEach((edge) => {
      if (edge.from === activeFocusId) set.add(edge.to);
      if (edge.to === activeFocusId) set.add(edge.from);
    });
    return set;
  }, [activeFocusId]);

  const selectedConnections = useMemo(() => {
    if (!selectedNode) return [];
    return ECOSYSTEM_EDGES.filter(
      (e) => e.from === selectedNode.id || e.to === selectedNode.id
    ).map((edge) => {
      const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
      const otherNode = ECOSYSTEM_NODES.find((n) => n.id === otherId);
      return {
        edge,
        otherNode,
      };
    });
  }, [selectedNode]);

  return (
    <section
      aria-label="WUKUZA Interactive Ecosystem Network"
      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden"
    >
      {/* Top toolbar */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Live Opportunity Ecosystem Map
          </h2>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            Select any node to trace how builders, creators, products, and channels connect toward real customers.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter network nodes"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] p-1 self-start lg:self-auto"
        >
          {(
            [
              { id: 'all', label: 'All layers' },
              { id: 'people', label: 'Builders & Creators' },
              { id: 'market', label: 'Products & Buyers' },
              { id: 'channels', label: 'Campaigns & Channels' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === item.id
                  ? 'bg-[var(--surface-2)] text-[var(--primary)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main split: SVG Graph + Slide-over Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div
          className={`relative bg-[var(--bg)]/70 ${
            selectedNode ? 'lg:col-span-8 border-b lg:border-b-0 lg:border-r border-[var(--line)]' : 'lg:col-span-12'
          }`}
        >
          {/* Subtle coordinate grid backdrop */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 900 470"
              className="w-full min-w-[640px] h-[360px] sm:h-[420px] select-none"
              role="img"
              aria-label="Interactive graph connecting WUKUZA hub with developers, creators, businesses, products, campaigns, audiences, and social media channels"
            >
              <defs>
                <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
                  <stop offset="70%" stopColor="var(--accent)" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </radialGradient>
                <pattern id="dotGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="var(--muted)" />
                </pattern>
                <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="900" height="470" fill="url(#dotGrid)" />

              {/* Concentric subtle orbital guides around WUKUZA core */}
              <circle
                cx="450"
                cy="235"
                r="142"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx="450"
                cy="235"
                r="258"
                fill="none"
                stroke="var(--muted)"
                strokeWidth="1"
                strokeDasharray="2 8"
              />
              <circle cx="450" cy="235" r="110" fill="url(#hubGlow)" />

              {/* Edges */}
              {ECOSYSTEM_EDGES.map((edge) => {
                const from = ECOSYSTEM_NODES.find((n) => n.id === edge.from);
                const to = ECOSYSTEM_NODES.find((n) => n.id === edge.to);
                if (!from || !to) return null;

                const visibleByFilter =
                  matchesFilter(from.category, filter) && matchesFilter(to.category, filter);
                const isHighlighted =
                  activeFocusId !== null &&
                  (edge.from === activeFocusId || edge.to === activeFocusId);

                const strokeColor =
                  edge.accent === 'mint'
                    ? 'var(--accent)'
                    : edge.accent === 'cyan'
                      ? 'var(--coral)'
                      : 'var(--muted)';

                const opacity = !visibleByFilter
                  ? 0.08
                  : activeFocusId
                    ? isHighlighted
                      ? 0.9
                      : 0.16
                    : 0.36;

                return (
                  <g key={edge.id}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={strokeColor}
                      strokeWidth={isHighlighted ? 2 : 1.15}
                      strokeOpacity={opacity}
                      style={{ transition: 'stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                    />
                    {isHighlighted && visibleByFilter && (
                      <line
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke={strokeColor}
                        strokeWidth="2.2"
                        strokeOpacity="0.95"
                        className="network-edge-flow"
                      />
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {ECOSYSTEM_NODES.map((node) => {
                const meta = CATEGORY_META[node.category];
                const isHub = node.category === 'hub';
                const isSelected = selectedNodeId === node.id;
                const inFilter = matchesFilter(node.category, filter);
                const isRelated = !activeFocusId || connectedToFocus.has(node.id);
                const nodeOpacity = !inFilter ? 0.2 : isRelated ? 1 : 0.34;
                const radius = isHub ? 36 : isSelected ? 24 : 20;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label} — ${node.subtitle}. Click to inspect details.`}
                    onClick={() => setSelectedNodeId(node.id)}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(node.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: nodeOpacity, transition: 'opacity 180ms ease' }}
                  >
                    {/* Outer focus halo when selected or hub */}
                    {(isSelected || isHub) && (
                      <circle
                        r={radius + 7}
                        fill="none"
                        stroke={meta.stroke}
                        strokeWidth={isSelected ? 1.5 : 1}
                        strokeOpacity={isSelected ? 0.65 : 0.3}
                        filter="url(#softGlow)"
                      />
                    )}

                    <circle
                      r={radius}
                      fill={meta.fill}
                      stroke={meta.stroke}
                      strokeWidth={isSelected || isHub ? 2 : 1.3}
                    />

                    {isHub ? (
                      <text
                        textAnchor="middle"
                        dy="0.35em"
                        fill="var(--ink)"
                        fontSize="11"
                        fontWeight="700"
                        letterSpacing="0.12em"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        WUKUZA
                      </text>
                    ) : (
                      <circle r="4.5" fill={meta.stroke} />
                    )}

                    {/* Node Label */}
                    <text
                      y={radius + 17}
                      textAnchor="middle"
                      fill="var(--ink)"
                      fontSize={isHub ? '12' : '11.5'}
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {isHub ? 'Build · Show · Grow' : node.label}
                    </text>
                    <text
                      y={radius + 31}
                      textAnchor="middle"
                      fill="var(--muted)"
                      fontSize="10"
                      fontFamily="DM Sans, sans-serif"
                    >
                      {node.subtitle}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend & network summary bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-xs text-[var(--muted)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-[var(--primary)] font-medium">Mint: Builders, Businesses & Outcomes</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--coral)] font-medium">Cyan: Creators, Campaigns & Platforms</span>
            </div>
            <div className="font-mono tabular-nums text-[var(--ink)]">
              {activeCollaborationCount} active collaborations · {opportunityCount} opportunities
            </div>
          </div>
        </div>

        {/* Live Slide-Over Detail Inspector */}
        {selectedNode && (
          <aside
            aria-label="Selected ecosystem node details"
            className="lg:col-span-4 flex flex-col justify-between bg-[var(--surface)] p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--muted)]">
                  <span style={{ color: CATEGORY_META[selectedNode.category].stroke }}>
                    {renderCategoryIcon(selectedNode.category)}
                  </span>
                  <span>{CATEGORY_META[selectedNode.category].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sample ecosystem data</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  aria-label="Close node inspector"
                  className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[var(--ink)]">
                {selectedNode.label}
              </h3>
              <p className="text-xs text-[var(--muted)]">{selectedNode.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]">
                {selectedNode.description}
              </p>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <div className="text-xs font-medium text-[var(--muted)]">Key highlights</div>
                <ul className="mt-2.5 space-y-2 text-sm text-[var(--ink)]">
                  {selectedNode.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <div className="text-xs font-medium text-[var(--muted)]">
                  Direct connections ({selectedConnections.length})
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {selectedConnections.slice(0, 4).map(({ edge, otherNode }) =>
                    otherNode ? (
                      <button
                        key={edge.id}
                        type="button"
                        onClick={() => setSelectedNodeId(otherNode.id)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[var(--surface-2)] transition-colors"
                      >
                        <span className="font-medium text-[var(--ink)] truncate">
                          {otherNode.label}
                        </span>
                        <span className="ml-2 shrink-0 text-[var(--muted)]">
                          {edge.relationship}
                        </span>
                      </button>
                    ) : null
                  )}
                </div>
              </div>
            </div>

            {selectedNode.linkedSection && selectedNode.linkedSection !== 'home' && (
              <div className="mt-6 pt-4 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(selectedNode.linkedSection!, selectedNode.linkedEntityId)
                  }
                  className="kz-btn kz-btn-sm w-full"
                >
                  <span>
                    Open in{' '}
                    {selectedNode.linkedSection === 'connections'
                      ? 'Connections'
                      : selectedNode.linkedSection === 'discover'
                        ? 'Discover'
                        : selectedNode.linkedSection === 'learn'
                          ? 'Learn'
                          : 'My Progress'}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
