export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

export const COLORS = {
  canvas: '#000000',
  surface: '#0B0D12',
  surfaceElevated: '#131722',
  border: 'rgba(255, 255, 255, 0.14)',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  textPrimary: '#F8FAFC',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  // Paper & editorial surfaces
  paperBg: '#FBFBF9',
  paperInk: '#111827',
  paperMuted: '#4B5563',

  // Restrained accent palette
  highlightYellow: '#FDE047',
  highlightAmber: '#F59E0B',
  accentBlue: '#38BDF8',
  accentIndigo: '#818CF8',
  accentEmerald: '#34D399',
  accentRose: '#FB7185',
} as const;

export const FONTS = {
  sans: '"Inter", "SF Pro Display", "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
  serif: '"Newsreader", "Georgia", "Times New Roman", "Songti SC", serif',
  mono: '"JetBrains Mono", "SF Mono", "Fira Code", ui-monospace, Menlo, monospace',
} as const;

export const SHADOWS = {
  paper: '0 28px 80px rgba(0, 0, 0, 0.72), 0 4px 18px rgba(0, 0, 0, 0.45)',
  elevated: '0 32px 96px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.12)',
  card: '0 20px 56px rgba(0, 0, 0, 0.65)',
} as const;

export const TIMING = {
  quickFrames: 10,
  standardFrames: 18,
  deliberateFrames: 26,
  memeFlashFrames: 18, // 0.6s @ 30fps
} as const;
