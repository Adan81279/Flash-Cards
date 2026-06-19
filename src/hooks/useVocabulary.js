/**
 * useVocabulary.js — Hook para gestionar el vocabulario y su persistencia
 *
 * Propósito:
 *   Centralizar la carga, actualización y sincronización del listado de palabras.
 *   Expone estados de carga (loading) y error para que la UI pueda reaccionar.
 *
 * Uso:
 *   const { vocabulary, loading, error, updateWord } = useVocabulary();
 *   updateWord('w001', 'sabia'); // actualiza la palabra y persiste
 */

import { useState, useEffect, useCallback } from 'react';
import { getVocabulary, saveVocabulary } from '../services/storageService';
import { calculateNewLevel } from '../services/ankiService';

export default function useVocabulary() {
  const [vocabulary, setVocabulary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getVocabulary();
        if (mounted) setVocabulary(data);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const updateWord = useCallback(async (wordId, result) => {
    try {
      const updated = vocabulary.map((w) => {
        if (w.id !== wordId) return w;
        const newLevel = calculateNewLevel(result, w.nivel_conocimiento);
        return {
          ...w,
          nivel_conocimiento: newLevel,
          ultima_practica: new Date().toISOString(),
        };
      });
      setVocabulary(updated);
      await saveVocabulary(updated);
      return updated.find((w) => w.id === wordId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [vocabulary]);

  return { vocabulary, loading, error, updateWord };
}
