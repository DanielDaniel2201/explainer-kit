import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { progressBetween, SMOOTH_IN_OUT } from '../lib/motion';
import { COLORS, TIMING } from '../theme';

export type SlideTransitionMode =
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'crossfade'
  | 'fade-through-black';

export interface SlideTransitionProps {
  /** Outgoing slide / scene */
  from: React.ReactNode;
  /** Incoming slide / scene */
  to: React.ReactNode;
  /** Frame when the transition starts */
  startFrame: number;
  /** Transition length in frames */
  durationFrames?: number;
  /** Motion style: slide shift or crossfade */
  mode?: SlideTransitionMode;
}

/**
 * SlideTransition: Clean Keynote-style transition between two visual scenes,
 * supporting directional slide shifts, crossfade, and fade-through-black.
 */
export const SlideTransition: React.FC<SlideTransitionProps> = ({
  from,
  to,
  startFrame,
  durationFrames = TIMING.standardFrames,
  mode = 'slide-left',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const p = progressBetween(frame, startFrame, durationFrames, SMOOTH_IN_OUT);

  if (p <= 0) {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: COLORS.canvas }}>
        {from}
      </div>
    );
  }

  if (p >= 1) {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: COLORS.canvas }}>
        {to}
      </div>
    );
  }

  let fromStyle: React.CSSProperties = { position: 'absolute', inset: 0 };
  let toStyle: React.CSSProperties = { position: 'absolute', inset: 0 };

  switch (mode) {
    case 'slide-left': {
      fromStyle = {
        ...fromStyle,
        transform: `translateX(${interpolate(p, [0, 1], [0, -width * 0.92])}px) scale(${interpolate(p, [0, 1], [1, 0.96])})`,
        opacity: interpolate(p, [0, 0.85], [1, 0.2], { extrapolateRight: 'clamp' }),
      };
      toStyle = {
        ...toStyle,
        transform: `translateX(${interpolate(p, [0, 1], [width * 0.92, 0])}px)`,
        opacity: interpolate(p, [0, 0.45], [0.4, 1], { extrapolateRight: 'clamp' }),
      };
      break;
    }
    case 'slide-right': {
      fromStyle = {
        ...fromStyle,
        transform: `translateX(${interpolate(p, [0, 1], [0, width * 0.92])}px) scale(${interpolate(p, [0, 1], [1, 0.96])})`,
        opacity: interpolate(p, [0, 0.85], [1, 0.2], { extrapolateRight: 'clamp' }),
      };
      toStyle = {
        ...toStyle,
        transform: `translateX(${interpolate(p, [0, 1], [-width * 0.92, 0])}px)`,
        opacity: interpolate(p, [0, 0.45], [0.4, 1], { extrapolateRight: 'clamp' }),
      };
      break;
    }
    case 'slide-up': {
      fromStyle = {
        ...fromStyle,
        transform: `translateY(${interpolate(p, [0, 1], [0, -height * 0.85])}px) scale(${interpolate(p, [0, 1], [1, 0.97])})`,
        opacity: interpolate(p, [0, 0.85], [1, 0.15], { extrapolateRight: 'clamp' }),
      };
      toStyle = {
        ...toStyle,
        transform: `translateY(${interpolate(p, [0, 1], [height * 0.85, 0])}px)`,
        opacity: interpolate(p, [0, 0.5], [0.4, 1], { extrapolateRight: 'clamp' }),
      };
      break;
    }
    case 'crossfade': {
      fromStyle = {
        ...fromStyle,
        opacity: 1 - p,
        transform: `scale(${interpolate(p, [0, 1], [1, 0.985])})`,
      };
      toStyle = {
        ...toStyle,
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [1.015, 1])})`,
      };
      break;
    }
    case 'fade-through-black': {
      const fromOpacity = interpolate(p, [0, 0.45], [1, 0], { extrapolateRight: 'clamp' });
      const toOpacity = interpolate(p, [0.55, 1], [0, 1], { extrapolateLeft: 'clamp' });
      fromStyle = { ...fromStyle, opacity: fromOpacity };
      toStyle = { ...toStyle, opacity: toOpacity };
      break;
    }
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: COLORS.canvas,
      }}
    >
      <div style={fromStyle}>{from}</div>
      <div style={toStyle}>{to}</div>
    </div>
  );
};
