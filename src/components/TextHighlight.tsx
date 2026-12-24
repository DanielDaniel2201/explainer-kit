import React from 'react';
import { useCurrentFrame } from 'remotion';
import { NormalizedRect, rectToPercentStyle } from '../lib/coordinates';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, TIMING } from '../theme';

export type TextHighlightVariant = 'marker' | 'underline';

export interface TextHighlightProps {
  /** Single normalized region in [0, 1] relative to the parent paper or figure */
  rect?: NormalizedRect;
  /** Multiple normalized lines; the sweep automatically flows from one line to the next */
  rects?: NormalizedRect[];
  /** Inline text mode when wrapping text directly in JSX instead of overlaying a screenshot */
  children?: React.ReactNode;
  /** Frame when the left-to-right sweep begins */
  startFrame?: number;
  /** Total sweep duration across all rects in frames */
  durationFrames?: number;
  /** Highlight fill color */
  color?: string;
  /** Highlight opacity (for marker mode) */
  opacity?: number;
  /** 'marker' sweeps a translucent highlighter box; 'underline' draws a bottom highlight bar */
  variant?: TextHighlightVariant;
  /** Blend mode for overlay marker mode ('multiply' keeps black ink crisp on white paper) */
  blendMode?: React.CSSProperties['mixBlendMode'];
  /** Corner radius in px */
  borderRadius?: number;
  /** Thickness of the underline bar in px (for variant='underline') */
  underlineThickness?: number;
}

const SingleHighlightOverlay: React.FC<{
  rect: NormalizedRect;
  progress: number;
  color: string;
  opacity: number;
  variant: TextHighlightVariant;
  blendMode: React.CSSProperties['mixBlendMode'];
  borderRadius: number;
  underlineThickness: number;
}> = ({
  rect,
  progress,
  color,
  opacity,
  variant,
  blendMode,
  borderRadius,
  underlineThickness,
}) => {
  const baseStyle = rectToPercentStyle(rect);

  if (variant === 'underline') {
    return (
      <div style={{ ...baseStyle, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: underlineThickness,
            backgroundColor: color,
            borderRadius: underlineThickness / 2,
            transformOrigin: 'left center',
            transform: `scaleX(${progress})`,
            boxShadow: `0 0 12px ${color}66`,
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...baseStyle,
        pointerEvents: 'none',
        mixBlendMode: blendMode,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: color,
          opacity,
          borderRadius,
          transformOrigin: 'left center',
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  );
};

/**
 * TextHighlight: Sweeps a marker or bottom underline from left to right in sync
 * with narration. Works in normalized-coordinate overlay mode (over paper/figure
 * screenshots) as well as inline mode around JSX text.
 */
export const TextHighlight: React.FC<TextHighlightProps> = ({
  rect,
  rects,
  children,
  startFrame = 0,
  durationFrames = TIMING.standardFrames,
  color = COLORS.highlightYellow,
  opacity = 0.52,
  variant = 'marker',
  blendMode = 'multiply',
  borderRadius = 4,
  underlineThickness = 5,
}) => {
  const frame = useCurrentFrame();
  const normalizedList: NormalizedRect[] = rects ?? (rect ? [rect] : []);

  if (normalizedList.length > 0) {
    const totalLength = normalizedList.reduce((acc, item) => acc + Math.max(item.width, 0.01), 0);
    let cursor = 0;

    return (
      <>
        {normalizedList.map((item, idx) => {
          const weight = Math.max(item.width, 0.01) / totalLength;
          const segStart = startFrame + cursor * durationFrames;
          const segDuration = Math.max(4, weight * durationFrames);
          cursor += weight;
          const progress = progressBetween(frame, segStart, segDuration, EDITORIAL_EASE);

          return (
            <SingleHighlightOverlay
              key={`${idx}-${item.x}-${item.y}`}
              rect={item}
              progress={progress}
              color={color}
              opacity={opacity}
              variant={variant}
              blendMode={blendMode}
              borderRadius={borderRadius}
              underlineThickness={underlineThickness}
            />
          );
        })}
      </>
    );
  }

  // Inline text mode
  const progress = progressBetween(frame, startFrame, durationFrames, EDITORIAL_EASE);
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 4px' }}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: variant === 'underline' ? -2 : 0,
          top: variant === 'underline' ? 'auto' : 0,
          height: variant === 'underline' ? underlineThickness : '100%',
          backgroundColor: color,
          opacity: variant === 'underline' ? 0.95 : opacity,
          borderRadius,
          transformOrigin: 'left center',
          transform: `scaleX(${progress})`,
          zIndex: 0,
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};
