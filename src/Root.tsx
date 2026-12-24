import React from 'react';
import { Composition, Folder } from 'remotion';
import { VIDEO_CONFIG } from './theme';
import {
  DEMO_TOTAL_FRAMES,
  InductionHeadDemo,
  SHOT_DURATIONS,
} from './demos/induction-head/InductionHeadDemo';
import {
  Shot01PaperReveal,
  Shot02FigureFocus,
  Shot03SocialPost,
  Shot04TokenAttention,
  Shot05FlowDiagram,
} from './demos/induction-head/shots';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="InductionHeadDemo"
        component={InductionHeadDemo}
        durationInFrames={DEMO_TOTAL_FRAMES}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      <Folder name="InductionHead-Shots">
        <Composition
          id="Shot01-PaperReveal"
          component={Shot01PaperReveal}
          durationInFrames={SHOT_DURATIONS.shot01}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{ showGrid: false }}
        />
        <Composition
          id="Shot02-FigureFocus"
          component={Shot02FigureFocus}
          durationInFrames={SHOT_DURATIONS.shot02}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          defaultProps={{ showFigureGrid: false }}
        />
        <Composition
          id="Shot03-SocialPost"
          component={Shot03SocialPost}
          durationInFrames={SHOT_DURATIONS.shot03}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Shot04-TokenAttention"
          component={Shot04TokenAttention}
          durationInFrames={SHOT_DURATIONS.shot04}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Shot05-FlowDiagram"
          component={Shot05FlowDiagram}
          durationInFrames={SHOT_DURATIONS.shot05}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>
    </>
  );
};
