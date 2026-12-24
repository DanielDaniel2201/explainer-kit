import React from 'react';
import type { NormalizedRect } from '../../lib/coordinates';
import { COLORS, FONTS } from '../../theme';

/**
 * Normalized [0..1] coordinates for the sample two-column paper page.
 * For your own paper screenshots, enable `showGrid` on PaperReveal or
 * `showPageGrid` / `showFigureGrid` on FigureFocus in Remotion Studio
 * to read off these exact 0..1 values in seconds.
 */
export const PAPER_COORDS = {
  /** Key claim lines in the left-column Abstract */
  abstractHighlightLines: [
    { x: 0.06, y: 0.226, width: 0.422, height: 0.019 },
    { x: 0.06, y: 0.245, width: 0.422, height: 0.019 },
    { x: 0.06, y: 0.264, width: 0.415, height: 0.019 },
  ] satisfies NormalizedRect[],
  /** Right-column Figure 1 card on the full page */
  figure1Rect: {
    x: 0.516,
    y: 0.199,
    width: 0.424,
    height: 0.345,
  } satisfies NormalizedRect,
  /** Coordinates INSIDE Figure 1's own [0..1] coordinate space */
  figure1InflectionCircle: {
    x: 0.372,
    y: 0.368,
    width: 0.17,
    height: 0.23,
  } satisfies NormalizedRect,
  figure1CaptionUnderline: {
    x: 0.055,
    y: 0.922,
    width: 0.81,
    height: 0.042,
  } satisfies NormalizedRect,
} as const;

/**
 * Crisp two-column academic paper mock styled after Olsson et al. (2022),
 * "In-context Learning and Induction Heads", so the starter demo works out of
 * the box without external image downloads. Replace with `src={staticFile('paper.png')}`
 * for real paper screenshots.
 */
export const MockInductionPaperPage: React.FC = () => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.paperBg,
        color: COLORS.paperInk,
        fontFamily: FONTS.serif,
        padding: '5.5% 6.2%',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top journal header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 9.5,
          fontFamily: FONTS.sans,
          color: '#6B7280',
          borderBottom: '1px solid #E5E7EB',
          paddingBottom: 6,
          marginBottom: 14,
        }}
      >
        <span>TRANSFORMER CIRCUITS THREAD</span>
        <span>MARCH 2022 · ARXIV:2209.11895</span>
      </div>

      {/* Paper Title & Authors */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            color: '#0F172A',
            marginBottom: 6,
          }}
        >
          In-context Learning and Induction Heads
        </div>
        <div style={{ fontSize: 10.5, fontFamily: FONTS.sans, color: '#4B5563' }}>
          Catherine Olsson, Nelson Elhage, Neel Nanda, Nicholas Joseph, Nova DasSarma, Tom Henighan,
          Ben Mann, Amanda Askell, Yuntao Bai, Anna Chen, Tom Conerly, Chris Olah
        </div>
      </div>

      {/* Two-column paper body */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '4.5%',
          height: '76%',
        }}
      >
        {/* Left Column */}
        <div style={{ fontSize: 10.2, lineHeight: 1.48, color: '#1F2937' }}>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 10.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: 5,
              color: '#111827',
            }}
          >
            Abstract
          </div>
          <p style={{ margin: '0 0 10px 0', textAlign: 'justify' }}>
            “Induction heads” are attention heads that implement a simple algorithm to complete
            token sequences like [A][B] … [A] → [B]. These attention heads develop at precisely the
            same point in training as a sudden phase change in in-context learning ability.
          </p>
          <p style={{ margin: '0 0 10px 0', textAlign: 'justify' }}>
            We present six complementary lines of evidence arguing that induction heads may be the
            primary mechanistic driver of in-context learning across transformer language models of
            varying sizes.
          </p>

          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 10.5,
              fontWeight: 700,
              marginTop: 12,
              marginBottom: 5,
              color: '#111827',
            }}
          >
            1. Two-Layer Circuit Mechanism
          </div>
          <p style={{ margin: '0 0 9px 0', textAlign: 'justify' }}>
            Induction cannot be performed by a single attention layer alone. Instead, two heads
            compose across layers through the residual stream:
          </p>
          <p style={{ margin: '0 0 9px 0', textAlign: 'justify' }}>
            First, a <strong>previous-token head</strong> in Layer 1 copies information about token
            [A] into the residual stream of the immediately following token [B].
          </p>
          <p style={{ margin: '0 0 9px 0', textAlign: 'justify' }}>
            Second, an <strong>induction head</strong> in Layer 2 uses K-composition: when the model
            later encounters [A] again, its query matches the shifted key stored at [B], attends
            directly to [B], and boosts the output logit for [B].
          </p>
          <p style={{ margin: 0, textAlign: 'justify' }}>
            Remarkably, this simple prefix-matching circuit generalizes beyond exact copying to
            fuzzy pattern completion, translation templates, and few-shot demonstrations.
          </p>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Spacer aligning Figure 1 right at y=0.255 */}
          <div style={{ height: 4 }} />

          {/* Figure 1 Box (positioned to match PAPER_COORDS.figure1Rect) */}
          <div
            style={{
              border: '1px solid #CBD5E1',
              borderRadius: 6,
              backgroundColor: '#FFFFFF',
              padding: '10px 12px 10px 12px',
              boxSizing: 'border-box',
              height: '49%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 9.5,
                fontWeight: 700,
                color: '#0F172A',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>In-Context Learning Score vs. Training Steps</span>
              <span style={{ color: '#0284C7' }}>2-Layer+ Models</span>
            </div>

            {/* Crisp vector plot */}
            <svg viewBox="0 0 320 155" style={{ width: '100%', height: '66%' }}>
              {/* Grid lines */}
              {[25, 55, 85, 115].map((y) => (
                <line
                  key={y}
                  x1="34"
                  y1={y}
                  x2="306"
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
              ))}
              {/* Axes */}
              <line x1="34" y1="14" x2="34" y2="132" stroke="#64748B" strokeWidth="1.2" />
              <line x1="34" y1="132" x2="306" y2="132" stroke="#64748B" strokeWidth="1.2" />

              {/* Shaded phase-change band */}
              <rect x="116" y="16" width="52" height="115" fill="#FEF3C7" opacity="0.65" />

              {/* 1-layer baseline (flat, no induction heads) */}
              <path
                d="M 38 118 C 90 116, 175 114, 300 112"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="4 3"
              />

              {/* 2-layer+ model showing sudden phase change */}
              <path
                d="M 38 116 C 72 115, 102 112, 122 103 C 138 95, 146 58, 165 40 C 188 26, 240 23, 300 21"
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Inflection marker dot */}
              <circle cx="144" cy="70" r="4.5" fill="#E11D48" />

              {/* Axis labels */}
              <text x="168" y="149" fontSize="9" fill="#475569" textAnchor="middle" fontFamily="sans-serif">
                Training Tokens (log scale)
              </text>
              <text
                x="12"
                y="75"
                fontSize="9"
                fill="#475569"
                textAnchor="middle"
                fontFamily="sans-serif"
                transform="rotate(-90 12 75)"
              >
                ICL Score
              </text>
              <text x="234" y="34" fontSize="8.5" fill="#0284C7" fontWeight="700" fontFamily="sans-serif">
                2+ Layers
              </text>
              <text x="234" y="106" fontSize="8.5" fill="#64748B" fontFamily="sans-serif">
                1 Layer (no IH)
              </text>
            </svg>

            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 8.4,
                lineHeight: 1.35,
                color: '#334155',
              }}
            >
              <strong>Figure 1:</strong> Abrupt phase change where induction heads emerge and
              in-context learning jumps simultaneously.
            </div>
          </div>

          {/* Remaining right-column body text */}
          <div style={{ fontSize: 10.2, lineHeight: 1.48, color: '#1F2937' }}>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 10.5,
                fontWeight: 700,
                marginBottom: 5,
                color: '#111827',
              }}
            >
              2. Causal Knock-Out Evidence
            </div>
            <p style={{ margin: '0 0 8px 0', textAlign: 'justify' }}>
              When induction heads are ablated at inference time, the model’s in-context learning
              advantage collapses dramatically across long prompts, confirming a direct causal role
              rather than mere correlation.
            </p>
            <p style={{ margin: 0, textAlign: 'justify' }}>
              Moreover, architectural tweaks that encourage earlier induction head formation shift
              the loss bump to the exact same earlier step.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
