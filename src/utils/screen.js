import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');
const smallestSide = Math.min(width, height);

export const IS_WEARABLE = smallestSide < 320;

export const WEARABLE_THRESHOLD = 320;

export const WEARABLE_PADDING = smallestSide < 280 ? 12 : 16;

export function isRoundLike() {
  return Platform.OS === 'android' && smallestSide < 320;
}

export const WEARABLE_CARD_PADDING = smallestSide < 300 ? 10 : 14;

export const SCREEN_SIZE = {
  width,
  height,
  smallestSide,
  isWearable: IS_WEARABLE,
};
