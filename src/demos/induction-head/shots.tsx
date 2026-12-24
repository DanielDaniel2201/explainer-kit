import React from 'react';
import {
  AttentionArrow,
  computeTokenSlots,
  DrawCircle,
  FigureFocus,
  FlowDiagram,
  GlowBorder,
  PaperReveal,
  SocialPost,
  TextHighlight,
  TokenSequence,
} from '../../components';
import { interpolate, useCurrentFrame } from 'remotion';
import { EDITORIAL_EASE, progressBetween } from '../../lib/motion';
import { COLORS, FONTS, VIDEO_CONFIG } from '../../theme';
import { MockInductionPaperPage, PAPER_COORDS } from './MockInductionPaperPage';

/**
 * Shot 01 — PaperReveal + TextHighlight + GlowBorder
 * Introduces Olsson et al. (2022), sweeps highlighter over the core definition,
 * and traces a luminous border around Figure 1 to cue the upcoming zoom.
 */
export const Shot01PaperReveal: React.FC<{ showGrid?: boolean }> = ({ showGrid = false }) => {
  return (
    <PaperReveal
      title="In-context Learning and Induction Heads"
      citation="Olsson et al., 2022 · Anthropic Transformer Circuits"
      aspectRatio={8.5 / 11}
      startFrame={0}
      durationFrames={22}
      showGrid={showGrid}
      overlay={
        <>
          <TextHighlight
            rects={PAPER_COORDS.abstractHighlightLines}
            startFrame={26}
            durationFrames={34}
            color={COLORS.highlightYellow}
            opacity={0.55}
            variant="marker"
          />
          <GlowBorder
            rect={PAPER_COORDS.figure1Rect}
            color={COLORS.accentBlue}
            startFrame={62}
            fadeInFrames={14}
            borderRadius={8}
            strokeWidth={3.5}
          />
        </>
      }
    >
      <MockInductionPaperPage />
    </PaperReveal>
  );
};

/**
 * Shot 02 — FigureFocus + TextHighlight (underline) + DrawCircle
 * Pulls Figure 1 out of the two-column paper, centers and enlarges it while
 * dimming the page behind it, circles the phase-change inflection point, and
 * sweeps a bottom underline across the key figure takeaway.
 */
export const Shot02FigureFocus: React.FC<{ showFigureGrid?: boolean }> = ({
  showFigureGrid = false,
}) => {
  return (
    <FigureFocus
      renderPage={() => <MockInductionPaperPage />}
      figureRect={PAPER_COORDS.figure1Rect}
      pageAspectRatio={8.5 / 11}
      pageMaxHeight={820}
      focusStartFrame={12}
      focusDurationFrames={26}
      dimOpacity={0.82}
      glowColor={COLORS.accentBlue}
      caption="Figure 1 · Induction heads emerge at the exact in-context learning phase change"
      showFigureGrid={showFigureGrid}
      figureOverlay={
        <>
          <DrawCircle
            rect={PAPER_COORDS.figure1InflectionCircle}
            startFrame={44}
            durationFrames={22}
            color={COLORS.accentRose}
            strokeWidth={3.8}
            label="Phase Change"
            labelPosition="right"
          />
          <TextHighlight
            rect={PAPER_COORDS.figure1CaptionUnderline}
            startFrame={70}
            durationFrames={24}
            color={COLORS.highlightAmber}
            variant="underline"
            underlineThickness={6}
          />
        </>
      }
    />
  );
};

/**
 * Shot 03 — SocialPost + inline TextHighlight + GlowBorder
 * Highlights a social media post summarizing the finding, keeping author info,
 * clean copy highlights, and a subtle travelling border.
 */
export const Shot03SocialPost: React.FC = () => {
  return (
    <SocialPost
      authorName="Anthropic Interpretability"
      handle="@AnthropicAI"
      timestamp="Mar 8, 2022"
      platform="X"
      avatarColor={COLORS.accentBlue}
      startFrame={0}
      durationFrames={20}
      glowColor={COLORS.accentBlue}
      glowStartFrame={18}
      stats={{ replies: '412', reposts: '2.8K', likes: '11.4K' }}
      content={
        <>
          New paper: We found a sharp phase change during Transformer training where{' '}
          <TextHighlight
            startFrame={24}
            durationFrames={22}
            color="rgba(253, 224, 71, 0.34)"
            opacity={1}
          >
            induction heads suddenly form
          </TextHighlight>{' '}
          and unlock in-context learning.
          {'\n\n'}
          The algorithm is surprisingly simple:{' '}
          <TextHighlight
            startFrame={52}
            durationFrames={20}
            color={COLORS.accentBlue}
            variant="underline"
            underlineThickness={4}
          >
            [A][B] … [A] → [B]
          </TextHighlight>
        </>
      }
    />
  );
};

/**
 * Shot 04 — TokenSequence + AttentionArrow
 * Explains WHY the second [A] ("Harry") attends to the earlier [B] ("Potter")
 * instead of attending to the first [A]: Layer 1 writes previous-token context
 * into [B], allowing Layer 2's induction head to attend straight to [B] and copy it.
 */
export const Shot04TokenAttention: React.FC = () => {
  const frame = useCurrentFrame();
  const titleProgress = progressBetween(frame, 0, 16, EDITORIAL_EASE);

  const tokens = [
    { id: 't0', text: 'Harry', sublabel: '[A] prev', role: 'repeat' as const },
    { id: 't1', text: 'Potter', sublabel: '[B] target', role: 'target' as const },
    { id: 't2', text: 'was', sublabel: 'context', role: 'normal' as const },
    { id: 't3', text: '···', role: 'ellipsis' as const },
    { id: 't4', text: 'Harry', sublabel: '[A] query', role: 'query' as const },
    {
      id: 't5',
      text: 'Potter',
      sublabel: '[B] predicted',
      role: 'predicted' as const,
      score: 'p = 0.94',
    },
  ];

  const layout = {
    stageWidth: VIDEO_CONFIG.width,
    stageHeight: VIDEO_CONFIG.height,
    tokenWidth: 186,
    tokenHeight: 102,
    gap: 28,
    rowCenterY: 600,
    count: tokens.length,
  };
  const slots = computeTokenSlots(layout);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.canvas,
        position: 'relative',
      }}
    >
      {/* Minimal top header */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: titleProgress,
          transform: `translateY(${interpolate(titleProgress, [0, 1], [12, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 17,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: COLORS.accentBlue,
            marginBottom: 10,
          }}
        >
          Induction Head Attention Pattern
        </div>
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 40,
            fontWeight: 700,
            color: COLORS.textPrimary,
            letterSpacing: '-0.02em',
          }}
        >
          Why the second [A] attends directly to [B]
        </div>
      </div>

      <TokenSequence
        tokens={tokens}
        startFrame={8}
        staggerFrames={6}
        highlightStartFrame={42}
        predictionRevealFrame={116}
        tokenWidth={layout.tokenWidth}
        tokenHeight={layout.tokenHeight}
        gap={layout.gap}
        rowCenterY={layout.rowCenterY}
      >
        {/* Layer 1: Previous-token head links [B] back to [A] underneath */}
        <AttentionArrow
          from={{ x: slots[1].centerX, y: slots[1].bottomY + 46 }}
          to={{ x: slots[0].centerX, y: slots[0].bottomY + 46 }}
          curveDirection="down"
          arcHeight={125}
          weight={0.62}
          color={COLORS.highlightAmber}
          startFrame={52}
          durationFrames={22}
          label="L1 Previous-Token Head: tags [B] as 'follows [A]'"
        />

        {/* Layer 2: Induction head from second [A] directly to first [B] overhead */}
        <AttentionArrow
          from={{ x: slots[4].centerX, y: slots[4].topY - 10 }}
          to={{ x: slots[1].centerX, y: slots[1].topY - 10 }}
          curveDirection="up"
          arcHeight={215}
          weight={0.96}
          color={COLORS.accentBlue}
          startFrame={78}
          durationFrames={28}
          label="L2 Induction Head · attn 0.94 → copy 'Potter'"
        />

        {/* Copy arrow from target [B] to predicted output slot */}
        <AttentionArrow
          from={{ x: slots[4].centerX + 46, y: slots[4].topY - 10 }}
          to={{ x: slots[5].centerX, y: slots[5].topY - 10 }}
          curveDirection="up"
          arcHeight={90}
          weight={0.85}
          color={COLORS.accentEmerald}
          startFrame={106}
          durationFrames={18}
          label="Boost logit"
        />
      </TokenSequence>
    </div>
  );
};

/**
 * Shot 05 — FlowDiagram
 * Summarizes the end-to-end two-layer Induction Circuit from input tokens to
 * predicted next-token logits.
 */
export const Shot05FlowDiagram: React.FC = () => {
  return (
    <FlowDiagram
      heading="Two-Layer Induction Circuit"
      caption="Two simple attention heads compose through the residual stream to perform general prefix matching."
      direction="horizontal"
      startFrame={6}
      stepDelayFrames={20}
      nodeWidth={330}
      nodeHeight={200}
      gap={96}
      nodes={[
        {
          id: 'input',
          badge: 'Input Sequence',
          title: '[A] [B] … [A]',
          subtitle: 'Current query token repeats an earlier prefix in context.',
          accentColor: COLORS.highlightAmber,
        },
        {
          id: 'layer1',
          badge: 'Layer 1',
          title: 'Previous-Token Head',
          subtitle: 'Writes key info from [A] into the residual stream at [B].',
          accentColor: COLORS.accentBlue,
        },
        {
          id: 'layer2',
          badge: 'Layer 2 · K-Comp',
          title: 'Induction Head',
          subtitle: 'Query at second [A] matches shifted key at [B] and attends to it.',
          accentColor: COLORS.accentIndigo,
        },
        {
          id: 'output',
          badge: 'Prediction',
          title: 'Copy → Logit([B])',
          subtitle: 'OV circuit copies [B] directly into next-token logits.',
          accentColor: COLORS.accentEmerald,
        },
      ]}
      edges={[
        { from: 'input', to: 'layer1', label: 'embed', color: COLORS.highlightAmber },
        { from: 'layer1', to: 'layer2', label: 'K-comp', color: COLORS.accentBlue },
        { from: 'layer2', to: 'output', label: 'OV copy', color: COLORS.accentEmerald },
      ]}
    />
  );
};
