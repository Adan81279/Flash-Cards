/**
 * Toast.js — Notificación breve tipo "toast" para wearables
 *
 * Propósito:
 *   Mostrar mensajes de error o confirmación de forma temporal (3 segundos)
 *   sin interrumpir el flujo de la app. Diseñado para pantallas pequeñas:
 *   texto grande, fondo semitransparente, y auto-dismiss.
 *
 * Uso:
 *   <Toast visible={true} message="¡Meta cumplida!" type="success" />
 *   <Toast visible={true} message="Error al guardar" type="error" />
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const DURATION = 3000;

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
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: SIZES.screenPadding,
    right: SIZES.screenPadding,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: SIZES.buttonRadius,
    alignItems: 'center',
    zIndex: 999,
  },
  text: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    textAlign: 'center',
  },
});
