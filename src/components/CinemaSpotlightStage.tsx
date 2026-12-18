import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { StoryboardScene } from '../data/storyboardData';
import { SvgStoryboardOverlay } from './SvgStoryboardOverlay';
import { InteractiveProductUi } from './InteractiveProductUi';

interface CinemaSpotlightStageProps {
  scenes: StoryboardScene[];
  activeSceneId: number;
  isPlaying: boolean;
  showAnnotations: boolean;
  showDialogue: boolean;
  isFullscreen: boolean;
  playbackIntervalSec: number;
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
  isFullscreen,
  playbackIntervalSec,
  onSelectScene,
  onTogglePlay,
  onToggleAnnotations,
  onToggleDialogue,
  onChangeSpeed,
  onCloseFullscreen,
}) => {
  const scene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  const [cameraPushIn, setCameraPushIn] = useState<boolean>(true);
  const [loadedSceneId, setLoadedSceneId] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const stageMetaRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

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
            duration: 0.75,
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

  // Smooth zoom toggle without re-fading opacity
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

            <div className="mt-2.5 border-b border-[#E4E2D8] pb-2.5 text-xs text-[#52525B]">
              <span className="font-semibold text-[#141619]">本子阶段触点节点：</span>
              {scene.nodeNames.join(' · ')}
            </div>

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

        {/* Companion Interactive Product UI */}
        <aside className="flex flex-col border-[1.5px] border-[#18181B] bg-[#F6F5F0] p-4 shadow-[5px_5px_0px_#18181B] lg:col-span-4">
          <div className="mb-3 flex items-center justify-between border-b border-[#D6D3C9] pb-2">
            <span className="text-xs font-bold tracking-tight text-[#141619]">
              子阶段产品交互模拟
            </span>
            <span className="font-mono-tech text-[11px] text-[#52525B]">
              SUB-STAGE {scene.indexLabel}
            </span>
          </div>
          <div className="flex-1">
            <InteractiveProductUi
              key={scene.id}
              sceneId={scene.id}
              onAdvanceScene={onSelectScene}
            />
          </div>
        </aside>
      </div>

      {/* Bottom 13-SubStage Scrubber & Playback Controls */}
      <div className="space-y-3 border-[1.5px] border-[#18181B] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
            13 个子阶段逐镜进度控制（键盘 ← / → 切换）
          </div>
        </div>

        {/* 13-SubStage Selector Grid */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E4E2D8] pt-2.5">
          {scenes.map((s) => {
            const active = s.id === scene.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScene(s.id)}
                className={`border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#18181B] bg-[#141619] text-[#F6F5F0]'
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
