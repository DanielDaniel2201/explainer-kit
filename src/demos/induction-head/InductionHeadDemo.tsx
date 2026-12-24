import React from 'react';
import { Sequence } from 'remotion';
import { SlideTransition } from '../../components';
import {
  Shot01PaperReveal,
  Shot02FigureFocus,
  Shot03SocialPost,
  Shot04TokenAttention,
  Shot05FlowDiagram,
} from './shots';

/**
 * Duration (in frames @ 30fps) of each standalone shot and the full combined demo.
 * Each shot can be rendered independently for editing in Jianying Pro, or played
 * end-to-end inside InductionHeadDemo.
 */
export const SHOT_DURATIONS = {
  shot01: 110, // ~3.7s
  shot02: 120, // 4.0s
  shot03: 100, // ~3.3s
  shot04: 155, // ~5.2s
  shot05: 120, // 4.0s
  transition: 18, // 0.6s overlap per transition
} as const;

export const DEMO_TOTAL_FRAMES =
  SHOT_DURATIONS.shot01 +
  SHOT_DURATIONS.shot02 +
  SHOT_DURATIONS.shot03 +
  SHOT_DURATIONS.shot04 +
  SHOT_DURATIONS.shot05 -
  SHOT_DURATIONS.transition * 4;

/**
 * End-to-end Induction Head showcase combining all 10 components across 5 shots
 * with SlideTransition (both crossfade and directional slide shifts).
 */
export const InductionHeadDemo: React.FC = () => {
  const t = SHOT_DURATIONS.transition;
  const s1Start = 0;
  const s2Start = s1Start + SHOT_DURATIONS.shot01 - t;
  const s3Start = s2Start + SHOT_DURATIONS.shot02 - t;
  const s4Start = s3Start + SHOT_DURATIONS.shot03 - t;
  const s5Start = s4Start + SHOT_DURATIONS.shot04 - t;

  return (
    <SlideTransition
      startFrame={s5Start}
      durationFrames={t}
      mode="slide-left"
      from={
        <SlideTransition
          startFrame={s4Start}
          durationFrames={t}
          mode="crossfade"
          from={
            <SlideTransition
              startFrame={s3Start}
              durationFrames={t}
              mode="slide-left"
              from={
                <SlideTransition
                  startFrame={s2Start}
                  durationFrames={t}
                  mode="crossfade"
                  from={
                    <Sequence from={s1Start} durationInFrames={SHOT_DURATIONS.shot01 + t}>
                      <Shot01PaperReveal />
                    </Sequence>
                  }
                  to={
                    <Sequence from={s2Start} durationInFrames={SHOT_DURATIONS.shot02 + t}>
                      <Shot02FigureFocus />
                    </Sequence>
                  }
                />
              }
              to={
                <Sequence from={s3Start} durationInFrames={SHOT_DURATIONS.shot03 + t}>
                  <Shot03SocialPost />
                </Sequence>
              }
            />
          }
          to={
            <Sequence from={s4Start} durationInFrames={SHOT_DURATIONS.shot04 + t}>
              <Shot04TokenAttention />
            </Sequence>
          }
        />
      }
      to={
        <Sequence from={s5Start} durationInFrames={SHOT_DURATIONS.shot05}>
          <Shot05FlowDiagram />
        </Sequence>
      }
    />
  );
};
