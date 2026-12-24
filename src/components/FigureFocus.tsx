import React from 'react';
import { Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { fitAspectRatio, NormalizedRect } from '../lib/coordinates';
import { EDITORIAL_EASE, progressBetween, SMOOTH_IN_OUT } from '../lib/motion';
import { COLORS, FONTS, SHADOWS, TIMING } from '../theme';
import { CoordinateGridOverlay } from './CoordinateGridOverlay';
import { GlowBorder } from './GlowBorder';

export interface FigureFocusProps {
  /** Full paper page image URL or staticFile() path */
  pageSrc?: string;
  /** Optional custom React renderer for the paper page (useful when not using a raster screenshot) */
  renderPage?: () => React.ReactNode;
  /** Optional high-resolution cropped figure image to swap in once focused */
  figureSrc?: string;
  /** Normalized [0..1] rectangle of the figure inside the paper page */
  figureRect: NormalizedRect;
  /** Aspect ratio (width / height) of the paper page. Defaults to 8.5 / 11 */
  pageAspectRatio?: number;
  /** Paper resting bounds on the stage */
  pageMaxWidth?: number;
  pageMaxHeight?: number;
  /** Focused figure max bounds on the stage */
  focusMaxWidth?: number;
  focusMaxHeight?: number;
  /** Frame when the figure starts pulling out from the paper */
  focusStartFrame?: number;
  /** Duration of the pull-out zoom animation in frames */
  focusDurationFrames?: number;
  /** Optional frame when the figure glides back into the paper */
  returnStartFrame?: number;
  /** Duration of the return animation in frames */
  returnDurationFrames?: number;
  /** Backdrop dim opacity over the background paper (0..1) */
  dimOpacity?: number;
  /** Optional caption shown underneath the zoomed figure */
  caption?: string;
  /** Optional glowing border around the extracted figure */
  glowColor?: string;
  /** Overlays rendered inside the extracted figure's 0..1 coordinate space (e.g. TextHighlight, DrawCircle) */
  figureOverlay?: React.ReactNode;
  /** Overlays rendered on the underlying paper page's 0..1 coordinate space */
  pageOverlay?: React.ReactNode;
  /** Show normalized 0..1 coordinate grid on the focused figure for measuring overlays */
  showFigureGrid?: boolean;
  /** Show normalized 0..1 coordinate grid on the full paper page for measuring figureRect */
  showPageGrid?: boolean;
}

/**
 * FigureFocus: Lifts a figure or plot out of a paper page using normalized 0..1
 * coordinates, scales and centers it smoothly on screen, dims the original page
 * underneath, and provides a locked 0..1 overlay space on the extracted figure
 * for TextHighlight or DrawCircle annotations.
 */
export const FigureFocus: React.FC<FigureFocusProps> = ({
  pageSrc,
  renderPage,
  figureSrc,
  figureRect,
  pageAspectRatio = 8.5 / 11,
  pageMaxWidth = 1080,
  pageMaxHeight = 920,
  focusMaxWidth = 1480,
  focusMaxHeight = 820,
  focusStartFrame = 18,
  focusDurationFrames = TIMING.deliberateFrames,
  returnStartFrame,
  returnDurationFrames = TIMING.deliberateFrames,
  dimOpacity = 0.78,
  caption,
  glowColor,
  figureOverlay,
  pageOverlay,
  showFigureGrid = false,
  showPageGrid = false,
}) => {
  const frame = useCurrentFrame();
  const { width: stageW, height: stageH } = useVideoConfig();

  const focusIn = progressBetween(frame, focusStartFrame, focusDurationFrames, SMOOTH_IN_OUT);
  const focusOut =
    returnStartFrame !== undefined
      ? progressBetween(frame, returnStartFrame, returnDurationFrames, SMOOTH_IN_OUT)
      : 0;
  const focusProgress = Math.max(0, Math.min(1, focusIn - focusOut));

  // Resting paper geometry centered on the stage
  const pageSize = fitAspectRatio(pageAspectRatio, pageMaxWidth, pageMaxHeight);
  const pageX = (stageW - pageSize.width) / 2;
  const pageY = (stageH - pageSize.height) / 2;

  // Resting figure geometry inside the paper
  const startX = pageX + figureRect.x * pageSize.width;
  const startY = pageY + figureRect.y * pageSize.height;
  const startW = figureRect.width * pageSize.width;
  const startH = figureRect.height * pageSize.height;

  // Target centered figure geometry on the stage
  const figureAspect = startW / Math.max(1, startH);
  const targetSize = fitAspectRatio(
    figureAspect,
    focusMaxWidth,
    caption ? focusMaxHeight - 64 : focusMaxHeight,
  );
  const targetX = (stageW - targetSize.width) / 2;
  const targetY = (stageH - targetSize.height) / 2 - (caption ? 22 : 0);

  // Interpolated figure frame
  const curX = interpolate(focusProgress, [0, 1], [startX, targetX]);
  const curY = interpolate(focusProgress, [0, 1], [startY, targetY]);
  const curW = interpolate(focusProgress, [0, 1], [startW, targetSize.width]);
  const curH = interpolate(focusProgress, [0, 1], [startH, targetSize.height]);
  const scale = curW / Math.max(1, startW);

  const pageScaleBack = interpolate(focusProgress, [0, 1], [1, 0.965]);
  const captionOpacity = progressBetween(
    frame,
    focusStartFrame + Math.round(focusDurationFrames * 0.55),
    14,
    EDITORIAL_EASE,
  ) * (1 - focusOut);

  const renderPaperContent = () =>
    pageSrc ? (
      <Img
        src={pageSrc}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    ) : (
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        {renderPage?.()}
      </div>
    );

  const figureCard = (
    <div
      style={{
        position: 'relative',
        width: curW,
        height: curH,
        borderRadius: interpolate(focusProgress, [0, 1], [4, 14]),
        overflow: 'hidden',
        backgroundColor: COLORS.paperBg,
        boxShadow:
          focusProgress > 0.01
            ? `0 ${Math.round(32 * focusProgress)}px ${Math.round(96 * focusProgress)}px rgba(0, 0, 0, ${0.85 * focusProgress})`
            : 'none',
        border: `1px solid rgba(255, 255, 255, ${0.18 * focusProgress})`,
      }}
    >
      {figureSrc ? (
        <Img
          src={figureSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            left: -figureRect.x * pageSize.width * scale,
            top: -figureRect.y * pageSize.height * scale,
            width: pageSize.width,
            height: pageSize.height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {renderPaperContent()}
        </div>
      )}

      {figureOverlay && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          {figureOverlay}
        </div>
      )}

      <CoordinateGridOverlay visible={showFigureGrid} />
    </div>
  );

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.canvas,
        overflow: 'hidden',
      }}
    >
      {/* Background full paper page */}
      <div
        style={{
          position: 'absolute',
          left: pageX,
          top: pageY,
          width: pageSize.width,
          height: pageSize.height,
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: COLORS.paperBg,
          boxShadow: SHADOWS.paper,
          transform: `scale(${pageScaleBack})`,
          transformOrigin: 'center center',
        }}
      >
        {renderPaperContent()}
        {pageOverlay && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {pageOverlay}
          </div>
        )}
        <CoordinateGridOverlay visible={showPageGrid} />
      </div>

      {/* Backdrop dim layer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: COLORS.canvas,
          opacity: focusProgress * dimOpacity,
          pointerEvents: 'none',
        }}
      />

      {/* Extracted & zoomed figure */}
      <div
        style={{
          position: 'absolute',
          left: curX,
          top: curY,
          opacity: focusProgress > 0.001 || Boolean(figureOverlay) ? 1 : 0,
        }}
      >
        {glowColor ? (
          <GlowBorder
            color={glowColor}
            borderRadius={Math.round(interpolate(focusProgress, [0, 1], [4, 14]))}
            startFrame={focusStartFrame + Math.round(focusDurationFrames * 0.45)}
            fadeInFrames={12}
          >
            {figureCard}
          </GlowBorder>
        ) : (
          figureCard
        )}
      </div>

      {/* Optional bottom caption */}
      {caption && focusProgress > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: curY + curH + 22,
            transform: `translateX(-50%) translateY(${interpolate(captionOpacity, [0, 1], [8, 0])}px)`,
            opacity: captionOpacity,
            fontFamily: FONTS.sans,
            fontSize: 22,
            fontWeight: 500,
            color: COLORS.textSecondary,
            backgroundColor: 'rgba(11, 13, 18, 0.85)',
            border: `1px solid ${COLORS.border}`,
            padding: '8px 20px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};
