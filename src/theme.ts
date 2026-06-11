export const colors = {
  primary: '#6C4EE3',
  primaryLight: '#EDE9FF',
  accent: '#16A34A',
  accentLight: '#DCFCE7',
  danger: '#EF4444',
  background: '#F7F7FB',
  card: '#FFFFFF',
  border: '#E5E7EB',
  textPrimary: '#16161D',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  strikethrough: '#9CA3AF',

  aliexpress: '#FF4747',
  amazon: '#FF9900',
  temu: '#F97316',
  ebay: '#E53238',
  zalando: '#FF6900',
  asos: '#2D2D2D',
  taobao: '#FF4000',
  pinduoduo: '#CC0000',

  skeleton: '#E5E7EB',
  skeletonShimmer: '#F3F4F6',
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.textPrimary },
  h3: { fontSize: 16, fontWeight: '700' as const, color: colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400' as const, color: colors.textPrimary },
  bodySmall: { fontSize: 12, fontWeight: '400' as const, color: colors.textSecondary },
  caption: { fontSize: 11, fontWeight: '400' as const, color: colors.textMuted },
  price: { fontSize: 18, fontWeight: '700' as const, color: colors.accent },
  priceStrike: { fontSize: 14, fontWeight: '400' as const, color: colors.strikethrough, textDecorationLine: 'line-through' as const },
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
};

export const WEB_MAX_WIDTH = 480;
