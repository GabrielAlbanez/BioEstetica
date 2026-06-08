// src/constants/theme.js
// Paleta de cores principal do app — tons pastéis e rose gold

export const COLORS = {
  // Rose Gold gradient spectrum
  roseGold: '#B76E79',
  roseGoldLight: '#D4A0A7',
  roseGoldDark: '#8B4F5A',

  // Pastéis de fundo
  blush: '#FFF0F3',       // fundo principal
  lavender: '#F5F0FF',    // destaque suave
  peach: '#FFF4EE',       // card alternativo
  mint: '#F0FAF5',        // confirmação / sucesso

  // Neutros
  white: '#FFFFFF',
  offWhite: '#FFF9FB',
  lightGray: '#F2EEF0',
  gray: '#BFB8BB',
  darkGray: '#6E6570',
  dark: '#2D2030',        // texto principal

  // Semânticos
  success: '#7DC9A0',
  warning: '#F0C98A',
  error: '#E07070',
  info: '#89B4E0',

  // Gradientes (uso com LinearGradient)
  gradientRose: ['#D4A0A7', '#B76E79'],
  gradientBlush: ['#FFF0F3', '#FFD6DF'],
};

export const FONTS = {
  // Tamanhos
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  display: 34,

  // Pesos
  light: '300',
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 32,
  full: 9999,
};

export const SHADOWS = {
  soft: {
    shadowColor: '#B76E79',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  card: {
    shadowColor: '#B76E79',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
};