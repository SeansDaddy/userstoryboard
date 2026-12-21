import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { StoryboardScene, SceneTone } from '../data/storyboardData';

interface SvgStoryboardOverlayProps {
  scene: StoryboardScene;
  showAnnotations: boolean;
  showDialogue: boolean;
  compact?: boolean;
  active?: boolean;
}

interface TailGeometry {
  leftPx: number;
  topPx: number;
  maxWidthPx: number;
  width: number;
  height: number;
  tailFillPath: string;
  tailStrokePath: string;
  shadowPath: string;
  seamMaskPath: string;
  originX: number;
  originY: number;
}

const TONE_HEX: Record<SceneTone, string> = {
  amber: '#D97706',
  cobalt: '#2563EB',
  emerald: '#059669',
  ink: '#18181B',
};

function computeBubbleAndTail(
  containerW: number,
  containerH: number,
  bubbleW: number,
  bubbleH: number,
  safeZone: StoryboardScene['dialogue']['safeZone'],
  tailX: number,
  tailY: number,
  compact: boolean
): TailGeometry {
  const zoneLeft = (safeZone.left / 100) * containerW;
  const zoneRight = (safeZone.right / 100) * containerW;
  const zoneTop = (safeZone.top / 100) * containerH;
  const zoneBottom = (safeZone.bottom / 100) * containerH;

  const zoneW = Math.max(72, zoneRight - zoneLeft);
  const zoneH = Math.max(36, zoneBottom - zoneTop);
  const zoneCenterX = (zoneLeft + zoneRight) / 2;

  const effectiveW = Math.min(bubbleW, zoneW);
  const effectiveH = bubbleH;

  // Snap bubble toward the speaker's side of the safe zone so any growth stays strictly
  // INSIDE the empty safe zone and NEVER expands across a character's face.
  const speakerIsRight = tailX > zoneRight - 2;
  const speakerIsLeft = tailX < zoneLeft + 2;
  const speakerIsBelow = tailY > zoneBottom - 2;

  let leftPx: number;
  if (speakerIsRight) {
    leftPx = zoneRight - effectiveW;
  } else if (speakerIsLeft) {
    leftPx = zoneLeft;
  } else {
    leftPx = zoneCenterX - effectiveW / 2;
  }
  // Hard clamp inside safeZone horizontally
  leftPx = Math.max(zoneLeft, Math.min(zoneRight - effectiveW, leftPx));

  let topPx: number;
  if (speakerIsBelow) {
    topPx = zoneBottom - effectiveH;
  } else {
    topPx = zoneTop + (zoneH - effectiveH) / 2;
  }
  // Hard clamp inside safeZone vertically (never spill below bottom into faces)
  topPx = Math.max(4, Math.min(Math.max(4, zoneBottom - effectiveH), topPx));

  const rightPx = leftPx + effectiveW;
  const bottomPx = topPx + effectiveH;
  const cx = (leftPx + rightPx) / 2;
  const cy = (topPx + bottomPx) / 2;

  const dx = tailX - cx;
  const dy = tailY - cy;
  const dist = Math.hypot(dx, dy);

  if (dist < 4) {
    return {
      leftPx,
      topPx,
      maxWidthPx: zoneW,
      width: containerW,
      height: containerH,
      tailFillPath: '',
      tailStrokePath: '',
      shadowPath: '',
      seamMaskPath: '',
      originX: cx,
      originY: cy,
    };
  }

  const maxTailReach = compact ? 36 : 62;
  const normDx = dx / dist;
  const normDy = dy / dist;

  // Exit from the side facing the speaker (prioritize the axis that crosses out of safeZone)
  const exitsRight = speakerIsRight && !speakerIsBelow;
  const exitsLeft = speakerIsLeft && !speakerIsBelow;
  const exitsBottom = speakerIsBelow;

  const halfBase = compact ? 5.5 : 8;
  const cornerInset = compact ? 9 : 14;

  let b1x = cx;
  let b1y = cy;
  let b2x = cx;
  let b2y = cy;
  let edgeX = cx;
  let edgeY = cy;
  let curveOffsetX = 0;
  let curveOffsetY = 0;
  let exitHorizontal = false;
  let exitPositive = true;

  const relX = Math.abs(dx) / Math.max(effectiveW / 2, 1);
  const relY = Math.abs(dy) / Math.max(effectiveH / 2, 1);

  if ((exitsRight || exitsLeft) || (!exitsBottom && relX >= relY)) {
    exitHorizontal = true;
    exitPositive = dx >= 0;
    edgeX = exitPositive ? rightPx : leftPx;
    edgeY = Math.max(
      topPx + Math.min(cornerInset + halfBase, effectiveH / 2 - 2),
      Math.min(bottomPx - Math.min(cornerInset + halfBase, effectiveH / 2 - 2), cy + normDy * Math.min(effectiveH * 0.45, 18))
    );
    b1x = edgeX;
    b1y = edgeY - halfBase;
    b2x = edgeX;
    b2y = edgeY + halfBase;
    curveOffsetY = compact ? 2.5 : 4.5;
  } else {
    exitHorizontal = false;
    exitPositive = dy >= 0;
    edgeY = exitPositive ? bottomPx : topPx;
    edgeX = Math.max(
      leftPx + Math.min(cornerInset + halfBase, effectiveW / 2 - 2),
      Math.min(rightPx - Math.min(cornerInset + halfBase, effectiveW / 2 - 2), cx + normDx * Math.min(effectiveW * 0.45, 38))
    );
    b1x = edgeX - halfBase;
    b1y = edgeY;
    b2x = edgeX + halfBase;
    b2y = edgeY;
    curveOffsetX = dx >= 0 ? (compact ? 2.5 : 4.5) : compact ? -2.5 : -4.5;
  }

  const edgeToTargetDist = Math.hypot(tailX - edgeX, tailY - edgeY);
  const actualReach = Math.min(maxTailReach, Math.max(compact ? 10 : 14, edgeToTargetDist));
  const tipDirX = (tailX - edgeX) / Math.max(edgeToTargetDist, 1);
  const tipDirY = (tailY - edgeY) / Math.max(edgeToTargetDist, 1);
  const tipX = edgeX + tipDirX * actualReach;
  const tipY = edgeY + tipDirY * actualReach;

  const tuckX = exitHorizontal ? (exitPositive ? -1.5 : 1.5) : 0;
  const tuckY = !exitHorizontal ? (exitPositive ? -1.5 : 1.5) : 0;

  const mid1x = (b1x + tipX) / 2 + curveOffsetX;
  const mid1y = (b1y + tipY) / 2 + curveOffsetY;
  const mid2x = (b2x + tipX) / 2 + curveOffsetX * 0.35;
  const mid2y = (b2y + tipY) / 2 + curveOffsetY * 0.35;

  const tailFillPath = `M ${b1x + tuckX} ${b1y + tuckY} Q ${mid1x} ${mid1y} ${tipX} ${tipY} Q ${mid2x} ${mid2y} ${b2x + tuckX} ${b2y + tuckY} Z`;
  const tailStrokePath = `M ${b1x} ${b1y} Q ${mid1x} ${mid1y} ${tipX} ${tipY} Q ${mid2x} ${mid2y} ${b2x} ${b2y}`;
  const shadowOffset = compact ? 1.8 : 2.5;
  const shadowPath = `M ${b1x + tuckX + shadowOffset} ${b1y + tuckY + shadowOffset} Q ${mid1x + shadowOffset} ${mid1y + shadowOffset} ${tipX + shadowOffset} ${tipY + shadowOffset} Q ${mid2x + shadowOffset} ${mid2y + shadowOffset} ${b2x + tuckX + shadowOffset} ${b2y + tuckY + shadowOffset} Z`;

  // White seam patch right over the bubble's 1.5px black border midline between b1 and b2
  const seamMaskPath = exitHorizontal
    ? `M ${edgeX + (exitPositive ? -0.75 : 0.75)} ${b1y + 0.6} L ${edgeX + (exitPositive ? -0.75 : 0.75)} ${b2y - 0.6}`
    : `M ${b1x + 0.6} ${edgeY + (exitPositive ? -0.75 : 0.75)} L ${b2x - 0.6} ${edgeY + (exitPositive ? -0.75 : 0.75)}`;

  return {
    leftPx,
    topPx,
    maxWidthPx: zoneW,
    width: containerW,
    height: containerH,
    tailFillPath,
    tailStrokePath,
    shadowPath,
    seamMaskPath,
    originX: tipX,
    originY: tipY,
  };
}

export const SvgStoryboardOverlay: React.FC<SvgStoryboardOverlayProps> = ({
  scene,
  showAnnotations,
  showDialogue,
  compact = false,
  active = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const bubbleAnimRef = useRef<HTMLDivElement | null>(null);
  const bubbleBoxRef = useRef<HTMLDivElement | null>(null);
  const [geom, setGeom] = useState<TailGeometry | null>(null);

  useLayoutEffect(() => {
    if (!showDialogue) {
      setGeom(null);
      return;
    }

    const update = () => {
      const container = containerRef.current;
      const bubble = bubbleBoxRef.current;
      if (!container || !bubble) return;

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      const { safeZone } = scene.dialogue;
      const maxW = Math.max(72, ((safeZone.right - safeZone.left) / 100) * cw);
      // Apply safe-zone maxWidth before measuring height so wrapping is exact
      bubble.style.maxWidth = `${Math.floor(maxW)}px`;

      const bw = bubble.offsetWidth;
      const bh = bubble.offsetHeight;
      if (bw <= 0 || bh <= 0) return;

      const tailX = (scene.dialogue.tailX / 100) * cw;
      const tailY = (scene.dialogue.tailY / 100) * ch;

      setGeom(
        computeBubbleAndTail(
          cw,
          ch,
          bw,
          bh,
          safeZone,
          tailX,
          tailY,
          compact
        )
      );
    };

    update();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);

    return () => {
      ro?.disconnect();
    };
  }, [
    scene.id,
    scene.dialogue.safeZone.left,
    scene.dialogue.safeZone.top,
    scene.dialogue.safeZone.right,
    scene.dialogue.safeZone.bottom,
    scene.dialogue.tailX,
    scene.dialogue.tailY,
    scene.dialogue.text,
    scene.dialogue.speaker,
    showDialogue,
    compact,
  ]);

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
          const length = path.getTotalLength ? path.getTotalLength() : 100;
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length, opacity: 0 },
            {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power2.out',
              delay: active ? 0.1 : 0.04,
            }
          );
        });
      }

      if (showDialogue && bubbleAnimRef.current) {
        gsap.fromTo(
          bubbleAnimRef.current,
          { opacity: 0, scale: 0.88 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.42,
            ease: 'back.out(1.65)',
          }
        );
      }
    });

    return () => ctx.revert();
  }, [scene.id, showAnnotations, showDialogue, active]);

  // Keep SVG callouts strictly organized in clean non-overlapping bottom-band anchors
  const arrangedCallouts = scene.svgCallouts.slice(0, compact ? 2 : 3).map((c, idx, arr) => {
    const spread =
      arr.length === 1
        ? [50]
        : arr.length === 2
        ? [34, 72]
        : [22, 52, 82];
    const safeLabelX = spread[idx] ?? c.labelX;
    const safeLabelY = compact ? 86 : 80;
    return { ...c, safeLabelX, safeLabelY };
  });

  const { safeZone } = scene.dialogue;
  const fallbackWidthPct = Math.max(20, safeZone.right - safeZone.left);
  const bubbleLeftStyle = geom ? `${geom.leftPx}px` : `${safeZone.left}%`;
  const bubbleTopStyle = geom ? `${geom.topPx}px` : `${safeZone.top}%`;

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Vector Storyboard Annotation Layer */}
      {showAnnotations && (
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Subtle Viewfinder Corner Brackets */}
          <g stroke="#18181B" strokeOpacity="0.32" strokeWidth="0.3" fill="none">
            <path d="M 2.5 6.5 L 2.5 2.5 L 6.5 2.5" />
            <path d="M 93.5 2.5 L 97.5 2.5 L 97.5 6.5" />
            <path d="M 2.5 93.5 L 2.5 97.5 L 6.5 97.5" />
            <path d="M 93.5 97.5 L 97.5 97.5 L 97.5 93.5" />
          </g>

          {/* Subtle Camera Focal Ring (full stage only) */}
          {!compact && (
            <g opacity="0.72">
              <circle
                cx={scene.cameraSpec.focalX}
                cy={scene.cameraSpec.focalY}
                r="2.6"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.55"
              />
              <circle
                cx={scene.cameraSpec.focalX}
                cy={scene.cameraSpec.focalY}
                r="2.6"
                fill="none"
                stroke={TONE_HEX[scene.tone]}
                strokeWidth="0.32"
                strokeDasharray="1.1 0.9"
              />
            </g>
          )}

          {/* Clean Elbow Callout Leader Lines */}
          {arrangedCallouts.map((c) => {
            const bendY = Math.min(c.safeLabelY - 6, Math.max(c.targetY + 5, c.safeLabelY - 12));
            const pathD = `M ${c.safeLabelX} ${c.safeLabelY} L ${c.safeLabelX} ${bendY} L ${c.targetX} ${c.targetY}`;
            return (
              <g key={c.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.65"
                  strokeOpacity="0.88"
                  className="svg-callout-line"
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={TONE_HEX[c.tone]}
                  strokeWidth="0.34"
                  className="svg-callout-line"
                />
                <circle
                  cx={c.targetX}
                  cy={c.targetY}
                  r={compact ? 0.95 : 1.05}
                  fill="#FFFFFF"
                  stroke={TONE_HEX[c.tone]}
                  strokeWidth="0.4"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Clean Bottom-Band Callout Tags */}
      {showAnnotations &&
        arrangedCallouts.map((c) => (
          <div
            key={c.id}
            style={{
              left: `${c.safeLabelX}%`,
              top: `${c.safeLabelY}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute z-10 flex items-center gap-1 whitespace-nowrap border border-[#18181B] bg-[#F6F5F0]/95 shadow-[1.5px_1.5px_0px_#18181B] ${
              compact
                ? 'max-w-[44%] px-1.5 py-0.5 text-[9.5px] font-medium'
                : 'max-w-[205px] px-2 py-0.5 text-[10.5px] font-medium'
            } text-[#141619]`}
          >
            <span
              className="h-1.5 w-1.5 shrink-0"
              style={{ backgroundColor: TONE_HEX[c.tone] }}
            />
            <span className="truncate">{c.label}</span>
          </div>
        ))}

      {/* Slim Camera Spec Pill (Bottom-Left on Full Stage only) */}
      {showAnnotations && !compact && (
        <div className="absolute bottom-2.5 left-3 z-10 border border-[#18181B] bg-[#141619]/88 px-2 py-0.5 font-mono-tech text-[9.5px] tracking-wide text-[#F6F5F0]">
          {scene.cameraSpec.shotType}
        </div>
      )}

      {/* Speaker-Anchored Comic Speech Bubble (strictly clamped to face-free safeZone) */}
      {showDialogue && (
        <div
          ref={bubbleAnimRef}
          className="absolute inset-0 z-20"
          style={
            geom
              ? { transformOrigin: `${geom.originX}px ${geom.originY}px` }
              : undefined
          }
        >
          {/* Tail shadow (under the bubble body) */}
          {geom && geom.shadowPath && (
            <svg
              width={geom.width}
              height={geom.height}
              viewBox={`0 0 ${geom.width} ${geom.height}`}
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path d={geom.shadowPath} fill="#18181B" />
            </svg>
          )}

          {/* Speech Bubble Body */}
          <div
            ref={bubbleBoxRef}
            style={{
              left: bubbleLeftStyle,
              top: bubbleTopStyle,
              maxWidth: geom ? `${Math.floor(geom.maxWidthPx)}px` : `${fallbackWidthPct}%`,
              boxShadow: compact
                ? '1.8px 1.8px 0px #18181B'
                : '2.5px 2.5px 0px #18181B',
            }}
            className={`absolute border-[1.5px] border-[#18181B] bg-white ${
              compact
                ? 'rounded-[10px] px-2 py-1'
                : 'rounded-[14px] px-2.5 py-1.5'
            }`}
          >
            <div
              className={`flex items-center gap-1 font-semibold tracking-wide text-[#52525B] ${
                compact ? 'text-[8.5px] leading-tight' : 'mb-0.5 text-[10px] leading-tight'
              }`}
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: TONE_HEX[scene.tone] }}
              />
              <span className="truncate">{scene.dialogue.speaker}</span>
            </div>
            <p
              className={`font-medium text-[#141619] ${
                compact
                  ? 'line-clamp-2 text-[9.5px] leading-[1.28]'
                  : 'text-[11.5px] leading-[1.35]'
              }`}
            >
              “{scene.dialogue.text}”
            </p>
          </div>

          {/* Crisp white tail + open ink outline + border seam mask (above bubble shadow) */}
          {geom && geom.tailFillPath && (
            <svg
              width={geom.width}
              height={geom.height}
              viewBox={`0 0 ${geom.width} ${geom.height}`}
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                d={geom.seamMaskPath}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.6"
                strokeLinecap="square"
              />
              <path d={geom.tailFillPath} fill="#FFFFFF" />
              <path
                d={geom.tailStrokePath}
                fill="none"
                stroke="#18181B"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      )}
    </div>
  );
};
