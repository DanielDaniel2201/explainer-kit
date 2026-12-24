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
      citation="Olsson et al., 2022"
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
            opacity={0.5}
            variant="marker"
          />
          <GlowBorder
            rect={PAPER_COORDS.figure1Rect}
            color={COLORS.accentBlue}
            startFrame={62}
            fadeInFrames={14}
            borderRadius={6}
            strokeWidth={2}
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
      caption="Figure 1: Induction heads emerge at the exact in-context learning phase change."
      showFigureGrid={showFigureGrid}
      figureOverlay={
        <>
          <DrawCircle
            rect={PAPER_COORDS.figure1InflectionCircle}
            startFrame={44}
            durationFrames={22}
            color={COLORS.accentRose}
            strokeWidth={3.4}
            label="Phase change"
            labelPosition="right"
          />
          <TextHighlight
            rect={PAPER_COORDS.figure1CaptionUnderline}
            startFrame={70}
            durationFrames={24}
            color={COLORS.highlightAmber}
            variant="underline"
            underlineThickness={5}
          />
        </>
      }
    />
  );
};

/**
 * Shot 03 — SocialPost + inline TextHighlight
 * Highlights a social media post summarizing the finding, keeping author info
 * and clean copy highlights.
 */
export const Shot03SocialPost: React.FC = () => {
  return (
    <SocialPost
      authorName="Anthropic Interpretability"
      handle="@AnthropicAI"
      timestamp="Mar 8, 2022"
      avatarColor={COLORS.accentBlue}
      startFrame={0}
      durationFrames={20}
      stats={{ replies: '412', reposts: '2.8K', likes: '11.4K' }}
      content={
        <>
          New paper: We found a sharp phase change during Transformer training where{' '}
          <TextHighlight
            startFrame={24}
            durationFrames={22}
            color="rgba(232, 210, 124, 0.28)"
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
            underlineThickness={3}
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
    { id: 't0', text: 'Harry', sublabel: '[A]', role: 'repeat' as const },
    { id: 't1', text: 'Potter', sublabel: '[B]', role: 'target' as const },
    { id: 't2', text: 'was', role: 'normal' as const },
    { id: 't3', text: '…', role: 'ellipsis' as const },
    { id: 't4', text: 'Harry', sublabel: '[A]', role: 'query' as const },
    {
      id: 't5',
      text: 'Potter',
      sublabel: '[B]',
      role: 'predicted' as const,
      score: '0.94',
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
  const rowLeft = slots[0].x;
  const rowWidth = slots[slots.length - 1].x + layout.tokenWidth - rowLeft;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.canvas,
        position: 'relative',
      }}
    >
      {/* Top heading aligned to the token row's left/right edges */}
      <div
        style={{
          position: 'absolute',
          top: 92,
          left: rowLeft,
          width: rowWidth,
          opacity: titleProgress,
          transform: `translateY(${interpolate(titleProgress, [0, 1], [10, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 38,
            fontWeight: 600,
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
          label="Layer 1: tags [B] as following [A]"
        />

        {/* Layer 2: Induction head from second [A] directly to first [B] overhead */}
        <AttentionArrow
          from={{ x: slots[4].centerX, y: slots[4].topY - 12 }}
          to={{ x: slots[1].centerX, y: slots[1].topY - 12 }}
          curveDirection="up"
          arcHeight={210}
          weight={0.96}
          color={COLORS.accentBlue}
          startFrame={78}
          durationFrames={28}
          label="Layer 2 induction head (0.94)"
        />

        {/* Copy arrow from query position to predicted output slot */}
        <AttentionArrow
          from={{ x: slots[4].centerX + 46, y: slots[4].topY - 12 }}
          to={{ x: slots[5].centerX, y: slots[5].topY - 12 }}
          curveDirection="up"
          arcHeight={86}
          weight={0.85}
          color={COLORS.accentEmerald}
          startFrame={106}
          durationFrames={18}
          label="Copy [B]"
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
      caption="Two attention heads compose through the residual stream to perform prefix matching."
      direction="horizontal"
      startFrame={6}
      stepDelayFrames={20}
      nodeWidth={330}
      nodeHeight={180}
      gap={96}
      nodes={[
        {
          id: 'input',
          title: '[A] [B] … [A]',
          subtitle: 'Current token repeats an earlier prefix in context.',
          accentColor: COLORS.textSecondary,
        },
        {
          id: 'layer1',
          title: 'Previous-Token Head',
          subtitle: 'Layer 1 writes key info from [A] into [B].',
          accentColor: COLORS.accentBlue,
        },
        {
          id: 'layer2',
          title: 'Induction Head',
          subtitle: 'Layer 2 matches the second [A] to the shifted key at [B].',
          accentColor: COLORS.accentBlue,
        },
        {
          id: 'output',
          title: 'Copy → Logit([B])',
          subtitle: 'OV circuit boosts [B] in the next-token logits.',
          accentColor: COLORS.accentEmerald,
        },
      ]}
      edges={[
        { from: 'input', to: 'layer1', label: 'embed', color: COLORS.textSecondary },
        { from: 'layer1', to: 'layer2', label: 'K-composition', color: COLORS.accentBlue },
        { from: 'layer2', to: 'output', label: 'OV copy', color: COLORS.accentEmerald },
      ]}
    />
  );
};
