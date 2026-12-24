import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../lib/motion';
import { COLORS, FONTS, SHADOWS } from '../theme';

export interface FlowNode {
  id: string;
  /** Short badge above title, e.g. "INPUT", "LAYER 1", "OUTPUT" */
  badge?: string;
  /** Primary node label */
  title: string;
  /** Optional concise explanatory line */
  subtitle?: string;
  /** Accent border/badge color */
  accentColor?: string;
  /** Optional explicit reveal frame (defaults to staggered order) */
  startFrame?: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  color?: string;
  startFrame?: number;
}

export interface FlowDiagramProps {
  /** Optional heading shown above the flow diagram */
  heading?: string;
  /** Optional caption shown below the flow diagram */
  caption?: string;
  /** Ordered stages from input -> processing -> output */
  nodes: FlowNode[];
  /** Explicit edges; if omitted, consecutive nodes are automatically connected in order */
  edges?: FlowEdge[];
  /** Horizontal (left-to-right) or vertical (top-to-bottom) layout */
  direction?: 'horizontal' | 'vertical';
  /** Frame when the first node enters */
  startFrame?: number;
  /** Frame delay between sequential node reveals */
  stepDelayFrames?: number;
  /** Node card width in px */
  nodeWidth?: number;
  /** Node card height in px */
  nodeHeight?: number;
  /** Gap between nodes (where connecting arrows live) */
  gap?: number;
}

/**
 * FlowDiagram: Reveals an input -> processing -> output pipeline step by step
 * in narration order, drawing clean arrows between stages.
 */
export const FlowDiagram: React.FC<FlowDiagramProps> = ({
  heading,
  caption,
  nodes,
  edges,
  direction = 'horizontal',
  startFrame = 0,
  stepDelayFrames = 22,
  nodeWidth = 310,
  nodeHeight = 180,
  gap = 96,
}) => {
  const frame = useCurrentFrame();
  const isHorizontal = direction === 'horizontal';

  const resolvedEdges: FlowEdge[] =
    edges ??
    nodes.slice(0, -1).map((node, i) => ({
      from: node.id,
      to: nodes[i + 1].id,
      color: node.accentColor ?? COLORS.accentBlue,
    }));

  const headingProgress = progressBetween(frame, Math.max(0, startFrame - 6), 14, EDITORIAL_EASE);

  const nodePositions = nodes.map((node, index) => {
    const x = isHorizontal ? index * (nodeWidth + gap) : 0;
    const y = isHorizontal ? 0 : index * (nodeHeight + gap);
    return {
      node,
      index,
      x,
      y,
      revealAt: node.startFrame ?? startFrame + index * stepDelayFrames,
    };
  });

  const posById = new Map(nodePositions.map((item) => [item.node.id, item]));

  const diagramWidth = isHorizontal
    ? nodes.length * nodeWidth + Math.max(0, nodes.length - 1) * gap
    : nodeWidth;
  const diagramHeight = isHorizontal
    ? nodeHeight
    : nodes.length * nodeHeight + Math.max(0, nodes.length - 1) * gap;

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
        gap: 44,
        padding: '48px 64px',
        boxSizing: 'border-box',
      }}
    >
      {heading && (
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 36,
            fontWeight: 700,
            color: COLORS.textPrimary,
            letterSpacing: '-0.02em',
            opacity: headingProgress,
            transform: `translateY(${interpolate(headingProgress, [0, 1], [12, 0])}px)`,
          }}
        >
          {heading}
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: diagramWidth,
          height: diagramHeight,
        }}
      >
        {/* Connecting arrows */}
        <svg
          width={diagramWidth}
          height={diagramHeight}
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          {resolvedEdges.map((edge, idx) => {
            const fromPos = posById.get(edge.from);
            const toPos = posById.get(edge.to);
            if (!fromPos || !toPos) {
              return null;
            }

            const edgeStart =
              edge.startFrame ?? Math.max(fromPos.revealAt + 8, toPos.revealAt - 10);
            const progress = progressBetween(frame, edgeStart, 16, EDITORIAL_EASE);
            if (progress <= 0.001) {
              return null;
            }

            const color = edge.color ?? COLORS.accentBlue;
            const x1 = isHorizontal ? fromPos.x + nodeWidth + 8 : fromPos.x + nodeWidth / 2;
            const y1 = isHorizontal ? fromPos.y + nodeHeight / 2 : fromPos.y + nodeHeight + 8;
            const x2 = isHorizontal ? toPos.x - 10 : toPos.x + nodeWidth / 2;
            const y2 = isHorizontal ? toPos.y + nodeHeight / 2 : toPos.y - 10;

            const curX = interpolate(progress, [0, 1], [x1, x2]);
            const curY = interpolate(progress, [0, 1], [y1, y2]);
            const angleDeg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={curX}
                  y2={curY}
                  stroke={color}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <g
                  transform={`translate(${curX}, ${curY}) rotate(${angleDeg})`}
                  opacity={Math.min(1, progress * 3)}
                >
                  <polygon points="0,0 -14,-7 -10,0 -14,7" fill={color} />
                </g>
              </g>
            );
          })}
        </svg>

        {/* Optional edge labels */}
        {resolvedEdges.map((edge, idx) => {
          if (!edge.label) {
            return null;
          }
          const fromPos = posById.get(edge.from);
          const toPos = posById.get(edge.to);
          if (!fromPos || !toPos) {
            return null;
          }

          const edgeStart = edge.startFrame ?? Math.max(fromPos.revealAt + 8, toPos.revealAt - 10);
          const progress = progressBetween(frame, edgeStart + 4, 12, EDITORIAL_EASE);
          if (progress <= 0.01) {
            return null;
          }

          const midX = isHorizontal
            ? (fromPos.x + nodeWidth + toPos.x) / 2
            : fromPos.x + nodeWidth / 2 + 16;
          const midY = isHorizontal
            ? fromPos.y + nodeHeight / 2 - 28
            : (fromPos.y + nodeHeight + toPos.y) / 2;

          return (
            <div
              key={`label-${edge.from}-${edge.to}-${idx}`}
              style={{
                position: 'absolute',
                left: midX,
                top: midY,
                transform: isHorizontal ? 'translate(-50%, -50%)' : 'translate(0, -50%)',
                opacity: progress,
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 600,
                color: edge.color ?? COLORS.textSecondary,
                backgroundColor: '#0B0D12',
                border: `1px solid ${COLORS.border}`,
                padding: '3px 9px',
                borderRadius: 6,
                whiteSpace: 'nowrap',
              }}
            >
              {edge.label}
            </div>
          );
        })}

        {/* Stage nodes */}
        {nodePositions.map(({ node, x, y, revealAt }) => {
          const progress = progressBetween(frame, revealAt, 16, EDITORIAL_EASE);
          const accent = node.accentColor ?? COLORS.accentBlue;

          return (
            <div
              key={node.id}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: nodeWidth,
                height: nodeHeight,
                borderRadius: 18,
                backgroundColor: COLORS.surfaceElevated,
                border: `1.5px solid ${accent}88`,
                boxShadow: `${SHADOWS.card}, inset 0 1px 0 rgba(255,255,255,0.06)`,
                padding: '22px 24px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 10,
                opacity: progress,
                transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px) scale(${interpolate(progress, [0, 1], [0.96, 1])})`,
              }}
            >
              {node.badge && (
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: accent,
                  }}
                >
                  {node.badge}
                </div>
              )}
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.textPrimary,
                  lineHeight: 1.25,
                }}
              >
                {node.title}
              </div>
              {node.subtitle && (
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 17,
                    color: COLORS.textSecondary,
                    lineHeight: 1.4,
                  }}
                >
                  {node.subtitle}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {caption && (
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 22,
            color: COLORS.textSecondary,
            opacity: progressBetween(
              frame,
              startFrame + Math.max(0, nodes.length - 1) * stepDelayFrames + 8,
              14,
              EDITORIAL_EASE,
            ),
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};
