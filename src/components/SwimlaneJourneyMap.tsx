import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Film, GitCommitHorizontal } from 'lucide-react';
import {
  OP_CONNECTIONS,
  OP_NODES,
  OP_ROLES,
  OP_STAGES,
  OP_SUB_STAGES,
  OpNode,
} from '../data/opJourneyRaw';

interface SwimlaneJourneyMapProps {
  onJumpToAct: (actId: number) => void;
}

interface LineGeometry {
  id: string;
  d: string;
  style: 'solid' | 'dashed';
  isRelated: boolean;
  isIncoming: boolean;
  isOutgoing: boolean;
}

export const SwimlaneJourneyMap: React.FC<SwimlaneJourneyMapProps> = ({
  onJumpToAct,
}) => {
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [flowFilter, setFlowFilter] = useState<'all' | 'solid' | 'dashed'>('all');
  const [showAllLines, setShowAllLines] = useState<boolean>(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('n_1794919015490');
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({
    width: 1680,
    height: 520,
  });
  const [lines, setLines] = useState<LineGeometry[]>([]);

  const matrixRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const setNodeRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      if (el) nodeRefs.current.set(id, el);
      else nodeRefs.current.delete(id);
    },
    []
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, OpNode>();
    OP_NODES.forEach((n) => map.set(n.id, n));
    return map;
  }, []);

  const subStageMap = useMemo(() => {
    const map = new Map<string, (typeof OP_SUB_STAGES)[number]>();
    OP_SUB_STAGES.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const roleMap = useMemo(() => {
    const map = new Map<string, (typeof OP_ROLES)[number]>();
    OP_ROLES.forEach((r) => map.set(r.id, r));
    return map;
  }, []);

  const selectedNode = nodeMap.get(selectedNodeId) ?? OP_NODES[0];
  const selectedSubStage = subStageMap.get(selectedNode.subStageId);
  const selectedRole = roleMap.get(selectedNode.roleId);

  const relatedConnections = useMemo(() => {
    const incoming = OP_CONNECTIONS.filter(
      (c) =>
        c.targetNodeId === selectedNode.id &&
        (flowFilter === 'all' || c.style === flowFilter)
    );
    const outgoing = OP_CONNECTIONS.filter(
      (c) =>
        c.sourceNodeId === selectedNode.id &&
        (flowFilter === 'all' || c.style === flowFilter)
    );
    return { incoming, outgoing };
  }, [selectedNode.id, flowFilter]);

  const highlightedNeighborIds = useMemo(() => {
    const set = new Set<string>();
    relatedConnections.incoming.forEach((c) => set.add(c.sourceNodeId));
    relatedConnections.outgoing.forEach((c) => set.add(c.targetNodeId));
    return set;
  }, [relatedConnections]);

  const visibleRoles = useMemo(
    () =>
      roleFilter === 'all'
        ? OP_ROLES
        : OP_ROLES.filter((r) => r.id === roleFilter),
    [roleFilter]
  );

  const activeFlowNodeIds = useMemo(() => {
    if (flowFilter === 'all') return null;
    const set = new Set<string>();
    OP_CONNECTIONS.filter((c) => c.style === flowFilter).forEach((c) => {
      set.add(c.sourceNodeId);
      set.add(c.targetNodeId);
    });
    return set;
  }, [flowFilter]);

  const recomputeLines = useCallback(() => {
    const container = matrixRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    setSvgSize({
      width: Math.max(container.scrollWidth, Math.round(containerRect.width)),
      height: Math.max(container.scrollHeight, Math.round(containerRect.height)),
    });

    const nextLines: LineGeometry[] = [];
    OP_CONNECTIONS.forEach((conn) => {
      if (flowFilter !== 'all' && conn.style !== flowFilter) return;
      const isIncoming = conn.targetNodeId === selectedNode.id;
      const isOutgoing = conn.sourceNodeId === selectedNode.id;
      const isRelated = isIncoming || isOutgoing;
      if (!showAllLines && !isRelated) return;

      const srcEl = nodeRefs.current.get(conn.sourceNodeId);
      const dstEl = nodeRefs.current.get(conn.targetNodeId);
      if (!srcEl || !dstEl) return;

      const sRect = srcEl.getBoundingClientRect();
      const dRect = dstEl.getBoundingClientRect();

      const sx = sRect.left - containerRect.left + sRect.width / 2;
      const sy = sRect.top - containerRect.top + sRect.height / 2;
      const dx = dRect.left - containerRect.left + dRect.width / 2;
      const dy = dRect.top - containerRect.top + dRect.height / 2;

      const goingRight = dx >= sx + 24;
      const goingLeft = dx <= sx - 24;

      let startX = sx;
      let startY = sy;
      let endX = dx;
      let endY = dy;
      let d = '';

      if (goingRight) {
        startX = sRect.right - containerRect.left;
        endX = dRect.left - containerRect.left;
        const ctrl = Math.max(32, (endX - startX) * 0.45);
        d = `M ${startX} ${startY} C ${startX + ctrl} ${startY}, ${endX - ctrl} ${endY}, ${endX} ${endY}`;
      } else if (goingLeft) {
        startX = sRect.left - containerRect.left;
        endX = dRect.right - containerRect.left;
        const ctrl = Math.max(32, (startX - endX) * 0.42);
        const arcOffset = sy > dy ? -28 : 28;
        d = `M ${startX} ${startY} C ${startX - ctrl} ${startY + arcOffset}, ${endX + ctrl} ${endY + arcOffset}, ${endX} ${endY}`;
      } else {
        // Same column vertical connection
        const goingDown = dy >= sy;
        startY = goingDown
          ? sRect.bottom - containerRect.top
          : sRect.top - containerRect.top;
        endY = goingDown
          ? dRect.top - containerRect.top
          : dRect.bottom - containerRect.top;
        const sideCurve = 20;
        d = `M ${startX} ${startY} C ${startX + sideCurve} ${(startY + endY) / 2}, ${endX + sideCurve} ${(startY + endY) / 2}, ${endX} ${endY}`;
      }

      nextLines.push({
        id: conn.id,
        d,
        style: conn.style,
        isRelated,
        isIncoming,
        isOutgoing,
      });
    });

    setLines(nextLines);
  }, [flowFilter, selectedNode.id, showAllLines]);

  useLayoutEffect(() => {
    const raf = window.requestAnimationFrame(recomputeLines);
    const container = matrixRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(raf);
    }
    const ro = new ResizeObserver(() => recomputeLines());
    ro.observe(container);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [recomputeLines, roleFilter]);

  const formatAct = (actId: number) => String(actId).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-[1.5px] border-[#18181B] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              roleFilter === 'all'
                ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                : 'text-[#52525B] hover:text-[#141619]'
            }`}
          >
            全部角色 (42)
          </button>
          {OP_ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setRoleFilter(role.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                roleFilter === role.id
                  ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                  : 'text-[#52525B] hover:text-[#141619]'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: role.color }}
              />
              <span>{role.name}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1">
            {[
              { id: 'all', label: '全部链路 (33)' },
              { id: 'solid', label: '实线 · 故障流 (11)' },
              { id: 'dashed', label: '虚线 · 治理流 (22)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFlowFilter(f.id as 'all' | 'solid' | 'dashed')}
                className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  flowFilter === f.id
                    ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                    : 'text-[#52525B] hover:text-[#141619]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAllLines((v) => !v)}
            className={`border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              showAllLines
                ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                : 'border-[#D6D3C9] bg-white text-[#52525B] hover:border-[#18181B]'
            }`}
          >
            {showAllLines ? '显示全部连线' : '仅选中连线'}
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable 4-Role x 13-SubStage Matrix with Live SVG Overlay */}
      <div className="overflow-x-auto border-[1.5px] border-[#18181B] bg-white">
        <div ref={matrixRef} className="relative min-w-[1720px]">
          {/* SVG Connector Overlay (behind interactive buttons? z-10 pointer-events-none, nodes z-20? Let's place nodes z-10, SVG z-20 pointer-events-none so arrowheads stay legible on highlights) */}
          <svg
            width={svgSize.width}
            height={svgSize.height}
            viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
            className="pointer-events-none absolute inset-0 z-10 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="sw-arrow-muted"
                markerWidth="6"
                markerHeight="6"
                refX="5"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L6,3 L0,6 Z" fill="#94A3B8" />
              </marker>
              <marker
                id="sw-arrow-in"
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#2563EB" />
              </marker>
              <marker
                id="sw-arrow-out"
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#D97706" />
              </marker>
            </defs>

            {/* Background non-related lines first */}
            {lines
              .filter((l) => !l.isRelated)
              .map((l) => (
                <path
                  key={l.id}
                  d={l.d}
                  fill="none"
                  stroke={l.style === 'solid' ? '#64748B' : '#94A3B8'}
                  strokeWidth={l.style === 'solid' ? 1.25 : 1}
                  strokeOpacity={0.28}
                  strokeDasharray={l.style === 'dashed' ? '4 3' : undefined}
                  markerEnd="url(#sw-arrow-muted)"
                />
              ))}

            {/* Highlighted upstream/downstream lines on top */}
            {lines
              .filter((l) => l.isRelated)
              .map((l) => (
                <path
                  key={l.id}
                  d={l.d}
                  fill="none"
                  stroke={l.isIncoming ? '#2563EB' : '#D97706'}
                  strokeWidth="2.2"
                  strokeDasharray={l.style === 'dashed' ? '5 3' : undefined}
                  markerEnd={l.isIncoming ? 'url(#sw-arrow-in)' : 'url(#sw-arrow-out)'}
                />
              ))}
          </svg>

          {/* Macro Stage Header Row */}
          <div
            className="grid border-b border-[#18181B] bg-[#F6F5F0]"
            style={{ gridTemplateColumns: '150px repeat(13, minmax(120px, 1fr))' }}
          >
            <div className="sticky left-0 z-30 flex items-center border-r border-[#18181B] bg-[#F6F5F0] px-3 py-2.5 text-xs font-bold text-[#141619]">
              阶段 / 泳道
            </div>
            {OP_STAGES.map((stage) => {
              const count = OP_SUB_STAGES.filter((s) => s.stageId === stage.id).length;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onJumpToAct(stage.actId)}
                  style={{ gridColumn: `span ${count} / span ${count}` }}
                  className="relative z-20 flex items-center justify-between border-r border-[#18181B] bg-[#F6F5F0] px-3 py-2.5 text-left transition-colors hover:bg-[#EAE8E0] last:border-r-0"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#141619]">
                    <span
                      className="h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span>
                      0{stage.order}. {stage.name}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[10px] text-[#52525B]">
                    对应第{formatAct(stage.actId)}幕
                  </span>
                </button>
              );
            })}
          </div>

          {/* SubStage Header Row */}
          <div
            className="grid border-b-[1.5px] border-[#18181B] bg-white"
            style={{ gridTemplateColumns: '150px repeat(13, minmax(120px, 1fr))' }}
          >
            <div className="sticky left-0 z-30 border-r border-[#18181B] bg-white px-3 py-2 text-[11px] font-medium text-[#52525B]">
              13 个子阶段
            </div>
            {OP_SUB_STAGES.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onJumpToAct(sub.actId)}
                className="relative z-20 border-r border-[#E4E2D8] bg-white px-2.5 py-2 text-left text-[11px] font-semibold leading-snug text-[#141619] transition-colors hover:bg-[#F6F5F0] last:border-r-0"
              >
                <span className="font-mono-tech mr-1 text-[#71717A]">
                  {formatAct(sub.order)}
                </span>
                {sub.name}
              </button>
            ))}
          </div>

          {/* Role Swimlane Rows */}
          {visibleRoles.map((role) => (
            <div
              key={role.id}
              className="grid border-b border-[#E4E2D8] last:border-b-0"
              style={{ gridTemplateColumns: '150px repeat(13, minmax(120px, 1fr))' }}
            >
              {/* Sticky Role Label Cell */}
              <div className="sticky left-0 z-30 flex flex-col justify-center border-r border-[#18181B] bg-[#F6F5F0] px-3 py-3 shadow-[2px_0_4px_rgba(24,24,27,0.06)]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#141619]">
                  <span
                    className="h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: role.color }}
                  />
                  <span>{role.name}</span>
                </div>
                <div className="mt-1 text-[10px] leading-tight text-[#52525B]">
                  {role.category === 'customer' ? '客户侧' : '服务交付侧'}
                </div>
              </div>

              {/* 13 SubStage Cells */}
              {OP_SUB_STAGES.map((sub) => {
                const cellNodes = OP_NODES.filter(
                  (n) => n.roleId === role.id && n.subStageId === sub.id
                ).sort((a, b) => a.order - b.order);

                return (
                  <div
                    key={sub.id}
                    className="flex flex-col justify-center gap-2.5 border-r border-[#E4E2D8] px-2.5 py-3 last:border-r-0"
                  >
                    {cellNodes.map((node) => {
                      const isSelected = node.id === selectedNode.id;
                      const isNeighbor = highlightedNeighborIds.has(node.id);
                      const dimmed =
                        activeFlowNodeIds !== null && !activeFlowNodeIds.has(node.id);

                      return (
                        <button
                          key={node.id}
                          ref={setNodeRef(node.id)}
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          className={`relative z-20 w-full border p-2 text-left text-[11px] leading-snug transition-all ${
                            isSelected
                              ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0] shadow-[2px_2px_0px_#D97706]'
                              : isNeighbor
                              ? 'border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#141619]'
                              : dimmed
                              ? 'border-[#E4E2D8] bg-[#F6F5F0]/80 text-[#A1A1AA]'
                              : 'border-[#D6D3C9] bg-white text-[#141619] hover:border-[#18181B]'
                          }`}
                        >
                          <div className="font-medium">{node.title}</div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Node Connection & Context Inspector */}
      <div className="grid grid-cols-1 gap-4 border-[1.5px] border-[#18181B] bg-white p-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="inline-block h-2.5 w-2.5"
              style={{ backgroundColor: selectedRole?.color ?? '#18181B' }}
            />
            <span className="font-bold text-[#141619]">{selectedRole?.name}</span>
            <span aria-hidden="true" className="text-[#A1A1AA]">
              ·
            </span>
            <span className="text-[#52525B]">{selectedSubStage?.name}</span>
          </div>
          <h3 className="text-base font-bold text-[#141619]">{selectedNode.title}</h3>
          <p className="whitespace-pre-line text-xs leading-relaxed text-[#52525B]">
            {selectedNode.description || '该节点为标准业务触点，可通过右侧链路查看上下游流转关系。'}
          </p>
          {selectedSubStage && (
            <button
              type="button"
              onClick={() => onJumpToAct(selectedSubStage.actId)}
              className="mt-2 inline-flex items-center gap-1.5 border border-[#18181B] bg-[#141619] px-3 py-1.5 text-xs font-semibold text-[#F6F5F0] transition-colors hover:bg-[#D97706] hover:text-white"
            >
              <Film className="h-3.5 w-3.5" />
              <span>查看第 {formatAct(selectedSubStage.actId)} 幕分镜与交互模拟</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[#E4E2D8] pt-3 sm:grid-cols-2 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              <span>上游输入节点（蓝线 · {relatedConnections.incoming.length}）</span>
            </div>
            {relatedConnections.incoming.length === 0 ? (
              <p className="text-xs text-[#71717A]">当前节点为阶段起始触点，无上游输入。</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {relatedConnections.incoming.map((conn) => {
                  const src = nodeMap.get(conn.sourceNodeId);
                  if (!src) return null;
                  return (
                    <li key={conn.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(src.id)}
                        className="flex w-full items-center justify-between border border-[#E4E2D8] bg-[#F6F5F0] px-2.5 py-1.5 text-left hover:border-[#2563EB]"
                      >
                        <span className="font-medium text-[#141619]">{src.title}</span>
                        <span className="font-mono-tech text-[11px] text-[#2563EB]">
                          {conn.style === 'solid' ? '实线' : '虚线'} · {conn.label} →
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#D97706]">
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              <span>下游流转节点（琥珀线 · {relatedConnections.outgoing.length}）</span>
            </div>
            {relatedConnections.outgoing.length === 0 ? (
              <p className="text-xs text-[#71717A]">当前节点为阶段归档或闭环终点。</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {relatedConnections.outgoing.map((conn) => {
                  const dst = nodeMap.get(conn.targetNodeId);
                  if (!dst) return null;
                  return (
                    <li key={conn.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(dst.id)}
                        className="flex w-full items-center justify-between border border-[#E4E2D8] bg-[#F6F5F0] px-2.5 py-1.5 text-left hover:border-[#D97706]"
                      >
                        <span className="font-mono-tech text-[11px] text-[#D97706]">
                          {conn.style === 'solid' ? '实线' : '虚线'} · {conn.label} →
                        </span>
                        <span className="font-medium text-[#141619]">{dst.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
