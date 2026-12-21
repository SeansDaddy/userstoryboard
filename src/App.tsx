import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Columns3,
  Eye,
  Film,
  LayoutGrid,
  Maximize,
  MessageSquare,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { STORYBOARD_SCENES } from './data/storyboardData';
import { OP_CONNECTIONS, OP_NODES, OP_ROLES, OP_STAGES, OP_SUB_STAGES } from './data/opJourneyRaw';
import { ComicGridBoard } from './components/ComicGridBoard';
import { FilmstripTimeline } from './components/FilmstripTimeline';
import { CinemaSpotlightStage } from './components/CinemaSpotlightStage';
import { SwimlaneJourneyMap } from './components/SwimlaneJourneyMap';
import { DEFAULT_JOURNEY_SIM, JourneySimState } from './types/journeySim';

type ViewMode = 'grid' | 'filmstrip' | 'cinema';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeSceneId, setActiveSceneId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);
  const [showDialogue, setShowDialogue] = useState<boolean>(true);
  const [roleFocus, setRoleFocus] = useState<string>('all');
  const [playbackIntervalSec, setPlaybackIntervalSec] = useState<number>(5);
  const [sim, setSim] = useState<JourneySimState>(DEFAULT_JOURNEY_SIM);

  const handleUpdateSim = useCallback((patch: Partial<JourneySimState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetSim = useCallback(() => {
    setSim(DEFAULT_JOURNEY_SIM);
  }, []);

  const activeScene =
    STORYBOARD_SCENES.find((s) => s.id === activeSceneId) ?? STORYBOARD_SCENES[0];

  useEffect(() => {
    STORYBOARD_SCENES.forEach((scene) => {
      const img = new window.Image();
      img.src = scene.imagePath;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveSceneId((prev) => (prev < STORYBOARD_SCENES.length ? prev + 1 : 1));
    }, playbackIntervalSec * 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackIntervalSec]);

  const enterFullscreenPresentation = useCallback(() => {
    setIsFullscreen(true);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Graceful fallback to CSS theater overlay
    }
  }, []);

  const exitFullscreenPresentation = useCallback(() => {
    setIsFullscreen(false);
    setIsPlaying(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveSceneId((prev) => (prev < STORYBOARD_SCENES.length ? prev + 1 : 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveSceneId((prev) => (prev > 1 ? prev - 1 : STORYBOARD_SCENES.length));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'Escape' && isFullscreen) {
        e.preventDefault();
        exitFullscreenPresentation();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, exitFullscreenPresentation]);

  const handleOpenSceneInCinema = (sceneId: number) => {
    setActiveSceneId(sceneId);
    setViewMode('cinema');
    const el = document.getElementById('storyboard');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="storyboard-paper-grid min-h-screen text-[#141619]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[#18181B] bg-[#F6F5F0]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#overview"
            className="text-base font-bold tracking-tight text-[#141619] whitespace-nowrap shrink-0 sm:text-lg"
          >
            OP专业服务 · 故事板
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-[#52525B] md:flex"
            aria-label="主导航"
          >
            <a
              href="#overview"
              className="transition-colors hover:text-[#141619] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              旅程概览
            </a>
            <a
              href="#storyboard"
              className="transition-colors hover:text-[#141619] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              十三幕分镜
            </a>
            <a
              href="#swimlane"
              className="transition-colors hover:text-[#141619] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              全景泳道
            </a>
            <a
              href="#matrix"
              className="transition-colors hover:text-[#141619] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              子阶段对照
            </a>
          </nav>

          <button
            type="button"
            onClick={enterFullscreenPresentation}
            className="inline-flex items-center gap-2 border border-[#18181B] bg-[#141619] px-4 py-2 text-xs font-semibold text-[#F6F5F0] transition-colors hover:bg-[#D97706] hover:text-white whitespace-nowrap shrink-0"
          >
            <Maximize className="h-3.5 w-3.5" />
            <span>全屏放映</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-16 px-6 py-10 sm:py-12">
        {/* Section 1: Hero & OP Journey Overview */}
        <section id="overview" className="space-y-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52525B]">
                  <span>OP专业服务平台用户旅程图</span>
                  <span aria-hidden="true">·</span>
                  <span>按 13 个子阶段展开的全景漫画故事板</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tech">v1.0</span>
                </div>

                <h1
                  className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-[#141619] sm:text-4xl lg:text-[42px] lg:leading-[1.15]"
                  style={{ textWrap: 'balance' }}
                >
                  OP 专业服务平台用户旅程：十三子阶段跨角色连续分镜故事板
                </h1>

                <p className="font-editorial mt-4 max-w-2xl text-base leading-relaxed text-[#3F3F46]">
                  严格对齐旅程图中的 5 大阶段、13 个子阶段与 42 个触点节点，逐一拆解为 13 幕连续漫画分镜：从「01 客户电站信息采集」「02 合同管理」「03 只监不控数据」到「04–07 可用度展示/分析/ECO/报告」，再到「08–13 故障监控/上报/日志/定位/处置/确认恢复」实线闭环。
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('cinema');
                    setIsPlaying(true);
                    document
                      .getElementById('storyboard')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 border border-[#18181B] bg-[#141619] px-5 py-2.5 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#D97706] hover:text-white whitespace-nowrap"
                >
                  <Play className="h-4 w-4" />
                  <span>开始 13 幕逐镜连播</span>
                </button>
                <a
                  href="#swimlane"
                  className="inline-flex items-center gap-1.5 border border-[#18181B] bg-white px-4 py-2.5 text-sm font-medium text-[#141619] transition-colors hover:bg-[#EAE8E0] whitespace-nowrap"
                >
                  <span>探索 42 节点全景泳道</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Right Cast & Architecture Card */}
            <aside className="flex flex-col justify-between border-[1.5px] border-[#18181B] bg-white p-5 shadow-[4px_4px_0px_#18181B] lg:col-span-4">
              <div>
                <div className="flex items-center justify-between border-b border-[#E4E2D8] pb-2.5 text-xs">
                  <span className="font-bold text-[#141619]">四方协同角色卡</span>
                  <span className="font-mono-tech text-[#52525B]">4 ROLES · 13 SUB-STAGES</span>
                </div>
                <dl className="mt-3 space-y-2.5 text-xs">
                  {OP_ROLES.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 font-semibold text-[#141619]">
                        <span
                          className="h-2.5 w-2.5 shrink-0"
                          style={{ backgroundColor: r.color }}
                        />
                        <span>{r.name}</span>
                      </dt>
                      <dd className="text-right text-[#52525B]">{r.subtitle}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-4 border-t border-[#E4E2D8] pt-3 text-[11px] leading-relaxed text-[#52525B]">
                分镜结构：子阶段 01–07 为评估、合同、监控与 ECO 周期治理（虚线流）；子阶段 08–13 为实时故障处置与关单闭环（实线流）。
              </div>
            </aside>
          </div>

          {/* 4-Column Structural Metrics Strip */}
          <div className="grid grid-cols-2 border-[1.5px] border-[#18181B] bg-white lg:grid-cols-4">
            <div className="border-b border-r border-[#E4E2D8] p-4 lg:border-b-0">
              <div className="text-xs text-[#52525B]">按子阶段拆解连续分镜</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#141619]">
                {OP_SUB_STAGES.length} <span className="text-xs font-normal text-[#52525B]">幕 ({OP_STAGES.length} 大阶段)</span>
              </div>
            </div>
            <div className="border-b border-[#E4E2D8] p-4 lg:border-b-0 lg:border-r">
              <div className="text-xs text-[#52525B]">跨角色业务触点节点</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#2563EB]">
                {OP_NODES.length} <span className="text-xs font-normal text-[#52525B]">个交互节点</span>
              </div>
            </div>
            <div className="border-r border-[#E4E2D8] p-4">
              <div className="text-xs text-[#52525B]">跨系统与角色流转链路</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#059669]">
                {OP_CONNECTIONS.length} <span className="text-xs font-normal text-[#52525B]">条 (11 实线 / 22 虚线)</span>
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-[#52525B]">覆盖交付协同角色</div>
              <div className="font-mono-tech mt-1 text-2xl font-bold text-[#141619]">
                {OP_ROLES.length} <span className="text-xs font-normal text-[#52525B]">方全链路协作</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive 13-SubStage Comic Storyboard */}
        <section id="storyboard" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-[1.5px] border-[#18181B] bg-white px-4 py-3">
            <div
              className="flex items-center gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-1"
              role="tablist"
              aria-label="分镜展示形态切换"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  viewMode === 'grid'
                    ? 'border border-[#18181B] bg-white font-semibold text-[#141619] shadow-xs'
                    : 'text-[#52525B] hover:text-[#141619]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>漫画分镜网格</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'filmstrip'}
                onClick={() => setViewMode('filmstrip')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  viewMode === 'filmstrip'
                    ? 'border border-[#18181B] bg-white font-semibold text-[#141619] shadow-xs'
                    : 'text-[#52525B] hover:text-[#141619]'
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span>横向叙事长卷</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cinema'}
                onClick={() => setViewMode('cinema')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  viewMode === 'cinema'
                    ? 'border border-[#18181B] bg-white font-semibold text-[#141619] shadow-xs'
                    : 'text-[#52525B] hover:text-[#141619]'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                <span>逐镜放映舞台</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAnnotations((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  showAnnotations
                    ? 'border-[#18181B] bg-[#F6F5F0] text-[#141619]'
                    : 'border-[#D6D3C9] bg-white text-[#52525B]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>SVG 镜语标注</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDialogue((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  showDialogue
                    ? 'border-[#18181B] bg-[#F6F5F0] text-[#141619]'
                    : 'border-[#D6D3C9] bg-white text-[#52525B]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>对白气泡</span>
              </button>

              <div className="mx-1 hidden h-5 w-[1px] bg-[#D6D3C9] sm:block" />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSceneId((prev) =>
                      prev > 1 ? prev - 1 : STORYBOARD_SCENES.length
                    )
                  }
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#18181B] bg-white text-[#141619] hover:bg-[#141619] hover:text-white"
                  aria-label="上一幕"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className={`inline-flex h-8 items-center gap-1.5 border border-[#18181B] px-3 text-xs font-semibold whitespace-nowrap ${
                    isPlaying
                      ? 'bg-[#D97706] text-white'
                      : 'bg-[#141619] text-[#F6F5F0] hover:bg-[#27272A]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>{isPlaying ? '暂停' : '连播'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSceneId((prev) =>
                      prev < STORYBOARD_SCENES.length ? prev + 1 : 1
                    )
                  }
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#18181B] bg-white text-[#141619] hover:bg-[#141619] hover:text-white"
                  aria-label="下一幕"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="ml-1 font-mono-tech text-xs font-semibold text-[#141619] whitespace-nowrap">
                {activeScene.indexLabel} / 13 · {activeScene.phase}
              </span>
            </div>
          </div>

          {/* Role Focus Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#D6D3C9] bg-white px-4 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-semibold text-[#141619]">角色视角聚焦：</span>
              <button
                type="button"
                onClick={() => setRoleFocus('all')}
                className={`border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  roleFocus === 'all'
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B] hover:border-[#18181B]'
                }`}
              >
                全部角色
              </button>
              {OP_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setRoleFocus(role.name)}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    roleFocus === role.name
                      ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                      : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B] hover:border-[#18181B]'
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
            <span className="font-mono-tech text-[11px] text-[#52525B]">
              {roleFocus === 'all'
                ? '高亮全部 13 个子阶段'
                : `仅高亮「${roleFocus}」参与的 ${
                    STORYBOARD_SCENES.filter((s) => s.involvedRoles.includes(roleFocus)).length
                  } 幕`}
            </span>
          </div>

          {viewMode === 'grid' && (
            <ComicGridBoard
              scenes={STORYBOARD_SCENES}
              activeSceneId={activeSceneId}
              showAnnotations={showAnnotations}
              showDialogue={showDialogue}
              roleFocus={roleFocus}
              onSelectScene={handleOpenSceneInCinema}
            />
          )}

          {viewMode === 'filmstrip' && (
            <FilmstripTimeline
              scenes={STORYBOARD_SCENES}
              activeSceneId={activeSceneId}
              showAnnotations={showAnnotations}
              showDialogue={showDialogue}
              roleFocus={roleFocus}
              onSelectScene={(id) => setActiveSceneId(id)}
              onOpenCinema={handleOpenSceneInCinema}
            />
          )}

          {viewMode === 'cinema' && !isFullscreen && (
            <CinemaSpotlightStage
              scenes={STORYBOARD_SCENES}
              activeSceneId={activeSceneId}
              isPlaying={isPlaying}
              showAnnotations={showAnnotations}
              showDialogue={showDialogue}
              roleFocus={roleFocus}
              isFullscreen={false}
              playbackIntervalSec={playbackIntervalSec}
              sim={sim}
              onUpdateSim={handleUpdateSim}
              onResetSim={handleResetSim}
              onSelectScene={(id) => setActiveSceneId(id)}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onToggleAnnotations={() => setShowAnnotations((v) => !v)}
              onToggleDialogue={() => setShowDialogue((v) => !v)}
              onChangeSpeed={(sec) => setPlaybackIntervalSec(sec)}
            />
          )}
        </section>

        {/* Section 3: Full 4-Role x 13-SubStage Panorama Swimlane Map */}
        <section id="swimlane" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#18181B] pb-3">
            <div>
              <div className="text-xs font-medium text-[#52525B]">
                4 角色 × 5 阶段 × 13 子阶段 · 42 节点与 33 条连线全景还原
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#141619]">
                OP 专业服务平台全景旅程泳道图
              </h2>
            </div>
            <span className="text-xs text-[#52525B]">
              点击任意节点高亮上下游连线，并可一键切入对应的 13 幕子阶段分镜
            </span>
          </div>

          <SwimlaneJourneyMap onJumpToAct={handleOpenSceneInCinema} />
        </section>

        {/* Section 4: 13-SubStage Script & Touchpoint Matrix */}
        <section id="matrix" className="scroll-mt-20 space-y-5 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#18181B] pb-3">
            <div>
              <div className="text-xs font-medium text-[#52525B]">十三子阶段全链路分镜脚本总表</div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#141619]">
                子阶段、协同角色与平台触点对照
              </h2>
            </div>
            <span className="text-xs text-[#52525B]">
              点击任意子阶段跳转至对应分镜特写舞台
            </span>
          </div>

          <div className="overflow-x-auto border-[1.5px] border-[#18181B] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-[1.5px] border-[#18181B] bg-[#F6F5F0] text-[#141619]">
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">子阶段 (01–13)</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">所属阶段</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">协同角色</th>
                  <th className="px-4 py-3 font-semibold">包含触点节点</th>
                  <th className="px-4 py-3 font-semibold">平台系统反馈</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2D8]">
                {STORYBOARD_SCENES.map((s) => {
                  const isCurrent = s.id === activeSceneId;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => handleOpenSceneInCinema(s.id)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? 'bg-[#FEF9C3]/40' : 'hover:bg-[#F6F5F0]'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-[#141619] whitespace-nowrap">
                        <span className="font-mono-tech mr-1.5">{s.indexLabel}</span>
                        {s.phase}
                      </td>
                      <td className="px-4 py-3 text-[#52525B] whitespace-nowrap">
                        {s.stageName}
                      </td>
                      <td className="px-4 py-3 text-[#52525B] whitespace-nowrap">
                        {s.involvedRoles.join(' / ')}
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-[#27272A]">
                        {s.nodeNames.join(' · ')}
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-[#27272A]">
                        {s.systemFeedback}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t-[1.5px] border-[#18181B] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-[#52525B]">
          <span>OP专业服务平台用户旅程 Storyboard · 全流程跨角色演示</span>
          <span className="font-mono-tech">快捷键：← / → 切换分镜 · Space 自动播放 · Esc 退出全屏</span>
        </div>
      </footer>

      {isFullscreen && (
        <CinemaSpotlightStage
          scenes={STORYBOARD_SCENES}
          activeSceneId={activeSceneId}
          isPlaying={isPlaying}
          showAnnotations={showAnnotations}
          showDialogue={showDialogue}
          roleFocus={roleFocus}
          isFullscreen
          playbackIntervalSec={playbackIntervalSec}
          sim={sim}
          onUpdateSim={handleUpdateSim}
          onResetSim={handleResetSim}
          onSelectScene={(id) => setActiveSceneId(id)}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onToggleAnnotations={() => setShowAnnotations((v) => !v)}
          onToggleDialogue={() => setShowDialogue((v) => !v)}
          onChangeSpeed={(sec) => setPlaybackIntervalSec(sec)}
          onCloseFullscreen={exitFullscreenPresentation}
        />
      )}
    </div>
  );
}
