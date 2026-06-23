import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system/legacy';

const DATA_DIR = FileSystem.documentDirectory + 'lingowatch/';
const KEYS = {
  STREAK: 'LingoWatch_streak',
  DAILY_PROGRESS: 'LingoWatch_dailyProgress',
  PROFILE: 'LingoWatch_profile',
};

const LARGE_KEYS = {
  DECKS: 'decks',
  HISTORY: 'history',
};

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(DATA_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DATA_DIR, { intermediates: true });
  }
}

async function writeLarge(key, data) {
  await ensureDir();
  const path = DATA_DIR + key + '.json';
  await FileSystem.writeAsStringAsync(path, JSON.stringify(data));
}

async function readLarge(key, fallback) {
  await ensureDir();
  const path = DATA_DIR + key + '.json';
  try {
    const content = await FileSystem.readAsStringAsync(path);
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

function todayKey() {
  return new Date().toISOString().split('T')[0];
}

export async function getDecks() {
  return readLarge(LARGE_KEYS.DECKS, []);
}

export async function saveDecks(data) {
  await writeLarge(LARGE_KEYS.DECKS, data);
}

export async function getHistory() {
  return readLarge(LARGE_KEYS.HISTORY, []);
}

export async function addSessionToHistory(session) {
  const history = await getHistory();
  history.unshift({
    id: Date.now().toString(),
    date: new Date().toISOString(),
    deckId: session.deckId || 'unknown',
    deckName: session.deckName || 'General',
    wordsReviewed: session.wordsReviewed,
    correct: session.correct || 0,
    incorrect: session.incorrect || 0,
    goalReached: session.goalReached || false,
  });
  const trimmed = history.slice(0, 500);
  await writeLarge(LARGE_KEYS.HISTORY, trimmed);
  return trimmed;
}

export async function getStreak() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.STREAK);
    if (raw !== null) return JSON.parse(raw);
    const defaultStreak = { currentStreak: 0, lastActiveDate: null };
    await SecureStore.setItemAsync(KEYS.STREAK, JSON.stringify(defaultStreak));
    return defaultStreak;
  } catch {
    return { currentStreak: 0, lastActiveDate: null };
  }
}

export async function saveStreak(data) {
  try {
    await SecureStore.setItemAsync(KEYS.STREAK, JSON.stringify(data));
  } catch (error) {
    console.warn('[storageService] Error al guardar racha:', error);
  }
}

export async function getDailyProgress() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.DAILY_PROGRESS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed.date === todayKey()) return parsed;
    }
    const defaultProgress = { date: todayKey(), wordsReviewed: 0 };
    await SecureStore.setItemAsync(KEYS.DAILY_PROGRESS, JSON.stringify(defaultProgress));
    return defaultProgress;
  } catch {
    return { date: todayKey(), wordsReviewed: 0 };
  }
}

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

export async function resetDailyProgress() {
  try {
    const fresh = { date: todayKey(), wordsReviewed: 0 };
    await SecureStore.setItemAsync(KEYS.DAILY_PROGRESS, JSON.stringify(fresh));
    return fresh;
  } catch (error) {
    console.warn('[storageService] Error al reiniciar progreso:', error);
  }
}

export async function getProfile() {
  try {
    const raw = await SecureStore.getItemAsync(KEYS.PROFILE);
    if (raw !== null) return JSON.parse(raw);
    const defaultProfile = { name: 'Estudiante', createdAt: new Date().toISOString() };
    await SecureStore.setItemAsync(KEYS.PROFILE, JSON.stringify(defaultProfile));
    return defaultProfile;
  } catch {
    return { name: 'Estudiante', createdAt: new Date().toISOString() };
  }
}

export async function saveProfile(data) {
  try {
    await SecureStore.setItemAsync(KEYS.PROFILE, JSON.stringify(data));
  } catch (error) {
    console.warn('[storageService] Error al guardar perfil:', error);
    throw new Error('No se pudo guardar el perfil.');
  }
}

const DECK_ROUNDS_KEY = 'LingoWatch_deckRounds';
const MAX_ROUNDS_PER_DAY = 3;

export async function getDeckRounds(deckId) {
  try {
    const raw = await SecureStore.getItemAsync(DECK_ROUNDS_KEY);
    if (raw === null) return 0;
    const data = JSON.parse(raw);
    const entry = data[todayKey() + '_' + deckId];
    return entry || 0;
  } catch {
    return 0;
  }
}

export async function incrementDeckRounds(deckId) {
  try {
    const raw = await SecureStore.getItemAsync(DECK_ROUNDS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const key = todayKey() + '_' + deckId;
    data[key] = (data[key] || 0) + 1;
    await SecureStore.setItemAsync(DECK_ROUNDS_KEY, JSON.stringify(data));
    return data[key];
  } catch (error) {
    console.warn('[storageService] Error al incrementar rondas:', error);
    return 0;
  }
}

export async function getMaxRounds() {
  return MAX_ROUNDS_PER_DAY;
}

const STUDY_SESSION_PREFIX = 'LingoWatch_studySession_';

export async function saveStudySession(deckId, sessionState) {
  try {
    const key = STUDY_SESSION_PREFIX + deckId;
    const payload = {
      ...sessionState,
      savedAt: new Date().toISOString(),
      date: todayKey(),
    };
    await SecureStore.setItemAsync(key, JSON.stringify(payload));
  } catch (error) {
    console.warn('[storageService] Error al guardar sesión:', error);
  }
}

export async function getStudySession(deckId) {
  try {
    const key = STUDY_SESSION_PREFIX + deckId;
    const raw = await SecureStore.getItemAsync(key);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    if (data.date !== todayKey()) {
      await SecureStore.deleteItemAsync(key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export async function clearStudySession(deckId) {
  try {
    const key = STUDY_SESSION_PREFIX + deckId;
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.warn('[storageService] Error al limpiar sesión:', error);
  }
}
