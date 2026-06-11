import { Platform } from 'react-native';

// ─────────────────────────────────────────────────────────────────
//  BirgeBuy Design System v2 — "Базар" (warm, tactile, KZ-flavour)
//  Alternate preset "Степь" is exported but not active.
//  Switch active preset by changing ACTIVE_PRESET below.
// ─────────────────────────────────────────────────────────────────

// ── Colour palettes ───────────────────────────────────────────────

const bazarColors = {
  primary:        '#BE4A2B',
  primaryPressed: '#A03C20',
  primarySoft:    '#F5E1D8',
  primaryLight:   '#F5E1D8',  // backward-compat alias

  accent:         '#137A52',
  accentSoft:     '#E2F1E8',
  accentLight:    '#E2F1E8',  // backward-compat alias

  gold:           '#CE9A33',
  goldSoft:       '#F7EBCF',

  warning:        '#C57700',
  warningSoft:    '#FBEFD7',
  warningLight:   '#FBEFD7',  // backward-compat alias
  danger:         '#C5402F',

  background:     '#F6EFE3',
  card:           '#FFFFFF',
  cardWarm:       '#FFFBF4',
  border:         '#E9DECC',
  borderStrong:   '#D6C8B0',

  textPrimary:    '#211A14',
  textSecondary:  '#6B5E52',
  textMuted:      '#9C8F80',
  strikethrough:  '#9C8F80',

  aliexpress: '#E03E00', amazon: '#FF9900', temu: '#C95014',
  ebay: '#E53238', zalando: '#FF6900', asos: '#2D2D2D',
  taobao: '#FF4000', pinduoduo: '#CC0000',

  skeleton:        '#ECE2D2',
  skeletonShimmer: '#F6EFE3',
};

const stepColors = {
  ...bazarColors,
  primary:        '#15776A',
  primaryPressed: '#0F5E54',
  primarySoft:    '#DCF0ED',
  primaryLight:   '#DCF0ED',
  accent:         '#BE4A2B',
  accentSoft:     '#F5E1D8',
  accentLight:    '#F5E1D8',
};

// ── Font-family maps ──────────────────────────────────────────────

const bazarFonts = {
  display:     'Spectral_700Bold',
  displaySemi: 'Spectral_600SemiBold',
  text:        'GolosText_400Regular',
  textMed:     'GolosText_500Medium',
  textSemi:    'GolosText_600SemiBold',
  textBold:    'GolosText_700Bold',
  // System monospace fallback for eSIM ID codes (no extra package needed)
  mono:        Platform.select({ ios: 'Menlo', default: 'monospace' }) as string,
} as const;

const stepFonts = {
  ...bazarFonts,
  display:     'Unbounded_700Bold',
  displaySemi: 'Unbounded_700Bold',
} as const;

// ── Preset registry ───────────────────────────────────────────────

export const PRESETS = {
  bazar: { colors: bazarColors, fonts: bazarFonts },
  step:  { colors: stepColors,  fonts: stepFonts  },
} as const;

export type PresetKey = keyof typeof PRESETS;
export const ACTIVE_PRESET: PresetKey = 'bazar';

// ── Active-preset exports (consumed by all screens) ───────────────

const _preset = PRESETS[ACTIVE_PRESET];
export const colors = _preset.colors;
const _f = _preset.fonts;

export const radii   = { xs: 6, sm: 8, md: 12, lg: 16, xl: 20, full: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const shadow = {
  card: {
    shadowColor:   '#5A3A20',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius:  16,
    elevation:     3,
  },
  soft: {
    shadowColor:   '#5A3A20',
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius:  8,
    elevation:     2,
  },
};

export const typography = {
  hero:        { fontFamily: _f.display,     fontSize: 34, lineHeight: 40, letterSpacing: -0.4, color: colors.textPrimary },
  h1:          { fontFamily: _f.display,     fontSize: 27, lineHeight: 32, letterSpacing: -0.3, color: colors.textPrimary },
  h2:          { fontFamily: _f.displaySemi, fontSize: 20, lineHeight: 26,                      color: colors.textPrimary },
  h3:          { fontFamily: _f.textSemi,    fontSize: 16, lineHeight: 22,                      color: colors.textPrimary },
  body:        { fontFamily: _f.text,        fontSize: 15, lineHeight: 22,                      color: colors.textPrimary },
  bodyMuted:   { fontFamily: _f.text,        fontSize: 14, lineHeight: 20,                      color: colors.textSecondary },
  caption:     { fontFamily: _f.textMed,     fontSize: 12, lineHeight: 16,                      color: colors.textMuted },
  button:      { fontFamily: _f.textSemi,    fontSize: 16 },
  price:       { fontFamily: _f.textBold,    fontSize: 20,                                       color: colors.textPrimary },
  priceStrike: { fontFamily: _f.text,        fontSize: 13, color: colors.strikethrough, textDecorationLine: 'line-through' as const },
  mono:        { fontFamily: _f.mono,        fontSize: 13 },
} as const;

export const WEB_MAX_WIDTH = 480;
