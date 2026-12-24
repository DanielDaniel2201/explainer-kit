# Explainer Kit (Remotion + React + TypeScript)

纯黑底论文与技术原理解析视频动画组件库（第一版 10 组件），内置 **0–1 归一化坐标约定** 与 **Induction Head 完整示例镜头**，支持按单个镜头独立导出，方便导入剪映专业版对齐旁白与穿插梗图。

## 10 个核心组件

| 组件 | 文件 | 作用 |
| --- | --- | --- |
| `PaperReveal` | `src/components/PaperReveal.tsx` | 论文截图淡入，顶部保留标题与出处，内置 0–1 叠加层坐标系 |
| `FigureFocus` | `src/components/FigureFocus.tsx` | 按归一化 `figureRect` 从双栏论文中抽出图表，放大居中并压暗原页，支持在图表局部坐标系上叠加高亮和圈选 |
| `TextHighlight` | `src/components/TextHighlight.tsx` | 支持多行归一化坐标扫亮（`marker` / `underline`）与行内 JSX 文本高亮 |
| `GlowBorder` | `src/components/GlowBorder.tsx` | 沿卡片或归一化区域边缘流动的克制流光描边 |
| `DrawCircle` | `src/components/DrawCircle.tsx` | 手绘感 SVG 圈选动画，支持附带标注胶囊 |
| `SlideTransition` | `src/components/SlideTransition.tsx` | 支持左右/上下滑动（`slide-left` / `slide-right` / `slide-up`）、`crossfade` 与 `fade-through-black` |
| `SocialPost` | `src/components/SocialPost.tsx` | 社交媒体帖子卡片，保留头像/作者/正文高亮/配图与流光描边 |
| `TokenSequence` | `src/components/TokenSequence.tsx` | 逐个显示 Token、区分重复项/查询项/目标项，并在指定帧揭晓预测结果与概率 |
| `AttentionArrow` | `src/components/AttentionArrow.tsx` | 带实时移动箭头与权重粗细映射的弧形注意力连线，通过 `computeTokenSlots` 自动对齐 Token 中心 |
| `FlowDiagram` | `src/components/FlowDiagram.tsx` | 按讲解顺序逐级展开输入、处理与输出节点，并自动绘制箭头连线 |

## 归一化坐标（0–1）使用方式

所有落在论文截图或图表上的标注（`FigureFocus.figureRect`、`TextHighlight.rect(s)`、`DrawCircle.rect`、`GlowBorder.rect`）都采用 `[0, 1]` 相对比例坐标（与截图分辨率无关）：

```ts
export interface NormalizedRect {
  x: number;      // 左上角 X，0 = 最左，1 = 最右
  y: number;      // 左上角 Y，0 = 最顶，1 = 最底
  width: number;  // 宽度占比 (0..1)
  height: number; // 高度占比 (0..1)
}
```

### 快速量坐标技巧

在 Remotion Studio 中把 `PaperReveal` 的 `showGrid={true}` 或 `FigureFocus` 的 `showPageGrid={true}` / `showFigureGrid={true}` 打开，画面会叠加 0.1 刻度的辅助网格，读出数值填入配置后再关闭即可。

### 替换为真实论文截图

将 PixPin / 浏览器截取的论文图片放入 `public/` 目录，然后通过 Remotion 的 `staticFile` 传入：

```tsx
import { staticFile } from 'remotion';

<PaperReveal
  src={staticFile('papers/olsson-2022-p1.png')}
  aspectRatio={8.5 / 11}
  title="In-context Learning and Induction Heads"
  citation="Olsson et al., 2022"
/>
```

## 常用命令

```bash
# 安装依赖
pnpm install

# 启动 Remotion Studio 实时预览与逐帧调试
pnpm studio

# TypeScript 类型检查
pnpm typecheck

# 导出完整 Induction Head 示例成片
pnpm render:demo

# 按镜头单独导出（适合导入剪映专业版按旁白微调）
pnpm render:shot Shot01-PaperReveal out/shot01-paper-reveal.mp4
pnpm render:shot Shot02-FigureFocus out/shot02-figure-focus.mp4
pnpm render:shot Shot03-SocialPost out/shot03-social-post.mp4
pnpm render:shot Shot04-TokenAttention out/shot04-token-attention.mp4
pnpm render:shot Shot05-FlowDiagram out/shot05-flow-diagram.mp4

# 导出真实 Anthropic 博客论文选字高亮示例（transformer-circuits.pub 原文截图）
pnpm render:shot RealAnthropic-Sequence out/real-anthropic-sequence.mp4
pnpm render:shot RealAnthropic-Highlight out/real-anthropic-highlight.mp4
```
