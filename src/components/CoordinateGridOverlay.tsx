import React from 'react';
import { FONTS } from '../theme';

export interface CoordinateGridOverlayProps {
  /** Number of equal divisions along X and Y (default 10 -> 0.1 increments) */
  divisions?: number;
  /** Toggle visibility without unmounting */
  visible?: boolean;
  /** Optional accent color for grid lines */
  color?: string;
}

/**
 * Studio helper overlay that renders a 0..1 normalized coordinate grid
 * directly over a paper page or figure so you can read off x/y/width/height
 * values for FigureFocus, TextHighlight, and DrawCircle without guessing pixels.
 */
export const CoordinateGridOverlay: React.FC<CoordinateGridOverlayProps> = ({
  divisions = 10,
  visible = true,
  color = 'rgba(56, 189, 248, 0.55)',
}) => {
  if (!visible) {
    return null;
  }

  const ticks = Array.from({ length: divisions - 1 }, (_, i) => (i + 1) / divisions);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 99,
        border: `1.5px dashed ${color}`,
      }}
    >
      {ticks.map((t) => {
        const pct = `${t * 100}%`;
        const label = t.toFixed(1);
        return (
          <React.Fragment key={label}>
            <div
              style={{
                position: 'absolute',
                left: pct,
                top: 0,
                bottom: 0,
                width: 1,
                backgroundColor: color,
                opacity: 0.5,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: pct,
                top: 4,
                transform: 'translateX(-50%)',
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 600,
                color: '#E0F2FE',
                backgroundColor: 'rgba(2, 6, 23, 0.82)',
                padding: '1px 4px',
                borderRadius: 3,
              }}
            >
              {label}
            </span>
            <div
              style={{
                position: 'absolute',
                top: pct,
                left: 0,
                right: 0,
                height: 1,
                backgroundColor: color,
                opacity: 0.5,
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: pct,
                left: 4,
                transform: 'translateY(-50%)',
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 600,
                color: '#E0F2FE',
                backgroundColor: 'rgba(2, 6, 23, 0.82)',
                padding: '1px 4px',
                borderRadius: 3,
              }}
            >
              {label}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
