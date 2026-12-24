import { Easing, interpolate, spring } from 'remotion';

/**
 * Smooth editorial easing curve (fast departure, silky deceleration).
 */
export const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Crisp ease-in-out for slide transitions and focus moves.
 */
export const SMOOTH_IN_OUT = Easing.bezier(0.4, 0, 0.2, 1);

/**
 * Convert seconds to frames at a given fps.
 */
export const sec = (seconds: number, fps = 30): number => Math.round(seconds * fps);

/**
 * Normalized 0 -> 1 progress over a frame window with editorial easing.
 */
export const progressBetween = (
  frame: number,
  startFrame: number,
  durationFrames: number,
  easing: (t: number) => number = EDITORIAL_EASE,
): number => {
  if (durationFrames <= 0) {
    return frame >= startFrame ? 1 : 0;
  }
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
};

/**
 * Critically damped spring (no cheesy bounce) suited for technical explainers.
 */
export const crispSpring = ({
  frame,
  fps,
  delay = 0,
  damping = 24,
  stiffness = 180,
  mass = 0.9,
}: {
  frame: number;
  fps: number;
  delay?: number;
  damping?: number;
  stiffness?: number;
  mass?: number;
}): number =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping, stiffness, mass },
  });
