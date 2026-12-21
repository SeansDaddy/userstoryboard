import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Maximize2 } from 'lucide-react';
import { StoryboardScene } from '../data/storyboardData';
import { OP_STAGES } from '../data/opJourneyRaw';
import { SvgStoryboardOverlay } from './SvgStoryboardOverlay';

interface ComicGridBoardProps {
  scenes: StoryboardScene[];
  activeSceneId: number;
  showAnnotations: boolean;
  showDialogue: boolean;
  roleFocus: string;
  onSelectScene: (sceneId: number) => void;
}

const TONE_ACCENT_TEXT: Record<StoryboardScene['tone'], string> = {
  amber: 'text-[#B45309]',
  cobalt: 'text-[#1D4ED8]',
  emerald: 'text-[#047857]',
  ink: 'text-[#141619]',
};

export const ComicGridBoard: React.FC<ComicGridBoardProps> = ({
  scenes,
  activeSceneId,
  showAnnotations,
  showDialogue,
  roleFocus,
  onSelectScene,
}) => {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const gridRef = useRef<HTMLDivElement | null>(null);

  const visibleScenes = useMemo(
    () =>
      stageFilter === 'all'
        ? scenes
        : scenes.filter((s) => s.stageId === stageFilter),
    [scenes, stageFilter]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.comic-grid-panel',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power3.out',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [stageFilter]);

  const renderPanel = (scene: StoryboardScene) => {
    const isActive = scene.id === activeSceneId;
    const isRoleMuted =
      roleFocus !== 'all' && !scene.involvedRoles.includes(roleFocus);
    return (
      <article
        key={scene.id}
        className={`comic-grid-panel group flex flex-col bg-white transition-opacity duration-200 ${
          isActive ? 'comic-frame-active' : 'comic-frame'
        } ${isRoleMuted ? 'opacity-40 hover:opacity-90' : 'opacity-100'}`}
      >
        {/* Header Strip (Clean unboxed metadata) */}
        <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[#18181B] bg-[#F6F5F0] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-1.5 text-xs">
            <span className="font-mono-tech font-bold text-[#141619]">
              {scene.indexLabel}
            </span>
            <span aria-hidden="true" className="text-[#A1A1AA]">
              ·
            </span>
            <span className={`truncate font-semibold ${TONE_ACCENT_TEXT[scene.tone]}`}>
              {scene.phase}
            </span>
            <span aria-hidden="true" className="hidden text-[#A1A1AA] sm:inline">
              ·
            </span>
            <span className="hidden truncate text-[#52525B] sm:inline">
              {scene.involvedRoles.join(' / ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectScene(scene.id)}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#141619] underline-offset-4 hover:underline whitespace-nowrap"
            aria-label={`放大查看第 ${scene.indexLabel} 幕：${scene.phase}`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>特写</span>
          </button>
        </div>

        {/* Illustrated Comic Frame */}
        <button
          type="button"
          onClick={() => onSelectScene(scene.id)}
          className="relative block w-full overflow-hidden bg-[#E9E7DF] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src={scene.imagePath}
              alt={`${scene.indexLabel} ${scene.phase} - ${scene.title}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            />
            <SvgStoryboardOverlay
              scene={scene}
              showAnnotations={showAnnotations}
              showDialogue={showDialogue}
              compact
              active={isActive}
            />
          </div>
        </button>

        {/* Bottom Sub-Stage Story & Node Details */}
        <div className="flex flex-1 flex-col justify-between border-t-[1.5px] border-[#18181B] bg-white px-4 py-3.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-[#141619]">
                {scene.title}
              </h3>
              <span className="shrink-0 font-mono-tech text-[11px] text-[#52525B]">
                {scene.emotion}
              </span>
            </div>

            <p className="font-editorial mt-1.5 text-xs leading-relaxed text-[#3F3F46]">
              {scene.narrator}
            </p>
          </div>

          <div className="mt-3 space-y-2 border-t border-[#E4E2D8] pt-2.5 text-[11px]">
            <div className="text-[#52525B]">
              <span className="font-semibold text-[#141619]">包含触点：</span>
              {scene.nodeNames.join(' · ')}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              <div>
                <span className="font-semibold text-[#141619]">动作：</span>
                <span className="text-[#52525B]">{scene.userAction}</span>
              </div>
              <div>
                <span className="font-semibold text-[#2563EB]">反馈：</span>
                <span className="text-[#52525B]">{scene.systemFeedback}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  // Group into clear narrative chapters when showing all 13 sub-stages
  const foundationScenes = visibleScenes.filter((s) => s.id <= 3);
  const availabilityScenes = visibleScenes.filter((s) => s.id >= 4 && s.id <= 7);
  const faultScenes = visibleScenes.filter((s) => s.id >= 8);

  return (
    <div className="space-y-6" aria-label="十三子阶段漫画式分镜故事板">
      {/* Stage Chapter Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D6D3C9] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1 bg-[#F6F5F0] p-1 border border-[#D6D3C9]">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              stageFilter === 'all'
                ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                : 'text-[#52525B] hover:text-[#141619]'
            }`}
          >
            全部 13 子阶段
          </button>
          {OP_STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                stageFilter === st.id
                  ? 'border border-[#18181B] bg-white font-semibold text-[#141619]'
                  : 'text-[#52525B] hover:text-[#141619]'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: st.color }}
              />
              <span>
                0{st.order} {st.name}
              </span>
            </button>
          ))}
        </div>
        <span className="font-mono-tech text-xs text-[#52525B]">
          当前展示 {visibleScenes.length} / 13 幕子阶段分镜
        </span>
      </div>

      <div ref={gridRef} className="space-y-8">
        {stageFilter === 'all' ? (
          <>
            {/* Chapter Group A: Stages 01–03 (SubStages 01–03) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#18181B] pb-2">
                <h3 className="text-sm font-bold text-[#141619]">
                  篇章一 · 评估、签约与只监不控基线（子阶段 01 – 03）
                </h3>
                <span className="font-mono-tech text-xs text-[#52525B]">
                  可用度评估 → 合同管理 → 设备及运行数据（只监不控）
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {foundationScenes.map(renderPanel)}
              </div>
            </div>

            {/* Chapter Group B: Stage 04 Availability Monitoring (SubStages 04–07) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#18181B] pb-2">
                <h3 className="text-sm font-bold text-[#141619]">
                  篇章二 · 可用度监控与周期治理（子阶段 04 – 07）
                </h3>
                <span className="font-mono-tech text-xs text-[#52525B]">
                  可用度展示 → 可用度分析 → ECO管理 → 可用度报告 · 虚线数据与月度协同流
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {availabilityScenes.map(renderPanel)}
              </div>
            </div>

            {/* Chapter Group C: Stage 05 Fault Handling (SubStages 08–13) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#18181B] pb-2">
                <h3 className="text-sm font-bold text-[#141619]">
                  篇章三 · 故障处理跨角色实线闭环（子阶段 08 – 13）
                </h3>
                <span className="font-mono-tech text-xs text-[#047857]">
                  监控发现 → 上报故障 → 日志采集 → 故障定位 → 故障处置 → 确认恢复 · 实线实时工单流
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {faultScenes.map(renderPanel)}
              </div>
            </div>
          </>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 ${
              visibleScenes.length === 1
                ? 'lg:grid-cols-1 max-w-4xl'
                : 'lg:grid-cols-2'
            }`}
          >
            {visibleScenes.map(renderPanel)}
          </div>
        )}
      </div>
    </div>
  );
};
