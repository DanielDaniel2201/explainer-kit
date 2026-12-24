import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { NormalizedRect, rectToPercentStyle } from '../lib/coordinates';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, TIMING } from '../theme';

export interface GlowBorderProps {
  /** Optional wrapped element (card, image, screenshot). Omit if using `rect` overlay mode. */
  children?: React.ReactNode;
  /** Optional normalized 0..1 rectangle for overlaying directly on a paper/stage */
  rect?: NormalizedRect;
  /** Primary glow beam color */
  color?: string;
  /** Secondary tail color */
  secondaryColor?: string;
  /** Stroke thickness in px */
  strokeWidth?: number;
  /** Corner radius in px */
  borderRadius?: number;
  /** Frame when the glow border fades in */
  startFrame?: number;
  /** Fade-in duration in frames */
  fadeInFrames?: number;
  /** Seconds per full loop around the perimeter */
  loopSeconds?: number;
  /** Fraction of perimeter illuminated by the travelling light streak (0.1..0.6) */
  beamRatio?: number;
  /** Extra style for the wrapper container */
  style?: React.CSSProperties;
}

/**
 * GlowBorder: Sends a restrained luminous streak gliding around the border of
 * a card, screenshot, or normalized region to draw the viewer's eye cleanly.
 */
export const GlowBorder: React.FC<GlowBorderProps> = ({
  children,
  rect,
  color = COLORS.accentBlue,
  secondaryColor = '#E0F2FE',
  strokeWidth = 3,
  borderRadius = 14,
  startFrame = 0,
  fadeInFrames = TIMING.quickFrames,
  loopSeconds = 2.6,
  beamRatio = 0.28,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const visibility = progressBetween(frame, startFrame, fadeInFrames, EDITORIAL_EASE);
  const loopFrames = Math.max(1, loopSeconds * fps);
  const cycle = ((Math.max(0, frame - startFrame) % loopFrames) / loopFrames);

  // Use normalized pathLength=100 so the beam length is always resolution-independent.
  const beamLen = Math.min(0.65, Math.max(0.08, beamRatio)) * 100;
  const dashOffset = -cycle * 100;
  const uniqueId = React.useId().replace(/:/g, '');

  const svgOverlay = (
    <svg
      style={{
        position: 'absolute',
        inset: -strokeWidth,
        width: `calc(100% + ${strokeWidth * 2}px)`,
        height: `calc(100% + ${strokeWidth * 2}px)`,
        pointerEvents: 'none',
        overflow: 'visible',
        opacity: visibility,
      }}
    >
      <defs>
        <filter id={`glow-${uniqueId}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`grad-${uniqueId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={secondaryColor} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
      </defs>

      {/* Subtle resting rim */}
      <rect
        x={strokeWidth}
        y={strokeWidth}
        width={`calc(100% - ${strokeWidth * 2}px)`}
        height={`calc(100% - ${strokeWidth * 2}px)`}
        rx={borderRadius}
        ry={borderRadius}
        fill="none"
        stroke={color}
        strokeOpacity={0.28}
        strokeWidth={Math.max(1.5, strokeWidth * 0.65)}
      />

      {/* Travelling luminous streak */}
      <rect
        x={strokeWidth}
        y={strokeWidth}
        width={`calc(100% - ${strokeWidth * 2}px)`}
        height={`calc(100% - ${strokeWidth * 2}px)`}
        rx={borderRadius}
        ry={borderRadius}
        fill="none"
        stroke={`url(#grad-${uniqueId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${beamLen} ${100 - beamLen}`}
        strokeDashoffset={dashOffset}
        filter={`url(#glow-${uniqueId})`}
      />

      {/* Second subtle opposite streak for balanced flow */}
      <rect
        x={strokeWidth}
        y={strokeWidth}
        width={`calc(100% - ${strokeWidth * 2}px)`}
        height={`calc(100% - ${strokeWidth * 2}px)`}
        rx={borderRadius}
        ry={borderRadius}
        fill="none"
        stroke={color}
        strokeOpacity={0.55}
        strokeWidth={strokeWidth * 0.8}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${beamLen * 0.55} ${100 - beamLen * 0.55}`}
        strokeDashoffset={dashOffset - 50}
        filter={`url(#glow-${uniqueId})`}
      />
    </svg>
  );

  if (rect && !children) {
    return (
      <div
        style={{
          ...rectToPercentStyle(rect),
          borderRadius,
          pointerEvents: 'none',
          ...style,
        }}
      >
        {svgOverlay}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        borderRadius,
        ...style,
      }}
    >
      {children}
      {svgOverlay}
    </div>
  );
};
