/**
 * theme.js — Constantes de diseño para LingoWatch
 *
 * Propósito:
 *   Centralizar tokens visuales (colores, tamaños, espaciados) para mantener
 *   consistencia en toda la interfaz del wearable y facilitar cambios globales.
 *
 * Filosofía de diseño:
 *   - Fondo negro puro (#000000) para ahorrar batería en pantallas OLED.
 *   - Texto blanco de alto contraste para legibilidad.
 *   - Botones grandes (mín. 44pt) optimizados para "taps" en reloj.
 *   - Tipografía amplia sin dependencia de fuentes personalizadas.
 */

export const COLORS = {
  background: '#000000',
  surface: '#1A1A1A',
  textPrimary: '#FFFFFF',
  textSecondary: '#AAAAAA',
  accent: '#4CAF50',
  danger: '#F44336',
  warning: '#FFC107',
  overlay: 'rgba(0,0,0,0.7)',
};

export const SIZES = {
  screenPadding: 16,
  buttonHeight: 56,
  buttonRadius: 28,
  iconSize: 32,
  progressRingSize: 120,
  progressRingStroke: 8,
};

export const FONTS = {
  title: 28,
  heading: 22,
  body: 18,
  caption: 14,
};

export const DAILY_GOAL = 10;
