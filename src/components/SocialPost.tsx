import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, TIMING } from '../theme';
import { GlowBorder } from './GlowBorder';

export interface SocialPostProps {
  authorName: string;
  handle: string;
  /** Optional avatar URL; falls back to crisp monogram badge */
  avatarSrc?: string;
  /** Accent color for monogram fallback */
  avatarColor?: string;
  /** Timestamp or date label, e.g. "Mar 8, 2022" */
  timestamp?: string;
  /** Optional platform badge label */
  platform?: 'X' | 'Threads' | 'Blog';
  /** Post body text or custom JSX (supports inline TextHighlight) */
  content: React.ReactNode;
  /** Optional media image URL */
  imageSrc?: string;
  /** Optional custom media slot (e.g. a mini chart or diagram inside the post) */
  media?: React.ReactNode;
  /** Optional engagement metrics */
  stats?: {
    replies?: string;
    reposts?: string;
    likes?: string;
  };
  /** Card visual theme */
  theme?: 'dark' | 'light';
  /** Card max width in px */
  width?: number;
  /** Frame when the post enters */
  startFrame?: number;
  /** Entrance animation duration in frames */
  durationFrames?: number;
  /** Optional travelling glow border around the post card */
  glowColor?: string;
  glowStartFrame?: number;
  /** Render centered on a full black canvas (true) or as an inline card (false) */
  standalone?: boolean;
}

/**
 * SocialPost: Presents a clean social media post preserving author identity,
 * post copy (with optional TextHighlight spans), and attached media.
 */
export const SocialPost: React.FC<SocialPostProps> = ({
  authorName,
  handle,
  avatarSrc,
  avatarColor = COLORS.accentBlue,
  timestamp,
  platform = 'X',
  content,
  imageSrc,
  media,
  stats,
  theme = 'dark',
  width = 880,
  startFrame = 0,
  durationFrames = TIMING.standardFrames,
  glowColor,
  glowStartFrame = 14,
  standalone = true,
}) => {
  const frame = useCurrentFrame();
  const progress = progressBetween(frame, startFrame, durationFrames, EDITORIAL_EASE);

  const isDark = theme === 'dark';
  const cardBg = isDark ? COLORS.surface : '#FFFFFF';
  const cardText = isDark ? COLORS.textPrimary : '#0F172A';
  const cardMuted = isDark ? COLORS.textSecondary : '#64748B';
  const cardBorder = isDark ? COLORS.border : 'rgba(15, 23, 42, 0.14)';

  const initials = authorName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const cardInner = (
    <div
      style={{
        width,
        maxWidth: '100%',
        backgroundColor: cardBg,
        color: cardText,
        borderRadius: 12,
        border: `1px solid ${cardBorder}`,
        padding: '36px 40px',
        boxSizing: 'border-box',
        fontFamily: FONTS.sans,
      }}
    >
      {/* Header: Avatar + Author + Timestamp */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {avatarSrc ? (
            <Img
              src={avatarSrc}
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: `${avatarColor}18`,
                border: `1px solid ${avatarColor}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 19,
                fontWeight: 600,
                color: avatarColor,
              }}
            >
              {initials}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' }}>
              {authorName}
            </span>
            <span style={{ fontSize: 17, color: cardMuted }}>
              {handle.startsWith('@') ? handle : `@${handle}`}
            </span>
          </div>
        </div>

        {(timestamp || platform) && (
          <div style={{ fontSize: 17, color: cardMuted, whiteSpace: 'nowrap' }}>
            {timestamp ?? platform}
          </div>
        )}
      </div>

      {/* Body text */}
      <div
        style={{
          fontSize: 26,
          lineHeight: 1.55,
          letterSpacing: '-0.01em',
          color: cardText,
          whiteSpace: 'pre-wrap',
        }}
      >
        {content}
      </div>

      {/* Optional attached image or custom visual (no nested card border) */}
      {(imageSrc || media) && (
        <div
          style={{
            marginTop: 28,
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {imageSrc ? (
            <Img
              src={imageSrc}
              style={{ width: '100%', maxHeight: 420, objectFit: 'cover', display: 'block' }}
            />
          ) : (
            media
          )}
        </div>
      )}

      {/* Optional footer stats separated by whitespace, without icons or divider line */}
      {stats && (
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            gap: 32,
            fontSize: 17,
            color: cardMuted,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {stats.replies && <span>{stats.replies} replies</span>}
          {stats.reposts && <span>{stats.reposts} reposts</span>}
          {stats.likes && <span>{stats.likes} likes</span>}
        </div>
      )}
    </div>
  );

  const animatedCard = (
    <div
      style={{
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [22, 0])}px) scale(${interpolate(progress, [0, 1], [0.97, 1])})`,
      }}
    >
      {glowColor ? (
        <GlowBorder color={glowColor} borderRadius={20} startFrame={glowStartFrame}>
          {cardInner}
        </GlowBorder>
      ) : (
        cardInner
      )}
    </div>
  );

  if (!standalone) {
    return animatedCard;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.canvas,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 48,
        boxSizing: 'border-box',
      }}
    >
      {animatedCard}
    </div>
  );
};
