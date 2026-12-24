import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS } from '../theme';

export type TokenRole = 'normal' | 'repeat' | 'query' | 'target' | 'predicted' | 'ellipsis';

export interface TokenItem {
  id: string;
  text: string;
  /** Optional caption shown underneath the token box */
  sublabel?: string;
  /** Visual role determining border/fill styling */
  role?: TokenRole;
  /** Optional probability or score tag shown on reveal (e.g. "94%") */
  score?: string;
  /** Optional explicit reveal frame (overrides automatic stagger) */
  revealFrame?: number;
  /** Optional frame when highlight/role emphasis activates */
  emphasisFrame?: number;
}

export interface TokenLayoutMetrics {
  stageWidth: number;
  stageHeight: number;
  tokenWidth: number;
  tokenHeight: number;
  gap: number;
  /** Vertical center of the token row */
  rowCenterY: number;
  count: number;
}

export interface TokenSlotGeometry {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  topY: number;
  bottomY: number;
}

/**
 * Deterministic layout helper shared between TokenSequence and AttentionArrow
 * so attention arcs attach to exact token top/bottom anchor centers.
 */
export const computeTokenSlots = (metrics: TokenLayoutMetrics): TokenSlotGeometry[] => {
  const { stageWidth, tokenWidth, tokenHeight, gap, rowCenterY, count } = metrics;
  const totalWidth = count * tokenWidth + Math.max(0, count - 1) * gap;
  const startX = (stageWidth - totalWidth) / 2;
  const topY = rowCenterY - tokenHeight / 2;

  return Array.from({ length: count }, (_, index) => {
    const x = startX + index * (tokenWidth + gap);
    return {
      index,
      x,
      y: topY,
      width: tokenWidth,
      height: tokenHeight,
      centerX: x + tokenWidth / 2,
      topY,
      bottomY: topY + tokenHeight,
    };
  });
};

export interface TokenSequenceProps {
  tokens: TokenItem[];
  /** Starting frame for token-by-token reveal */
  startFrame?: number;
  /** Frame gap between successive tokens */
  staggerFrames?: number;
  /** Default frame when role emphasis (repeat/query/target) lights up */
  highlightStartFrame?: number;
  /** Frame when a 'predicted' token flips from '?' to its revealed text */
  predictionRevealFrame?: number;
  /** Optional layout overrides (match with computeTokenSlots when pairing with AttentionArrow) */
  tokenWidth?: number;
  tokenHeight?: number;
  gap?: number;
  rowCenterY?: number;
  stageWidth?: number;
  stageHeight?: number;
  /** Optional SVG/React overlays rendered in the exact same coordinate space (e.g. AttentionArrow) */
  children?: React.ReactNode;
}

const ROLE_STYLES: Record<
  TokenRole,
  { border: string; bg: string; text: string; badge: string }
> = {
  normal: {
    border: 'rgba(255, 255, 255, 0.2)',
    bg: '#11141C',
    text: COLORS.textPrimary,
    badge: COLORS.textSecondary,
  },
  repeat: {
    border: COLORS.highlightAmber,
    bg: 'rgba(245, 158, 11, 0.16)',
    text: '#FEF3C7',
    badge: COLORS.highlightAmber,
  },
  query: {
    border: COLORS.accentBlue,
    bg: 'rgba(56, 189, 248, 0.18)',
    text: '#E0F2FE',
    badge: COLORS.accentBlue,
  },
  target: {
    border: COLORS.accentEmerald,
    bg: 'rgba(52, 211, 153, 0.18)',
    text: '#D1FAE5',
    badge: COLORS.accentEmerald,
  },
  predicted: {
    border: COLORS.accentEmerald,
    bg: 'rgba(52, 211, 153, 0.22)',
    text: '#ECFDF5',
    badge: COLORS.accentEmerald,
  },
  ellipsis: {
    border: 'transparent',
    bg: 'transparent',
    text: COLORS.textMuted,
    badge: COLORS.textMuted,
  },
};

/**
 * TokenSequence: Reveals tokens one by one, highlights repeated/query/target
 * positions, and unveils the predicted next token on cue.
 */
export const TokenSequence: React.FC<TokenSequenceProps> = ({
  tokens,
  startFrame = 0,
  staggerFrames = 8,
  highlightStartFrame = 40,
  predictionRevealFrame = 90,
  tokenWidth = 148,
  tokenHeight = 92,
  gap = 24,
  rowCenterY = 580,
  stageWidth = 1920,
  stageHeight = 1080,
  children,
}) => {
  const frame = useCurrentFrame();

  const slots = computeTokenSlots({
    stageWidth,
    stageHeight,
    tokenWidth,
    tokenHeight,
    gap,
    rowCenterY,
    count: tokens.length,
  });

  return (
    <div
      style={{
        position: 'relative',
        width: stageWidth,
        height: stageHeight,
      }}
    >
      {tokens.map((token, idx) => {
        const slot = slots[idx];
        const role: TokenRole = token.role ?? 'normal';
        const revealAt = token.revealFrame ?? startFrame + idx * staggerFrames;
        const enterProgress = progressBetween(frame, revealAt, 14, EDITORIAL_EASE);

        if (role === 'ellipsis') {
          return (
            <div
              key={token.id}
              style={{
                position: 'absolute',
                left: slot.x,
                top: slot.y,
                width: slot.width,
                height: slot.height,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.mono,
                fontSize: 40,
                letterSpacing: '0.12em',
                color: COLORS.textMuted,
                opacity: enterProgress,
              }}
            >
              {token.text}
            </div>
          );
        }

        const isPredicted = role === 'predicted';
        const emphAt = token.emphasisFrame ?? highlightStartFrame;
        const emphasisProgress =
          role === 'normal'
            ? 0
            : progressBetween(
                frame,
                isPredicted ? predictionRevealFrame : emphAt,
                16,
                EDITORIAL_EASE,
              );

        const activeStyle = ROLE_STYLES[role];
        const baseStyle = ROLE_STYLES.normal;
        const showPredictedValue = !isPredicted || frame >= predictionRevealFrame;

        return (
          <div
            key={token.id}
            style={{
              position: 'absolute',
              left: slot.x,
              top: slot.y,
              width: slot.width,
              height: slot.height,
              opacity: enterProgress,
              transform: `translateY(${interpolate(enterProgress, [0, 1], [16, 0])}px) scale(${
                isPredicted ? interpolate(emphasisProgress, [0, 0.5, 1], [1, 1.07, 1.02]) : 1
              })`,
            }}
          >
            {/* Token tile */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 16,
                backgroundColor: emphasisProgress > 0.15 ? activeStyle.bg : baseStyle.bg,
                border: `${emphasisProgress > 0.15 ? 2.5 : 1.5}px ${
                  isPredicted && !showPredictedValue ? 'dashed' : 'solid'
                } ${emphasisProgress > 0.15 ? activeStyle.border : baseStyle.border}`,
                boxShadow:
                  emphasisProgress > 0.2
                    ? `0 0 ${Math.round(28 * emphasisProgress)}px ${activeStyle.border}44`
                    : '0 8px 24px rgba(0, 0, 0, 0.45)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: token.text.length > 5 ? 24 : 32,
                  fontWeight: 700,
                  color: emphasisProgress > 0.15 ? activeStyle.text : baseStyle.text,
                  letterSpacing: '-0.02em',
                }}
              >
                {showPredictedValue ? token.text : '?'}
              </span>

              {token.score && emphasisProgress > 0.2 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -15,
                    right: -10,
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: '#020617',
                    backgroundColor: activeStyle.badge,
                    padding: '3px 9px',
                    borderRadius: 999,
                    opacity: emphasisProgress,
                  }}
                >
                  {token.score}
                </span>
              )}
            </div>

            {/* Position index & sublabel */}
            <div
              style={{
                marginTop: 14,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              {token.sublabel && (
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 18,
                    fontWeight: 600,
                    color: emphasisProgress > 0.2 ? activeStyle.badge : COLORS.textSecondary,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {token.sublabel}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* Overlay slot for AttentionArrow or custom SVG callouts */}
      {children && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{children}</div>
      )}
    </div>
  );
};
