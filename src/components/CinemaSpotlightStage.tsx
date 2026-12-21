import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { StoryboardScene } from '../data/storyboardData';
import { OP_STAGES, OP_SUB_STAGES } from '../data/opJourneyRaw';
import { SvgStoryboardOverlay } from './SvgStoryboardOverlay';
import { InteractiveProductUi } from './InteractiveProductUi';
import { JourneySimState, SPEAKER_NOTES } from '../types/journeySim';

interface CinemaSpotlightStageProps {
  scenes: StoryboardScene[];
  activeSceneId: number;
  isPlaying: boolean;
  showAnnotations: boolean;
  showDialogue: boolean;
  roleFocus: string;
  isFullscreen: boolean;
  playbackIntervalSec: number;
  sim: JourneySimState;
  onUpdateSim: (patch: Partial<JourneySimState>) => void;
  onResetSim: () => void;
  onSelectScene: (sceneId: number) => void;
  onTogglePlay: () => void;
  onToggleAnnotations: () => void;
  onToggleDialogue: () => void;
  onChangeSpeed: (sec: number) => void;
  onCloseFullscreen?: () => void;
}

export const CinemaSpotlightStage: React.FC<CinemaSpotlightStageProps> = ({
  scenes,
  activeSceneId,
  isPlaying,
  showAnnotations,
  showDialogue,
  roleFocus,
  isFullscreen,
  playbackIntervalSec,
  sim,
  onUpdateSim,
  onResetSim,
  onSelectScene,
  onTogglePlay,
  onToggleAnnotations,
  onToggleDialogue,
  onChangeSpeed,
  onCloseFullscreen,
}) => {
  const scene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  const note = SPEAKER_NOTES[scene.id];
  const [cameraPushIn, setCameraPushIn] = useState<boolean>(true);
  const [showSpeakerNotes, setShowSpeakerNotes] = useState<boolean>(true);
  const [loadedSceneId, setLoadedSceneId] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const stageMetaRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => setElapsedSec((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  const formatTimer = (total: number) => {
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  useEffect(() => {
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setLoadedSceneId(scene.id);
    } else {
      setLoadedSceneId(null);
    }
  }, [scene.id]);

  // Scene entrance reveal (runs once per loaded scene)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (imgRef.current && loadedSceneId === scene.id) {
        gsap.killTweensOf(imgRef.current);
        gsap.fromTo(
          imgRef.current,
          {
            scale: 1,
            opacity: 0,
            transformOrigin: `${scene.cameraSpec.focalX}% ${scene.cameraSpec.focalY}%`,
          },
          {
            scale: cameraPushIn ? scene.cameraSpec.pushScale : 1,
            opacity: 1,
            duration: 0.7,
            ease: 'power2.out',
          }
        );
      }

      if (stageMetaRef.current) {
        gsap.killTweensOf(stageMetaRef.current);
        gsap.fromTo(
          stageMetaRef.current,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }
        );
      }
    });

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id, loadedSceneId]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !imgRef.current || loadedSceneId !== scene.id) return;

    gsap.to(imgRef.current, {
      scale: cameraPushIn ? scene.cameraSpec.pushScale : 1,
      transformOrigin: `${scene.cameraSpec.focalX}% ${scene.cameraSpec.focalY}%`,
      duration: 0.65,
      ease: 'power2.out',
    });
  }, [
    cameraPushIn,
    scene.id,
    loadedSceneId,
    scene.cameraSpec.focalX,
    scene.cameraSpec.focalY,
    scene.cameraSpec.pushScale,
  ]);

  useEffect(() => {
    if (!progressBarRef.current) return;
    gsap.killTweensOf(progressBarRef.current);

    if (isPlaying) {
      gsap.fromTo(
        progressBarRef.current,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: playbackIntervalSec,
          ease: 'none',
        }
      );
    } else {
      gsap.set(progressBarRef.current, { scaleX: 0 });
    }
  }, [isPlaying, activeSceneId, playbackIntervalSec]);

  const handlePrev = () => {
    const prevId = scene.id > 1 ? scene.id - 1 : scenes.length;
    onSelectScene(prevId);
  };

  const handleNext = () => {
    const nextId = scene.id < scenes.length ? scene.id + 1 : 1;
    onSelectScene(nextId);
  };

  const content = (
    <div
      className={`${
        isFullscreen
          ? 'mx-auto flex min-h-screen max-w-[1400px] flex-col justify-between gap-4 px-4 py-5 sm:px-8'
          : 'space-y-4'
      }`}
    >
      {/* Top Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-[1.5px] border-[#18181B] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-tech font-bold text-[#141619]">
            第 {scene.indexLabel} / {String(scenes.length).padStart(2, '0')} 幕
          </span>
          <span aria-hidden="true" className="text-[#A1A1AA]">
            ·
          </span>
          <span className="font-semibold text-[#141619]">{scene.stageName}</span>
          <span aria-hidden="true" className="text-[#A1A1AA]">
            /
          </span>
          <span className="font-semibold text-[#2563EB]">{scene.phase}</span>
          <span aria-hidden="true" className="hidden text-[#A1A1AA] sm:inline">
            ·
          </span>
          <span className="hidden text-[#52525B] sm:inline">
            协同角色：{scene.involvedRoles.join(' / ')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCameraPushIn((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              cameraPushIn
                ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#141619] hover:border-[#18181B]'
            }`}
          >
            {cameraPushIn ? (
              <ZoomOut className="h-3.5 w-3.5" />
            ) : (
              <ZoomIn className="h-3.5 w-3.5" />
            )}
            <span>{cameraPushIn ? '镜头推近中' : '全景机位'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAnnotations}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              showAnnotations
                ? 'border-[#18181B] bg-white text-[#141619]'
                : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>SVG 标注</span>
          </button>

          <button
            type="button"
            onClick={onToggleDialogue}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              showDialogue
                ? 'border-[#18181B] bg-white text-[#141619]'
                : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>对白气泡</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSpeakerNotes((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              showSpeakerNotes
                ? 'border-[#18181B] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B]'
            }`}
          >
            <BookOpenText className="h-3.5 w-3.5" />
            <span>演讲者备注</span>
          </button>

          {isFullscreen && onCloseFullscreen && (
            <button
              type="button"
              onClick={onCloseFullscreen}
              className="inline-flex items-center gap-1.5 border border-[#18181B] bg-[#D97706] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#B45309]"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>退出全屏</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="flex flex-col border-[1.5px] border-[#18181B] bg-white shadow-[5px_5px_0px_#18181B] lg:col-span-8">
          {/* Clean Unobstructed Comic Frame with Minimal Reticle & Pins */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E7DF]">
            <img
              key={`stage-img-${scene.id}`}
              ref={imgRef}
              src={scene.imagePath}
              alt={`${scene.indexLabel} ${scene.phase} - ${scene.title}`}
              referrerPolicy="no-referrer"
              onLoad={() => setLoadedSceneId(scene.id)}
              className={`h-full w-full object-cover will-change-transform ${
                loadedSceneId === scene.id ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <SvgStoryboardOverlay
              key={`stage-overlay-${scene.id}`}
              scene={scene}
              showAnnotations={showAnnotations}
              showDialogue={showDialogue}
              active
            />
          </div>

          <div className="h-1 w-full bg-[#EAE8E0]">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#D97706] will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* Scene Metadata */}
          <div ref={stageMetaRef} className="flex-1 bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold tracking-tight text-[#141619] sm:text-xl">
                {scene.indexLabel}. {scene.title}
              </h3>
              <span className="font-mono-tech text-xs text-[#52525B]">
                {scene.flowType === 'solid' ? '实线实时故障流' : '虚线评估与治理流'} · {scene.emotion}
              </span>
            </div>

            <p className="font-editorial mt-2 border-b border-[#E4E2D8] pb-3 text-sm leading-relaxed text-[#27272A]">
              旁白：{scene.narrator}
            </p>

            {showDialogue && (
              <div className="mt-2.5 border border-dashed border-[#A1A1AA] bg-[#F6F5F0]/80 px-3 py-2 text-xs leading-relaxed text-[#3F3F46]">
                <span className="font-semibold text-[#141619]">内心独白：</span>
                {scene.thought.text}
              </div>
            )}

            <div className="mt-3 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
              <div>
                <div className="font-semibold text-[#141619]">用户行为</div>
                <p className="mt-1 leading-relaxed text-[#52525B]">{scene.userAction}</p>
              </div>
              <div>
                <div className="font-semibold text-[#2563EB]">平台系统反馈</div>
                <p className="mt-1 leading-relaxed text-[#52525B]">{scene.systemFeedback}</p>
              </div>
              <div>
                <div className="font-semibold text-[#D97706]">导演镜语说明</div>
                <p className="mt-1 leading-relaxed text-[#52525B]">{scene.directorNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Companion Connected End-to-End Product UI */}
        <aside className="flex flex-col border-[1.5px] border-[#18181B] bg-[#F6F5F0] p-4 shadow-[5px_5px_0px_#18181B] lg:col-span-4">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#D6D3C9] pb-2">
            <span className="text-xs font-bold tracking-tight text-[#141619]">
              全流程联动产品模拟
            </span>
            <span className="font-mono-tech text-[11px] text-[#52525B]">
              SUB-STAGE {scene.indexLabel}
            </span>
          </div>
          <div className="flex-1">
            <InteractiveProductUi
              sceneId={scene.id}
              sim={sim}
              onUpdateSim={onUpdateSim}
              onResetSim={onResetSim}
              onAdvanceScene={onSelectScene}
            />
          </div>
        </aside>
      </div>

      {/* Collapsible Speaker Notes Drawer */}
      {showSpeakerNotes && note && (
        <section
          aria-label="演讲者备注与评审提示"
          className="border-[1.5px] border-[#18181B] bg-[#FFFBEB] px-5 py-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FDE68A] pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#92400E]">
              <BookOpenText className="h-4 w-4" />
              <span>
                演讲者备注 · 第 {scene.indexLabel} 幕（{scene.phase}）
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="h-3.5 w-3.5 text-[#92400E]" />
              <span className="font-mono-tech font-bold text-[#141619]">
                {formatTimer(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="border border-[#18181B] bg-white px-2 py-0.5 text-[11px] font-medium text-[#141619] hover:bg-[#141619] hover:text-white"
              >
                {timerRunning ? '暂停计时' : '开始计时'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSec(0);
                }}
                className="inline-flex items-center text-[#92400E] hover:text-[#141619]"
                aria-label="重置汇报计时器"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div>
              <div className="font-semibold text-[#141619]">讲解要点</div>
              <p className="mt-0.5 leading-relaxed text-[#3F3F46]">{note.talkingPoint}</p>
            </div>
            <div>
              <div className="font-semibold text-[#B45309]">评审建议追问</div>
              <p className="mt-0.5 leading-relaxed text-[#3F3F46]">{note.reviewQuestion}</p>
            </div>
            <div>
              <div className="font-semibold text-[#047857]">下一幕衔接提示</div>
              <p className="mt-0.5 leading-relaxed text-[#3F3F46]">{note.handoffCue}</p>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Chapter Progress Bar + 13-SubStage Scrubber */}
      <div className="space-y-3 border-[1.5px] border-[#18181B] bg-white px-4 py-3">
        {/* 5-Stage Chapter Progress Rail */}
        <div className="flex w-full gap-1">
          {OP_STAGES.map((stage) => {
            const subIds = OP_SUB_STAGES.filter((s) => s.stageId === stage.id);
            const firstAct = subIds[0]?.actId ?? 1;
            const lastAct = subIds[subIds.length - 1]?.actId ?? 1;
            const isCurrentStage = scene.id >= firstAct && scene.id <= lastAct;
            const isPassedStage = scene.id > lastAct;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectScene(firstAct)}
                style={{ flexGrow: subIds.length }}
                className="group flex flex-col gap-1 text-left"
              >
                <div className="h-1.5 w-full overflow-hidden bg-[#EAE8E0]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: isPassedStage
                        ? '100%'
                        : isCurrentStage
                        ? `${((scene.id - firstAct + 1) / subIds.length) * 100}%`
                        : '0%',
                      backgroundColor: stage.color,
                    }}
                  />
                </div>
                <span
                  className={`truncate text-[10px] font-medium ${
                    isCurrentStage
                      ? 'font-bold text-[#141619]'
                      : 'text-[#71717A] group-hover:text-[#141619]'
                  }`}
                >
                  0{stage.order} {stage.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E2D8] pt-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1 border border-[#18181B] bg-white px-3 py-1.5 text-xs font-medium text-[#141619] transition-colors hover:bg-[#141619] hover:text-white whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>上一幕</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className={`inline-flex items-center gap-1.5 border border-[#18181B] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isPlaying
                  ? 'bg-[#D97706] text-white'
                  : 'bg-[#141619] text-[#F6F5F0] hover:bg-[#27272A]'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? '暂停播放' : '自动连播'}</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 border border-[#18181B] bg-white px-3 py-1.5 text-xs font-medium text-[#141619] transition-colors hover:bg-[#141619] hover:text-white whitespace-nowrap"
            >
              <span>下一幕</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <div className="ml-2 hidden items-center gap-1 border border-[#D6D3C9] bg-[#F6F5F0] p-0.5 sm:flex">
              {[
                { label: '5s/幕', val: 5 },
                { label: '8s/幕', val: 8 },
              ].map((sp) => (
                <button
                  key={sp.val}
                  type="button"
                  onClick={() => onChangeSpeed(sp.val)}
                  className={`px-2 py-1 font-mono-tech text-[11px] whitespace-nowrap transition-colors ${
                    playbackIntervalSec === sp.val
                      ? 'bg-white font-semibold text-[#141619] shadow-xs'
                      : 'text-[#52525B] hover:text-[#141619]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="font-mono-tech text-xs text-[#52525B]">
            键盘 ← / → 切换分镜 · Space 自动播放
          </div>
        </div>

        {/* 13-SubStage Selector Grid */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E4E2D8] pt-2.5">
          {scenes.map((s) => {
            const active = s.id === scene.id;
            const roleMuted =
              roleFocus !== 'all' && !s.involvedRoles.includes(roleFocus);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScene(s.id)}
                className={`border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
                    : roleMuted
                    ? 'border-[#E4E2D8] bg-[#F6F5F0] text-[#A1A1AA] opacity-55 hover:opacity-100'
                    : 'border-[#D6D3C9] bg-[#F6F5F0] text-[#52525B] hover:border-[#18181B] hover:text-[#141619]'
                }`}
              >
                <span className="font-mono-tech mr-1">{s.indexLabel}</span>
                <span>{s.phase}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="全屏分镜演示模式"
        className="storyboard-paper-grid fixed inset-0 z-50 overflow-y-auto"
      >
        {content}
      </div>
    );
  }

  return content;
};
