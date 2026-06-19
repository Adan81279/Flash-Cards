import { useState, useEffect, useCallback } from 'react';
import { getHistory, addSessionToHistory } from '../services/storageService';

export default function useHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getHistory();
        if (mounted) setHistory(data);
      } catch (err) {
        console.warn('[useHistory] Error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const saveSession = useCallback(async (session) => {
    try {
      const updated = await addSessionToHistory(session);
      setHistory(updated);
    } catch (err) {
      console.warn('[useHistory] Error al guardar sesión:', err);
    }
  }, []);

  const totalWordsLearned = history.reduce((acc, s) => acc + s.wordsReviewed, 0);
  const totalCorrect = history.reduce((acc, s) => acc + (s.correct || 0), 0);
  const totalIncorrect = history.reduce((acc, s) => acc + (s.incorrect || 0), 0);
  const sessionsCompleted = history.length;

  return {
    history,
    loading,
    saveSession,
    totalWordsLearned,
    totalCorrect,
    totalIncorrect,
    sessionsCompleted,
  };
}
