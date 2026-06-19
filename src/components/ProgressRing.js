/**
 * ProgressRing.js — Gráfico circular de progreso (SVG)
 *
 * Propósito:
 *   Mostrar el porcentaje de avance de la meta diaria mediante un anillo
 *   circular que se llena progresivamente. Está optimizado para pantallas
 *   pequeñas de reloj.
 *
 * Funcionamiento:
 *   - Usa react-native-svg para dibujar dos círculos: uno de fondo (gris oscuro)
 *     y otro de progreso (verde) cuyo perímetro se recorta según el porcentaje.
 *   - strokeDasharray + strokeDashoffset permiten "llenar" el círculo.
 *
 * @param {number} percentage - Valor entre 0 y 100
 * @param {number} size - Diámetro del anillo en px
 * @param {number} strokeWidth - Grosor de la línea del anillo
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';

export default function ProgressRing({ percentage = 0, size = 120, strokeWidth = 8 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(percentage, 0), 100);
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.surface}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.accent}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.label}>
        <Text style={styles.percent}>{Math.round(clamped)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
  },
});
