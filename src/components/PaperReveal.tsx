import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { fitAspectRatio } from '../lib/coordinates';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, SHADOWS, TIMING, VIDEO_CONFIG } from '../theme';
import { CoordinateGridOverlay } from './CoordinateGridOverlay';

export interface PaperRevealProps {
  /** Image URL or staticFile() path to the paper screenshot */
  src?: string;
  /** Optional custom React paper content (useful for crisp vector demos or before taking screenshots) */
  children?: React.ReactNode;
  /** Overlays positioned in normalized 0..1 coordinates relative to the paper page */
  overlay?: React.ReactNode;
  /** Paper title displayed in the minimal top metadata header */
  title?: string;
  /** Short source/citation text, e.g. "Olsson et al., 2022 · Transformer Circuits" */
  citation?: string;
  /** Aspect ratio (width / height) of the paper page. Defaults to 8.5 / 11 (US Letter). */
  aspectRatio?: number;
  /** Max display bounds on the 1920x1080 stage */
  maxWidth?: number;
  maxHeight?: number;
  /** Frame when the paper starts fading in */
  startFrame?: number;
  /** Duration of the reveal animation in frames */
  durationFrames?: number;
  /** Slight vertical travel on reveal in pixels */
  enterOffsetY?: number;
  /** Background tint behind the paper frame */
  borderRadius?: number;
  /** Enable normalized 0..1 grid lines for locating TextHighlight / FigureFocus / DrawCircle */
  showGrid?: boolean;
}

/**
 * PaperReveal: Fades a paper screenshot onto a pure-black canvas while keeping
 * the title and citation readable at a glance. Any element passed in `overlay`
 * shares the exact 0..1 normalized coordinate space of the paper page.
 */
export const PaperReveal: React.FC<PaperRevealProps> = ({
  src,
  children,
  overlay,
  title,
  citation,
  aspectRatio = 8.5 / 11,
  maxWidth = 1120,
  maxHeight = 820,
  startFrame = 0,
  durationFrames = TIMING.deliberateFrames,
  enterOffsetY = 28,
  borderRadius = 12,
  showGrid = false,
}) => {
  const frame = useCurrentFrame();
  const pageProgress = progressBetween(frame, startFrame, durationFrames, EDITORIAL_EASE);
  const metaProgress = progressBetween(
    frame,
    startFrame + Math.round(durationFrames * 0.25),
    Math.round(durationFrames * 0.75),
    EDITORIAL_EASE,
  );

  const hasHeader = Boolean(title || citation);
  const effectiveMaxHeight = hasHeader ? Math.min(maxHeight, VIDEO_CONFIG.height - 210) : maxHeight;
  const pageSize = fitAspectRatio(aspectRatio, maxWidth, effectiveMaxHeight);

  const translateY = interpolate(pageProgress, [0, 1], [enterOffsetY, 0]);
  const scale = interpolate(pageProgress, [0, 1], [0.975, 1]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.canvas,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        padding: '32px 64px',
        boxSizing: 'border-box',
      }}
    >
      {hasHeader && (
        <div
          style={{
            width: Math.max(pageSize.width, 760),
            maxWidth: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 6,
            opacity: metaProgress,
            transform: `translateY(${interpolate(metaProgress, [0, 1], [10, 0])}px)`,
          }}
        >
          {citation && (
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 16,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: COLORS.accentBlue,
              }}
            >
              {citation}
            </div>
          )}
          {title && (
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.textPrimary,
                letterSpacing: '-0.015em',
                lineHeight: 1.25,
              }}
            >
              {title}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: pageSize.width,
          height: pageSize.height,
          borderRadius,
          overflow: 'hidden',
          backgroundColor: COLORS.paperBg,
          boxShadow: SHADOWS.paper,
          border: `1px solid ${COLORS.border}`,
          opacity: pageProgress,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {src ? (
          <Img
            src={src}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>{children}</div>
        )}

        {overlay && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          >
            {overlay}
          </div>
        )}

        <CoordinateGridOverlay visible={showGrid} />
      </div>
    </div>
  );
};
