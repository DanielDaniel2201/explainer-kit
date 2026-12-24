import React from 'react';
import { Sequence, staticFile } from 'remotion';
import { DrawCircle, PaperReveal, SlideTransition, TextHighlight } from '../../components';
import type { NormalizedRect } from '../../lib/coordinates';
import { COLORS } from '../../theme';

/**
 * Exact normalized [0..1] highlight coordinates measured against the real
 * Anthropic Transformer Circuits article screenshots:
 * https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html
 */
export const REAL_ANTHROPIC_COORDS = {
  /**
   * Shot A: Title + authors + opening paragraph (`anthropic-induction-header.png`, 1255x712)
   * Highlights: "Mechanistic interpretability – attempting to reverse engineer the detailed
   * computations performed by the model – offers one possible avenue for addressing these safety issues."
   */
  headerMechInterpLines: [
    { x: 0.221, y: 0.653, width: 0.521, height: 0.029 },
    { x: 0.221, y: 0.693, width: 0.525, height: 0.029 },
  ] satisfies NormalizedRect[],

  /**
   * Shot B: Main body text (`anthropic-induction-intro-clean.png`, 814x1080)
   * Highlight 1 (Yellow marker):
   *   "the induction head, a circuit whose function is to look back over the sequence
   *    for previous instances of the current token (call it [A]), find the token that
   *    came after it last time (call it [B]), and then predict that the same completion
   *    will occur again (e.g. forming the sequence [A][B] ... [A] -> [B])."
   */
  introDefinitionLines: [
    { x: 0.53, y: 0.15, width: 0.405, height: 0.021 },
    { x: 0.066, y: 0.178, width: 0.85, height: 0.021 },
    { x: 0.066, y: 0.206, width: 0.866, height: 0.021 },
    { x: 0.066, y: 0.232, width: 0.623, height: 0.022 },
  ] satisfies NormalizedRect[],

  /** Hand-drawn circle tightly around the inline `[A][B] ... [A] -> [B]` notation */
  introFormulaCircle: {
    x: 0.432,
    y: 0.22,
    width: 0.244,
    height: 0.043,
  } satisfies NormalizedRect,

  /**
   * Highlight 2 (Cyan marker + bottom emphasis):
   *   "that induction heads might constitute the mechanism for the actual majority
   *    of all in-context learning in large transformer models."
   */
  introHypothesisLines: [
    { x: 0.838, y: 0.799, width: 0.044, height: 0.021 },
    { x: 0.066, y: 0.826, width: 0.802, height: 0.021 },
    { x: 0.066, y: 0.853, width: 0.344, height: 0.021 },
  ] satisfies NormalizedRect[],
} as const;

export const RealAnthropicHeaderShot: React.FC<{ showGrid?: boolean }> = ({
  showGrid = false,
}) => {
  return (
    <PaperReveal
      src={staticFile('papers/anthropic-induction-header.png')}
      aspectRatio={1255 / 712}
      maxWidth={1540}
      maxHeight={820}
      citation="OLSSON ET AL., MAR 2022 · TRANSFORMER-CIRCUITS.PUB"
      title="In-context Learning and Induction Heads"
      startFrame={0}
      durationFrames={20}
      showGrid={showGrid}
      overlay={
        <TextHighlight
          rects={REAL_ANTHROPIC_COORDS.headerMechInterpLines}
          startFrame={26}
          durationFrames={34}
          color={COLORS.highlightYellow}
          opacity={0.55}
          variant="marker"
          blendMode="multiply"
        />
      }
    />
  );
};

export const RealAnthropicHighlightShot: React.FC<{ showGrid?: boolean }> = ({
  showGrid = false,
}) => {
  return (
    <PaperReveal
      src={staticFile('papers/anthropic-induction-intro-clean.png')}
      aspectRatio={814 / 1080}
      maxWidth={960}
      maxHeight={860}
      citation="ANTHROPIC TRANSFORMER CIRCUITS · REAL ARTICLE EXCERPT"
      title="Induction Heads: Core Definition & Hypothesis"
      startFrame={0}
      durationFrames={18}
      showGrid={showGrid}
      overlay={
        <>
          {/* Beat 1: Yellow marker sweeps word-accurately over the Induction Head definition */}
          <TextHighlight
            rects={REAL_ANTHROPIC_COORDS.introDefinitionLines}
            startFrame={22}
            durationFrames={46}
            color={COLORS.highlightYellow}
            opacity={0.55}
            variant="marker"
            blendMode="multiply"
          />

          {/* Beat 2: Hand-drawn coral oval circles `[A][B] ... [A] -> [B]` */}
          <DrawCircle
            rect={REAL_ANTHROPIC_COORDS.introFormulaCircle}
            startFrame={72}
            durationFrames={20}
            color={COLORS.accentRose}
            strokeWidth={3.4}
            rotationDeg={-1}
          />

          {/* Beat 3: Sky-blue marker sweeps across the core in-context learning hypothesis */}
          <TextHighlight
            rects={REAL_ANTHROPIC_COORDS.introHypothesisLines}
            startFrame={98}
            durationFrames={36}
            color={COLORS.accentBlue}
            opacity={0.38}
            variant="marker"
            blendMode="multiply"
          />
        </>
      }
    />
  );
};

export const REAL_ANTHROPIC_TOTAL_FRAMES = 232;

/**
 * Combined two-beat real-paper clip:
 * 1) Real Anthropic blog title/authors + opening highlight
 * 2) Smooth upward slide transition into the real Induction Head definition + hypothesis highlights
 */
export const RealAnthropicPaperSequence: React.FC = () => {
  const headerDuration = 88;
  const transitionFrames = 18;
  const bodyStart = headerDuration - transitionFrames;
  const bodyDuration = REAL_ANTHROPIC_TOTAL_FRAMES - bodyStart;

  return (
    <SlideTransition
      startFrame={bodyStart}
      durationFrames={transitionFrames}
      mode="slide-up"
      from={
        <Sequence from={0} durationInFrames={headerDuration + transitionFrames}>
          <RealAnthropicHeaderShot />
        </Sequence>
      }
      to={
        <Sequence from={bodyStart} durationInFrames={bodyDuration}>
          <RealAnthropicHighlightShot />
        </Sequence>
      }
    />
  );
};
