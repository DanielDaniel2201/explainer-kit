import type { CSSProperties } from 'react';

/**
 * Normalized rectangle in [0, 1] relative to a media frame or container.
 * Example: { x: 0.52, y: 0.24, width: 0.42, height: 0.34 } targets a figure
 * in the right column of a two-column paper page regardless of resolution.
 */
export interface NormalizedRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Normalized point in [0, 1] relative to a container.
 */
export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface PixelSize {
  width: number;
  height: number;
}

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const normalizeRect = (rect: NormalizedRect): NormalizedRect => {
  const x = clamp01(rect.x);
  const y = clamp01(rect.y);
  const width = clamp01(Math.min(rect.width, 1 - x));
  const height = clamp01(Math.min(rect.height, 1 - y));
  return { x, y, width, height };
};

export const rectToPercentStyle = (rect: NormalizedRect): CSSProperties => ({
  position: 'absolute',
  left: `${rect.x * 100}%`,
  top: `${rect.y * 100}%`,
  width: `${rect.width * 100}%`,
  height: `${rect.height * 100}%`,
});

export const rectToPixels = (rect: NormalizedRect, container: PixelSize): PixelRect => ({
  x: rect.x * container.width,
  y: rect.y * container.height,
  width: rect.width * container.width,
  height: rect.height * container.height,
});

export const rectCenter = (rect: NormalizedRect): NormalizedPoint => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

/**
 * Compute an object-contain fitted rectangle inside a box while preserving aspect ratio.
 */
export const fitAspectRatio = (
  aspectRatio: number,
  maxWidth: number,
  maxHeight: number,
): PixelSize => {
  if (maxWidth / maxHeight > aspectRatio) {
    return {
      width: maxHeight * aspectRatio,
      height: maxHeight,
    };
  }
  return {
    width: maxWidth,
    height: maxWidth / aspectRatio,
  };
};
