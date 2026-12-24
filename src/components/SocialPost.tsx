import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, SHADOWS, TIMING } from '../theme';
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
  const cardBg = isDark ? '#0E1117' : '#FFFFFF';
  const cardText = isDark ? '#F8FAFC' : '#0F172A';
  const cardMuted = isDark ? '#8B949E' : '#64748B';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.14)';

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
        borderRadius: 20,
        border: `1px solid ${cardBorder}`,
        padding: '32px 36px',
        boxSizing: 'border-box',
        boxShadow: SHADOWS.card,
        fontFamily: FONTS.sans,
      }}
    >
      {/* Header: Avatar + Author + Platform */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {avatarSrc ? (
            <Img
              src={avatarSrc}
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                backgroundColor: `${avatarColor}22`,
                border: `1.5px solid ${avatarColor}88`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 700,
                color: avatarColor,
              }}
            >
              {initials}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 23, fontWeight: 700, letterSpacing: '-0.01em' }}>
                {authorName}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: COLORS.accentBlue,
                  color: '#020617',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                ✓
              </span>
            </div>
            <span style={{ fontSize: 18, color: cardMuted, fontFamily: FONTS.mono }}>
              {handle.startsWith('@') ? handle : `@${handle}`}
              {timestamp ? ` · ${timestamp}` : ''}
            </span>
          </div>
        </div>

        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: cardMuted,
            border: `1px solid ${cardBorder}`,
            borderRadius: 8,
            padding: '4px 10px',
            letterSpacing: '0.04em',
          }}
        >
          {platform}
        </div>
      </div>

      {/* Body text */}
      <div
        style={{
          fontSize: 26,
          lineHeight: 1.52,
          letterSpacing: '-0.01em',
          color: cardText,
          whiteSpace: 'pre-wrap',
        }}
      >
        {content}
      </div>

      {/* Optional attached image or custom visual */}
      {(imageSrc || media) && (
        <div
          style={{
            marginTop: 22,
            borderRadius: 14,
            overflow: 'hidden',
            border: `1px solid ${cardBorder}`,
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

      {/* Optional subtle footer stats */}
      {stats && (
        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: `1px solid ${cardBorder}`,
            display: 'flex',
            gap: 36,
            fontSize: 17,
            color: cardMuted,
            fontFamily: FONTS.mono,
          }}
        >
          {stats.replies && <span>💬 {stats.replies}</span>}
          {stats.reposts && <span>↻ {stats.reposts}</span>}
          {stats.likes && <span>♥ {stats.likes}</span>}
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
