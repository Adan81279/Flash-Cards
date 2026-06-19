/**
 * useStreak.js — Hook para gestionar la racha de estudio diaria
 *
 * Propósito:
 *   Leer, calcular y persistir la "racha" (streak) de días consecutivos
 *   en que el usuario completó su meta diaria.
 *
 * Lógica:
 *   1. Al montar, carga la racha guardada y el progreso de hoy.
 *   2. Si hoy se completó la meta, verifica si ayer también se completó
 *      para mantener o incrementar la racha.
 *   3. Si hoy NO se ha completado, la racha no se modifica (solo avanza
 *      cuando se completa la meta).
 *
 * Uso:
 *   const { streak, loading, refreshStreak } = useStreak();
 *   // Llamar refreshStreak() después de cada palabra repasada
 */

import { useState, useEffect, useCallback } from 'react';
import { getStreak, saveStreak, getDailyProgress } from '../services/storageService';
import { DAILY_GOAL } from '../constants/theme';

export default function useStreak() {
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getStreak();
        if (mounted) setStreak(data.currentStreak);
      } catch (err) {
        console.warn('[useStreak] Error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const refreshStreak = useCallback(async () => {
    try {
      const progress = await getDailyProgress();
      const streakData = await getStreak();

      if (progress.wordsReviewed >= DAILY_GOAL) {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        if (streakData.lastActiveDate === yesterday) {
          streakData.currentStreak += 1;
        } else if (streakData.lastActiveDate !== today) {
          streakData.currentStreak = 1;
        }
        streakData.lastActiveDate = today;
        await saveStreak(streakData);
        setStreak(streakData.currentStreak);
      }
    } catch (err) {
      console.warn('[useStreak] Error al refrescar:', err);
    }
  }, []);

  return { streak, loading, refreshStreak };
}
