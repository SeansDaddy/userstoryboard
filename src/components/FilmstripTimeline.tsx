import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { StoryboardScene } from '../data/storyboardData';
import { SvgStoryboardOverlay } from './SvgStoryboardOverlay';

interface FilmstripTimelineProps {
  scenes: StoryboardScene[];
  activeSceneId: number;
  showAnnotations: boolean;
  showDialogue: boolean;
  roleFocus: string;
  onSelectScene: (sceneId: number) => void;
  onOpenCinema: (sceneId: number) => void;
}

export const FilmstripTimeline: React.FC<FilmstripTimelineProps> = ({
  scenes,
  activeSceneId,
  showAnnotations,
  showDialogue,
  roleFocus,
  onSelectScene,
  onOpenCinema,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const solidPathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !solidPathRef.current) return;

    const length = solidPathRef.current.getTotalLength();
    gsap.fromTo(
      solidPathRef.current,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: 1.0, ease: 'power2.out' }
    );
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const card = container.querySelector(
      `[data-film-card="${activeSceneId}"]`
    ) as HTMLElement | null;
    if (card) {
      card.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeSceneId]);

  const scrollByAmount = (delta: number) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const yPoints = [44, 34, 28, 42, 48, 30, 22, 52, 56, 46, 36, 26, 18];

  return (
    <div className="space-y-4" aria-label="十三子阶段横向连续叙事长卷">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6D3C9] pb-3">
        <div className="text-xs text-[#52525B]">
          13 个子阶段横向连续长卷 · 虚线连接治理流 (01–07)，实线连接实时故障闭环 (08–13)
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-520)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#18181B] bg-white text-[#141619] transition-colors hover:bg-[#141619] hover:text-white"
            aria-label="向左滚动长卷"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(520)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#18181B] bg-white text-[#141619] transition-colors hover:bg-[#141619] hover:text-white"
            aria-label="向右滚动长卷"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Reel */}
      <div
        ref={scrollContainerRef}
        className="filmstrip-scroll relative flex gap-6 overflow-x-auto pb-5 pt-2"
      >
        {scenes.map((scene, idx) => {
          const isActive = scene.id === activeSceneId;
          const isSolid = scene.flowType === 'solid';
          const isRoleMuted =
            roleFocus !== 'all' && !scene.involvedRoles.includes(roleFocus);
          return (
            <div
              key={scene.id}
              data-film-card={scene.id}
              className={`relative flex w-[84vw] shrink-0 flex-col transition-opacity duration-200 sm:w-[490px] lg:w-[520px] ${
                isRoleMuted ? 'opacity-40 hover:opacity-90' : 'opacity-100'
              }`}
            >
              {/* Connecting Arrow (dashed for governance, solid for fault flow) */}
              {idx < scenes.length - 1 && (
                <div
                  className="pointer-events-none absolute -right-5 top-[168px] z-20 hidden items-center sm:flex"
                  aria-hidden="true"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M2 12H20"
                      stroke={isSolid ? '#059669' : '#18181B'}
                      strokeWidth="1.75"
                      strokeDasharray={isSolid ? undefined : '3 2'}
                    />
                    <path
                      d="M14 6L20 12L14 18"
                      stroke={isSolid ? '#059669' : '#18181B'}
                      strokeWidth="1.75"
                    />
                  </svg>
                </div>
              )}

              <article
                className={`flex h-full flex-col bg-white ${
                  isActive ? 'comic-frame-active' : 'comic-frame'
                }`}
              >
                <div className="flex items-center justify-between border-b-[1.5px] border-[#18181B] bg-[#F6F5F0] px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-2 text-xs">
                    <span className="font-mono-tech font-bold text-[#141619]">
                      {scene.indexLabel}
                    </span>
                    <span aria-hidden="true" className="text-[#A1A1AA]">
                      ·
                    </span>
                    <span className="truncate font-semibold text-[#141619]">
                      {scene.phase}
                    </span>
                    <span aria-hidden="true" className="text-[#A1A1AA]">
                      ·
                    </span>
                    <span className="font-mono-tech shrink-0 text-[#52525B]">
                      {scene.stageName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCinema(scene.id)}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#141619] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>特写交互</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectScene(scene.id);
                    onOpenCinema(scene.id);
                  }}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[#E9E7DF] text-left"
                >
                  <img
                    src={scene.imagePath}
                    alt={`${scene.indexLabel} ${scene.phase}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                  />
                  <SvgStoryboardOverlay
                    scene={scene}
                    showAnnotations={showAnnotations}
                    showDialogue={showDialogue}
                    compact
                    active={isActive}
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between border-t-[1.5px] border-[#18181B] p-4">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#141619]">{scene.title}</h3>
                    <p className="font-editorial mt-1.5 text-xs leading-relaxed text-[#3F3F46]">
                      {scene.narrator}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E4E2D8] pt-2.5 text-[11px]">
                    <span className="truncate text-[#52525B]">
                      角色：{scene.involvedRoles.join(' / ')}
                    </span>
                    <span className="font-mono-tech shrink-0 font-medium text-[#141619]">
                      {scene.nodeNames.length} 个触点
                    </span>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* 13-SubStage SVG Narrative Curve */}
      <div className="overflow-x-auto border border-[#18181B] bg-white px-5 py-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#141619]">
            13 子阶段叙事曲线（虚线：评估与周期治理 · 实线：实时故障处置闭环）
          </span>
          <span className="font-mono-tech text-[#52525B]">
            点击任意子阶段节点定位对应画幅
          </span>
        </div>
        <svg viewBox="0 0 1300 84" className="h-20 min-w-[920px] w-full overflow-visible">
          <line x1="30" y1="38" x2="1270" y2="38" stroke="#E4E2D8" strokeWidth="1" />
          {/* Dashed Governance Path 01 -> 07 */}
          <path
            d={`M ${scenes
              .slice(0, 7)
              .map((s, idx) => `${45 + idx * 98} ${yPoints[idx]}`)
              .join(' L ')}`}
            fill="none"
            stroke="#52525B"
            strokeWidth="1.75"
            strokeDasharray="5 4"
          />
          {/* Solid Fault Handling Path 08 -> 13 */}
          <path
            ref={solidPathRef}
            d={`M ${scenes
              .slice(7)
              .map((s, idx) => `${45 + (idx + 7) * 98} ${yPoints[idx + 7]}`)
              .join(' L ')}`}
            fill="none"
            stroke="#059669"
            strokeWidth="2.25"
          />
          {scenes.map((s, idx) => {
            const cx = 45 + idx * 98;
            const cy = yPoints[idx];
            const isActive = s.id === activeSceneId;
            return (
              <g
                key={s.id}
                className="cursor-pointer"
                onClick={() => onSelectScene(s.id)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 7 : 5}
                  fill={isActive ? '#D97706' : '#FFFFFF'}
                  stroke={s.flowType === 'solid' ? '#059669' : '#18181B'}
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={72}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isActive ? '#141619' : '#52525B'}
                  fontWeight={isActive ? '700' : '500'}
                >
                  {s.indexLabel} {s.phase.slice(0, 5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
