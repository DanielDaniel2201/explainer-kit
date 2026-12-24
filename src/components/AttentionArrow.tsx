import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, TIMING } from '../theme';

export interface Point2D {
  x: number;
  y: number;
}

export interface AttentionArrowProps {
  /** Starting anchor point (typically the querying token) in stage pixels */
  from: Point2D;
  /** Target anchor point (the attended token) in stage pixels */
  to: Point2D;
  /** Arc lift in pixels above (or below) the chord */
  arcHeight?: number;
  /** Whether the curve bows upward or downward */
  curveDirection?: 'up' | 'down';
  /** Attention strength in [0, 1]; controls stroke thickness and opacity */
  weight?: number;
  /** Stroke and arrowhead color */
  color?: string;
  /** Frame when the arrow starts drawing */
  startFrame?: number;
  /** Draw-in duration in frames */
  durationFrames?: number;
  /** Optional pill label positioned at the apex of the arc */
  label?: string;
  /** Optional dashed style (useful for secondary/weak attention or K-composition) */
  dashed?: boolean;
  /** Stage dimensions matching the parent container */
  stageWidth?: number;
  stageHeight?: number;
}

/**
 * AttentionArrow: Draws an animated curved attention arc from a querying token
 * to the attended key/value position, scaling stroke thickness by attention weight.
 */
export const AttentionArrow: React.FC<AttentionArrowProps> = ({
  from,
  to,
  arcHeight = 170,
  curveDirection = 'up',
  weight = 0.9,
  color = COLORS.accentBlue,
  startFrame = 0,
  durationFrames = TIMING.deliberateFrames,
  label,
  dashed = false,
  stageWidth = 1920,
  stageHeight = 1080,
}) => {
  const frame = useCurrentFrame();
  const uniqueId = React.useId().replace(/:/g, '');
  const progress = progressBetween(frame, startFrame, durationFrames, EDITORIAL_EASE);
  const labelProgress = progressBetween(
    frame,
    startFrame + Math.round(durationFrames * 0.45),
    14,
    EDITORIAL_EASE,
  );

  if (progress <= 0.001) {
    return null;
  }

  const controlX = (from.x + to.x) / 2;
  const actualControlY =
    curveDirection === 'up'
      ? Math.min(from.y, to.y) - arcHeight
      : Math.max(from.y, to.y) + arcHeight;

  const pathD = `M ${from.x} ${from.y} Q ${controlX} ${actualControlY} ${to.x} ${to.y}`;

  // Point on quadratic Bezier at t = progress for the live-moving arrowhead
  const t = progress;
  const oneMinusT = 1 - t;
  const headX = oneMinusT * oneMinusT * from.x + 2 * oneMinusT * t * controlX + t * t * to.x;
  const headY =
    oneMinusT * oneMinusT * from.y + 2 * oneMinusT * t * actualControlY + t * t * to.y;

  // Derivative (tangent) at t for arrowhead angle
  const dX = 2 * oneMinusT * (controlX - from.x) + 2 * t * (to.x - controlX);
  const dY = 2 * oneMinusT * (actualControlY - from.y) + 2 * t * (to.y - actualControlY);
  const angleDeg = (Math.atan2(dY, dX) * 180) / Math.PI;

  // Apex of the quadratic Bezier is at t = 0.5
  const apexX = 0.25 * from.x + 0.5 * controlX + 0.25 * to.x;
  const apexY = 0.25 * from.y + 0.5 * actualControlY + 0.25 * to.y;

  const clampedWeight = Math.min(1, Math.max(0.15, weight));
  const strokeWidth = interpolate(clampedWeight, [0.15, 1], [2.5, 6.5]);
  const strokeOpacity = interpolate(clampedWeight, [0.15, 1], [0.42, 1]);
  const headSize = strokeWidth * 2.4 + 6;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      <svg
        width={stageWidth}
        height={stageHeight}
        viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        style={{ overflow: 'visible', display: 'block' }}
      >
        <defs>
          <filter id={`attn-glow-${uniqueId}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Source origin dot */}
        <circle
          cx={from.x}
          cy={from.y}
          r={Math.max(4, strokeWidth * 0.9)}
          fill={color}
          opacity={strokeOpacity * Math.min(1, progress * 3)}
        />

        {/* Animated arc */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeOpacity={strokeOpacity}
          strokeLinecap="round"
          strokeDasharray={dashed ? '10 9' : '100'}
          pathLength={dashed ? undefined : 100}
          strokeDashoffset={dashed ? undefined : 100 * (1 - progress)}
          filter={`url(#attn-glow-${uniqueId})`}
          style={
            dashed
              ? {
                  clipPath: `inset(0 ${Math.max(0, (1 - progress) * 100)}% 0 0)`,
                }
              : undefined
          }
        />

        {/* Live arrowhead riding the tip of the arc */}
        <g
          transform={`translate(${headX}, ${headY}) rotate(${angleDeg})`}
          opacity={strokeOpacity * Math.min(1, progress * 4)}
        >
          <polygon
            points={`0,0 ${-headSize},${-headSize * 0.56} ${-headSize * 0.72},0 ${-headSize},${headSize * 0.56}`}
            fill={color}
          />
        </g>
      </svg>

      {label && (
        <div
          style={{
            position: 'absolute',
            left: apexX,
            top: apexY + (curveDirection === 'up' ? -24 : 24),
            transform: 'translate(-50%, -50%)',
            opacity: labelProgress,
            fontFamily: FONTS.mono,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.textPrimary,
            backgroundColor: 'rgba(11, 13, 18, 0.94)',
            border: `1.5px solid ${color}`,
            padding: '6px 14px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
            boxShadow: `0 6px 24px rgba(0, 0, 0, 0.65)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
