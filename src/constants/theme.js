import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const IS_WEARABLE = width < 320;

export const COLORS = {
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceLight: '#2A2A2A',
  card: '#1E1E1E',
  textPrimary: '#FFFFFF',
  textSecondary: '#9E9E9E',
  accent: '#4CAF50',
  accentLight: '#81C784',
  danger: '#F44336',
  dangerLight: '#E57373',
  warning: '#FFC107',
  info: '#42A5F5',
  purple: '#AB47BC',
  teal: '#26A69A',
  orange: '#FF7043',
  tabInactive: '#555555',
  tabActive: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.7)',
  border: '#2C2C2C',
  inputBg: '#252525',
};

export const SIZES = {
  screenPadding: IS_WEARABLE ? 12 : 20,
  buttonHeight: IS_WEARABLE ? 44 : 52,
  buttonRadius: IS_WEARABLE ? 22 : 26,
  iconSize: IS_WEARABLE ? 20 : 24,
  iconSizeSmall: IS_WEARABLE ? 16 : 18,
  iconSizeLarge: IS_WEARABLE ? 26 : 32,
  progressRingSize: IS_WEARABLE ? 80 : 110,
  progressRingStroke: IS_WEARABLE ? 6 : 8,
  tabHeight: IS_WEARABLE ? 50 : 60,
  cardRadius: IS_WEARABLE ? 12 : 16,
  borderRadius: IS_WEARABLE ? 10 : 12,
  inputRadius: IS_WEARABLE ? 8 : 10,
};

export const FONTS = {
  title: IS_WEARABLE ? 20 : 26,
  heading: IS_WEARABLE ? 16 : 20,
  body: IS_WEARABLE ? 14 : 16,
  caption: IS_WEARABLE ? 11 : 13,
  small: IS_WEARABLE ? 10 : 11,
};

export const DAILY_GOAL = 10;
