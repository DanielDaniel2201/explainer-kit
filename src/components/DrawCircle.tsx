import React from 'react';
import { useCurrentFrame } from 'remotion';
import { NormalizedRect, rectToPercentStyle } from '../lib/coordinates';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, TIMING } from '../theme';

export interface DrawCircleProps {
  /** Normalized bounding box in [0, 1] relative to the parent paper, figure, or stage */
  rect: NormalizedRect;
  /** Frame when the hand-drawn stroke begins */
  startFrame?: number;
  /** Stroke drawing duration in frames */
  durationFrames?: number;
  /** Stroke color (defaults to editorial coral/rose) */
  color?: string;
  /** Stroke thickness in SVG units (viewBox 0..100) */
  strokeWidth?: number;
  /** Optional short callout label anchored near the circle */
  label?: string;
  /** Where to place the optional label */
  labelPosition?: 'top' | 'bottom' | 'left' | 'right';
  /** Subtle tilt in degrees to enhance the organic hand-drawn feel */
  rotationDeg?: number;
}

/**
 * Hand-drawn slightly imperfect oval loop in a 0..100 viewBox.
 * Starts near top-left, loops clockwise past the starting point with a natural
 * marker overshoot just like circling an inflection point on a whiteboard.
 */
const HAND_DRAWN_LOOP_PATH =
  'M 22 14 C 46 3, 86 6, 94 34 C 101 60, 88 89, 54 94 C 21 98, 4 79, 6 50 C 7 25, 25 11, 51 11 C 63 11, 74 14, 80 19';

/**
 * DrawCircle: Animates a hand-drawn oval loop around a data point, metric, or
 * token using normalized 0..1 coordinates.
 */
export const DrawCircle: React.FC<DrawCircleProps> = ({
  rect,
  startFrame = 0,
  durationFrames = TIMING.standardFrames,
  color = COLORS.accentRose,
  strokeWidth = 3.2,
  label,
  labelPosition = 'top',
  rotationDeg = -2,
}) => {
  const frame = useCurrentFrame();
  const progress = progressBetween(frame, startFrame, durationFrames, EDITORIAL_EASE);
  const labelProgress = progressBetween(
    frame,
    startFrame + Math.round(durationFrames * 0.55),
    12,
    EDITORIAL_EASE,
  );

  if (progress <= 0) {
    return null;
  }

  const labelStyleByPosition: Record<NonNullable<DrawCircleProps['labelPosition']>, React.CSSProperties> = {
    top: { left: '50%', bottom: 'calc(100% + 10px)', transform: 'translateX(-50%)' },
    bottom: { left: '50%', top: 'calc(100% + 10px)', transform: 'translateX(-50%)' },
    left: { right: 'calc(100% + 12px)', top: '50%', transform: 'translateY(-50%)' },
    right: { left: 'calc(100% + 12px)', top: '50%', transform: 'translateY(-50%)' },
  };

  return (
    <div
      style={{
        ...rectToPercentStyle(rect),
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          width: '100%',
          height: '100%',
          overflow: 'visible',
          transform: `rotate(${rotationDeg}deg)`,
          filter: `drop-shadow(0 0 8px ${color}55)`,
        }}
      >
        <path
          d={HAND_DRAWN_LOOP_PATH}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          strokeDasharray={progress >= 0.999 ? undefined : '100 100'}
          strokeDashoffset={progress >= 0.999 ? undefined : 100 * (1 - progress)}
        />
      </svg>

      {label && (
        <div
          style={{
            position: 'absolute',
            ...labelStyleByPosition[labelPosition],
            opacity: labelProgress,
            whiteSpace: 'nowrap',
            fontFamily: FONTS.sans,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.textPrimary,
            backgroundColor: 'rgba(11, 13, 18, 0.92)',
            border: `1.5px solid ${color}`,
            padding: '5px 12px',
            borderRadius: 999,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
