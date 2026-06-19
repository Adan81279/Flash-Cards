import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const DURATION = 3000;

const ICON_MAP = {
  success: 'checkmark-circle',
  error: 'alert-circle',
  info: 'information-circle',
};

export default function Toast({ visible, message, type = 'info', onHide }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.delay(DURATION),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (onHide) onHide();
      });
    } else {
      opacity.setValue(0);
    }
  }, [visible]);

  if (!visible) return null;

  const bgColor =
    type === 'success' ? COLORS.accent :
    type === 'error' ? COLORS.danger :
    COLORS.surface;

  return (
    <Animated.View style={[styles.container, { opacity, backgroundColor: bgColor }]}>
      <Ionicons name={ICON_MAP[type]} size={20} color={COLORS.textPrimary} style={styles.icon} />
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: SIZES.screenPadding,
    right: SIZES.screenPadding,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: SIZES.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 999,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
  },
});
