import { useState, useEffect, useCallback } from 'react';
import { getDecks, saveDecks } from '../services/storageService';
import { createDeck } from '../services/deckService';
import VOCABULARY_SEED from '../data/vocabulary.json';

export default function useDecks() {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        let data = await getDecks();
        if (data.length === 0) {
          const defaultDeck = {
            id: 'deck_default_' + Date.now(),
            name: 'Vocabulario Básico',
            description: 'Palabras esenciales en inglés - 20 palabras',
            createdAt: new Date().toISOString(),
            words: VOCABULARY_SEED.map((w, i) => ({
              ...w,
              id: 'dw_' + i + '_' + Date.now(),
            })),
          };
          data = [defaultDeck];
          await saveDecks(data);
        }
        if (mounted) setDecks(data);
      } catch (err) {
        console.warn('[useDecks] Error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const addDeck = useCallback(async (name, description, words) => {
    const newDeck = createDeck(name, description, words);
    const updated = [...decks, newDeck];
    setDecks(updated);
    await saveDecks(updated);
    return newDeck;
  }, [decks]);

  const removeDeck = useCallback(async (deckId) => {
    const updated = decks.filter((d) => d.id !== deckId);
    setDecks(updated);
    await saveDecks(updated);
    return updated;
  }, [decks]);

  const getDeckById = useCallback((deckId) => {
    return decks.find((d) => d.id === deckId) || null;
  }, [decks]);

  const updateDeckWords = useCallback(async (deckId, newWords) => {
    const updated = decks.map((d) => {
      if (d.id !== deckId) return d;
      return { ...d, words: newWords };
    });
    setDecks(updated);
    await saveDecks(updated);
    return updated;
  }, [decks]);

  const reloadDecks = useCallback(async () => {
    const data = await getDecks();
    setDecks(data);
    return data;
  }, []);

  const totalWords = decks.reduce((acc, d) => acc + d.words.length, 0);

  return {
    decks,
    loading,
    addDeck,
    removeDeck,
    getDeckById,
    updateDeckWords,
    reloadDecks,
    totalWords,
  };
}
