import React from 'react';
import { View, StyleSheet } from 'react-native';
import { IS_WEARABLE, WEARABLE_PADDING } from '../utils/screen';
import { COLORS } from '../constants/theme';

const ROUND_SAFE_PCT = 0.18;
const ROUND_SAFE_SMALL_PCT = 0.22;

export default function WearableLayout({ children, style, roundSafe = true }) {
  if (!IS_WEARABLE) {
    return <>{children}</>;
  }

  const pct = WEARABLE_PADDING < 14 ? ROUND_SAFE_SMALL_PCT : ROUND_SAFE_PCT;

  return (
    <View
      style={[
        styles.container,
        roundSafe && {
          paddingLeft: `${pct * 100}%`,
          paddingRight: `${pct * 100}%`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
