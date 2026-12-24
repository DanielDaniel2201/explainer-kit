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
  secondaryColor = COLORS.textPrimary,
  strokeWidth = 2,
  borderRadius = 8,
  startFrame = 0,
  fadeInFrames = TIMING.quickFrames,
  loopSeconds = 3.2,
  beamRatio = 0.24,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const visibility = progressBetween(frame, startFrame, fadeInFrames, EDITORIAL_EASE);
  const loopFrames = Math.max(1, loopSeconds * fps);
  const cycle = (Math.max(0, frame - startFrame) % loopFrames) / loopFrames;

  const beamLen = Math.min(0.5, Math.max(0.1, beamRatio)) * 100;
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
        <linearGradient id={`grad-${uniqueId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="50%" stopColor={secondaryColor} stopOpacity={0.9} />
          <stop offset="100%" stopColor={color} stopOpacity={0.35} />
        </linearGradient>
      </defs>

      {/* Subtle resting hairline */}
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
        strokeWidth={Math.max(1, strokeWidth * 0.6)}
      />

      {/* Single restrained perimeter trace */}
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
