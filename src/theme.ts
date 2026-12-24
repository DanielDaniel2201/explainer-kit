export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

export const COLORS = {
  canvas: '#000000',
  surface: '#0A0B0E',
  surfaceElevated: '#111318',
  border: 'rgba(255, 255, 255, 0.12)',
  borderSubtle: 'rgba(255, 255, 255, 0.07)',
  textPrimary: '#F4F4F5',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  // Paper & editorial surfaces
  paperBg: '#FBFBF9',
  paperInk: '#111827',
  paperMuted: '#4B5563',

  // Low-saturation restrained accent palette
  highlightYellow: '#E8D27C',
  highlightAmber: '#C8A464',
  accentBlue: '#7AA6C2',
  accentIndigo: '#8E96B8',
  accentEmerald: '#73A693',
  accentRose: '#C27A82',
} as const;

export const FONTS = {
  sans: '"Inter", "SF Pro Display", "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
  serif: '"Newsreader", "Georgia", "Times New Roman", "Songti SC", serif',
  mono: '"JetBrains Mono", "SF Mono", "Fira Code", ui-monospace, Menlo, monospace',
} as const;

export const SHADOWS = {
  paper: '0 24px 64px rgba(0, 0, 0, 0.6)',
  elevated: '0 20px 56px rgba(0, 0, 0, 0.65)',
  card: 'none',
} as const;

export const TIMING = {
  quickFrames: 10,
  standardFrames: 18,
  deliberateFrames: 26,
  memeFlashFrames: 18, // 0.6s @ 30fps
} as const;
