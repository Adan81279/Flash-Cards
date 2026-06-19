/**
 * storageService.js — Capa de abstracción sobre expo-secure-store
 *
 * Propósito:
 *   Aislar toda la lógica de persistencia local en un solo lugar.
 *   Usa expo-secure-store (nativo de Expo, sin dependencias externas)
 *   en lugar de AsyncStorage para garantizar compatibilidad total con
 *   Expo Go, dev builds y producción.
 *
 * Flujo:
 *   1. Al inicializar, se importa el JSON semilla (vocabulary.json).
 *   2. Se intenta cargar desde SecureStore; si no existe, se escribe la semilla.
 *   3. Todas las operaciones devuelven promesas y manejan errores internamente.
 */

import * as SecureStore from 'expo-secure-store';
import VOCABULARY_SEED from '../data/vocabulary.json';

const KEYS = {
  VOCABULARY: 'LingoWatch_vocabulary',
  STREAK: 'LingoWatch_streak',
  DAILY_PROGRESS: 'LingoWatch_dailyProgress',
};

function todayKey() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Obtiene el listado completo de vocabulario desde SecureStore.
 * Si no hay datos guardados, siembra el JSON inicial y lo retorna.
 *
 * @returns {Promise<Array>} Lista de palabras
 */
export async function getVocabulary() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.VOCABULARY);
    if (raw !== null) {
      return JSON.parse(raw);
    }
    await SecureStore.setItemAsync(KEYS.VOCABULARY, JSON.stringify(VOCABULARY_SEED));
    return VOCABULARY_SEED;
  } catch (error) {
    console.warn('[storageService] Error al leer vocabulario:', error);
    return VOCABULARY_SEED;
  }
}

/**
 * Guarda el listado de vocabulario en SecureStore.
 *
 * @param {Array} data - Lista actualizada de palabras
 */
export async function saveVocabulary(data) {
  try {
    await SecureStore.setItemAsync(KEYS.VOCABULARY, JSON.stringify(data));
  } catch (error) {
    console.warn('[storageService] Error al guardar vocabulario:', error);
    throw new Error('No se pudo guardar el progreso. Reintenta.');
  }
}

/**
 * Obtiene la racha actual (streak).
 * Estructura: { currentStreak: number, lastActiveDate: string|null }
 *
 * @returns {Promise<Object>}
 */
export async function getStreak() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.STREAK);
    if (raw !== null) {
      return JSON.parse(raw);
    }
    const defaultStreak = { currentStreak: 0, lastActiveDate: null };
    await SecureStore.setItemAsync(KEYS.STREAK, JSON.stringify(defaultStreak));
    return defaultStreak;
  } catch (error) {
    console.warn('[storageService] Error al leer racha:', error);
    return { currentStreak: 0, lastActiveDate: null };
  }
}

/**
 * Guarda la racha actualizada.
 *
 * @param {Object} data - { currentStreak, lastActiveDate }
 */
export async function saveStreak(data) {
  try {
    await SecureStore.setItemAsync(KEYS.STREAK, JSON.stringify(data));
  } catch (error) {
    console.warn('[storageService] Error al guardar racha:', error);
  }
}

/**
 * Obtiene el progreso del día de hoy.
 * Estructura: { date: string, wordsReviewed: number }
 *
 * @returns {Promise<Object>}
 */
export async function getDailyProgress() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.DAILY_PROGRESS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed.date === todayKey()) {
        return parsed;
      }
    }
    const defaultProgress = { date: todayKey(), wordsReviewed: 0 };
    await SecureStore.setItemAsync(KEYS.DAILY_PROGRESS, JSON.stringify(defaultProgress));
    return defaultProgress;
  } catch (error) {
    console.warn('[storageService] Error al leer progreso diario:', error);
    return { date: todayKey(), wordsReviewed: 0 };
  }
}

/**
 * Incrementa el contador de palabras revisadas hoy en 1.
 *
 * @returns {Promise<Object>} Progreso actualizado
 */
export async function incrementDailyProgress() {
  try {
    const progress = await getDailyProgress();
    progress.wordsReviewed += 1;
    await SecureStore.setItemAsync(KEYS.DAILY_PROGRESS, JSON.stringify(progress));
    return progress;
  } catch (error) {
    console.warn('[storageService] Error al incrementar progreso:', error);
    throw new Error('No se pudo actualizar tu progreso.');
  }
}

/**
 * Reinicia el progreso diario (útil para testing o nuevo día).
 */
export async function resetDailyProgress() {
  try {
    const fresh = { date: todayKey(), wordsReviewed: 0 };
    await SecureStore.setItemAsync(KEYS.DAILY_PROGRESS, JSON.stringify(fresh));
    return fresh;
  } catch (error) {
    console.warn('[storageService] Error al reiniciar progreso:', error);
  }
}
