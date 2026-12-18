import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { StoryboardScene, SceneTone } from '../data/storyboardData';

interface SvgStoryboardOverlayProps {
  scene: StoryboardScene;
  showAnnotations: boolean;
  showDialogue: boolean;
  compact?: boolean;
  active?: boolean;
}

const TONE_HEX: Record<SceneTone, string> = {
  amber: '#D97706',
  cobalt: '#2563EB',
  emerald: '#059669',
  ink: '#18181B',
};

export const SvgStoryboardOverlay: React.FC<SvgStoryboardOverlayProps> = ({
  scene,
  showAnnotations,
  showDialogue,
  compact = false,
  active = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (showAnnotations && svgRef.current) {
        const paths = svgRef.current.querySelectorAll('.svg-callout-line');
        paths.forEach((el) => {
          const path = el as SVGPathElement;
          const length = path.getTotalLength ? path.getTotalLength() : 120;
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length, opacity: 0 },
            {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power2.out',
              delay: active ? 0.12 : 0.05,
            }
          );
        });

        const rings = svgRef.current.querySelectorAll('.svg-reticle-ring');
        gsap.fromTo(
          rings,
          { scale: 0.6, opacity: 0, transformOrigin: 'center center' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'back.out(1.6)',
          }
        );
      }

      if (showDialogue && bubbleRef.current) {
        const items = bubbleRef.current.querySelectorAll('.comic-bubble-anim');
        gsap.fromTo(
          items,
          { y: 8, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.42,
            stagger: 0.12,
            ease: 'power3.out',
          }
        );
      }
    });

    return () => ctx.revert();
  }, [scene.id, showAnnotations, showDialogue, active]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Vector Storyboard Annotation Layer */}
      {showAnnotations && (
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <marker
              id={`arrow-${scene.id}`}
              markerWidth="4"
              markerHeight="4"
              refX="3"
              refY="2"
              orient="auto"
            >
              <path d="M0,0 L4,2 L0,4 Z" fill="#18181B" />
            </marker>
          </defs>

          {/* Subtle Viewfinder Corner Brackets */}
          <g stroke="#18181B" strokeOpacity="0.45" strokeWidth="0.35" fill="none">
            <path d="M 3 7 L 3 3 L 7 3" />
            <path d="M 93 3 L 97 3 L 97 7" />
            <path d="M 3 93 L 3 97 L 7 97" />
            <path d="M 93 97 L 97 97 L 97 93" />
          </g>

          {/* Camera Focal Reticle */}
          <g className="svg-reticle-ring">
            <circle
              cx={scene.cameraSpec.focalX}
              cy={scene.cameraSpec.focalY}
              r={compact ? 3.8 : 3.2}
              fill="none"
              stroke={TONE_HEX[scene.tone]}
              strokeWidth="0.4"
              strokeDasharray="1.2 1"
            />
            <circle
              cx={scene.cameraSpec.focalX}
              cy={scene.cameraSpec.focalY}
              r="0.85"
              fill={TONE_HEX[scene.tone]}
            />
          </g>

          {/* Vector Callout Leader Lines */}
          {scene.svgCallouts.map((c) => {
            const midX = (c.targetX + c.labelX) / 2;
            const pathD = `M ${c.labelX} ${c.labelY} L ${midX} ${c.targetY} L ${c.targetX} ${c.targetY}`;
            return (
              <g key={c.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                  strokeOpacity="0.85"
                  className="svg-callout-line"
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={TONE_HEX[c.tone]}
                  strokeWidth="0.38"
                  className="svg-callout-line"
                />
                <circle
                  cx={c.targetX}
                  cy={c.targetY}
                  r="1.05"
                  fill="#FFFFFF"
                  stroke={TONE_HEX[c.tone]}
                  strokeWidth="0.4"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* HTML Callout Labels (Crisp Typography) */}
      {showAnnotations &&
        scene.svgCallouts.map((c) => (
          <div
            key={c.id}
            style={{
              left: `${c.labelX}%`,
              top: `${c.labelY}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-10 max-w-[190px] border border-[#18181B] bg-[#F6F5F0]/95 px-2 py-0.5 text-[11px] font-medium leading-tight text-[#141619] shadow-[2px_2px_0px_#18181B]"
          >
            <span
              className="mr-1.5 inline-block h-1.5 w-1.5 align-middle"
              style={{ backgroundColor: TONE_HEX[c.tone] }}
            />
            {c.label}
          </div>
        ))}

      {/* Camera Spec Tag (Top Left inside frame) */}
      {showAnnotations && (
        <div className="absolute left-3 top-3 z-10 border border-[#18181B] bg-[#141619]/90 px-2 py-0.5 font-mono-tech text-[10px] tracking-wide text-[#F6F5F0]">
          {scene.cameraSpec.shotType} · {scene.cameraSpec.movement}
        </div>
      )}

      {/* Comic Speech & Thought Bubbles */}
      {showDialogue && !compact && (
        <div ref={bubbleRef} className="absolute inset-0 z-10">
          {/* Speech Bubble */}
          <div
            style={{
              left: `${scene.dialogue.x}%`,
              top: `${scene.dialogue.y}%`,
            }}
            className="comic-bubble-anim absolute max-w-[260px] rounded-xl border-[1.5px] border-[#18181B] bg-white px-3 py-2 shadow-[3px_3px_0px_#18181B]"
          >
            <div className="mb-0.5 text-[10px] font-semibold tracking-wide text-[#52525B]">
              {scene.dialogue.speaker}
            </div>
            <p className="text-xs font-medium leading-snug text-[#141619]">
              “{scene.dialogue.text}”
            </p>
            {/* Comic Speech Tail */}
            <div
              className={`absolute -bottom-2 h-3 w-3 rotate-45 border-b-[1.5px] border-r-[1.5px] border-[#18181B] bg-white ${
                scene.dialogue.align === 'left' ? 'left-5' : 'right-5'
              }`}
            />
          </div>

          {/* Thought Bubble (only shown on spacious spotlight stage) */}
          <div
            style={{
              left: `${scene.thought.x}%`,
              top: `${scene.thought.y}%`,
            }}
            className="comic-bubble-anim absolute hidden max-w-[225px] rounded-2xl border border-dashed border-[#52525B] bg-[#F6F5F0]/95 px-3 py-2 text-[11px] leading-snug text-[#3F3F46] shadow-sm xl:block"
          >
            <span className="mr-1 font-semibold text-[#18181B]">内心独白：</span>
            {scene.thought.text}
          </div>
        </div>
      )}

      {/* Compact Speech Snippet for Grid Panels */}
      {showDialogue && compact && (
        <div className="absolute right-3 top-3 z-10 max-w-[58%] rounded-lg border-[1.5px] border-[#18181B] bg-white/95 px-2.5 py-1.5 shadow-[2px_2px_0px_#18181B]">
          <div className="text-[10px] font-semibold text-[#52525B]">
            {scene.dialogue.speaker}
          </div>
          <p className="line-clamp-2 text-[11px] font-medium leading-snug text-[#141619]">
            “{scene.dialogue.text}”
          </p>
        </div>
      )}
    </div>
  );
};
