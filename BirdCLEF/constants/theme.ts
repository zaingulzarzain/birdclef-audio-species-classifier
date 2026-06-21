/**
 * BirdCLEF App — Design System
 * Premium light theme with bright/nature aesthetic
 */

export const Colors = {
  // Primary palette
  primary: '#10B981',         // Emerald green
  primaryLight: '#34D399',    // Lighter emerald
  primaryDark: '#059669',     // Darker emerald

  // Accent
  accent: '#3B82F6',          // Vibrant blue
  accentLight: '#60A5FA',     // Light blue
  accentDark: '#2563EB',      // Dark blue

  // Surface / Background
  background: '#F8FAFC',      // Light slate background
  surface: '#FFFFFF',         // Pure white card
  surfaceLight: '#F1F5F9',    // Lighter gray for secondary cards
  surfaceHighlight: '#E2E8F0',// Hover/pressed state

  // Semantic
  success: '#10B981',         // Emerald green
  successDark: '#059669',
  warning: '#F43F5E',         // Rose red
  warningLight: '#FB7185',
  info: '#0EA5E9',            // Sky blue
  infoDark: '#0284C7',

  // Text
  textPrimary: '#0F172A',     // Slate 900
  textSecondary: '#475569',   // Slate 600
  textMuted: '#94A3B8',       // Slate 400
  textOnAccent: '#FFFFFF',    // White text on blue/green background

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#34D399', '#10B981'],
  gradientAccent: ['#60A5FA', '#3B82F6'],
  gradientDark: ['#F8FAFC', '#E2E8F0'],
  gradientCard: ['rgba(255, 255, 255, 1)', 'rgba(248, 250, 252, 1)'],
  gradientSuccess: ['#34D399', '#10B981'],
  gradientWarning: ['#FB7185', '#F43F5E'],

  // Confidence bar gradient stops
  confidenceLow: '#F43F5E',
  confidenceMid: '#F59E0B',   // Amber
  confidenceHigh: '#10B981',

  // Glass morphism
  glassBg: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(0, 0, 0, 0.05)',

  // Waveform
  waveformActive: '#10B981',
  waveformInactive: 'rgba(16, 185, 129, 0.2)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const Typography = {
  // Font family (will use Inter from Google Fonts via expo-font)
  fontFamily: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    extrabold: 'Inter_800ExtraBold',
  },

  // Font sizes
  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 28,
    xxxl: 36,
    display: 48,
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
} as const;

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  button: {
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
} as const;

export const Animation = {
  fast: 200,
  normal: 350,
  slow: 500,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
} as const;
