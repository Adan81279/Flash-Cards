/**
 * DashboardScreen.js — Pantalla principal de LingoWatch
 *
 * Propósito:
 *   Mostrar al usuario un resumen de su progreso diario y su racha actual,
 *   con un botón grande para iniciar la sesión de estudio. Es la primera
 *   pantalla que ve el usuario al abrir la app.
 *
 * Componentes visuales:
 *   - Título "LingoWatch"
 *   - Indicador de racha (🔥 N días)
 *   - ProgressRing (porcentaje de meta diaria)
 *   - Contador "X / Y palabras"
 *   - Botón "INICIAR ESTUDIO"
 */

import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import ProgressRing from '../components/ProgressRing';
import Toast from '../components/Toast';
import useStreak from '../hooks/useStreak';
import { getDailyProgress } from '../services/storageService';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

export default function DashboardScreen({ onStartStudy }) {
  const { streak, loading: streakLoading, refreshStreak } = useStreak();
  const [wordsReviewed, setWordsReviewed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const progress = await getDailyProgress();
        if (mounted) setWordsReviewed(progress.wordsReviewed);
      } catch (err) {
        if (mounted) {
          setToast({ visible: true, message: 'Error al cargar progreso', type: 'error' });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleStart = async () => {
    await refreshStreak();
    onStartStudy();
  };

  if (loading || streakLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  const percentage = Math.min((wordsReviewed / DAILY_GOAL) * 100, 100);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LingoWatch</Text>

      <View style={styles.streakRow}>
        <Text style={styles.streakIcon}>🔥</Text>
        <Text style={styles.streakText}>{streak} día{streak !== 1 ? 's' : ''}</Text>
      </View>

      <ProgressRing percentage={percentage} />

      <Text style={styles.counter}>
        {wordsReviewed} / {DAILY_GOAL} palabras
      </Text>

      <TouchableOpacity style={styles.startButton} onPress={handleStart} activeOpacity={0.7}>
        <Text style={styles.startButtonText}>INICIAR ESTUDIO</Text>
      </TouchableOpacity>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.screenPadding,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakIcon: {
    fontSize: 24,
    marginRight: 6,
  },
  streakText: {
    color: COLORS.warning,
    fontSize: FONTS.heading,
    fontWeight: '600',
  },
  counter: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    marginTop: 12,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: SIZES.buttonRadius,
    width: '100%',
    alignItems: 'center',
  },
  startButtonText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
