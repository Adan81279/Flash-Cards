import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDecks, saveDecks } from './storageService';
import VOCABULARY_SEED from '../data/vocabulary.json';

export function createDefaultDeck() {
  return {
    id: 'deck_default_' + Date.now(),
    name: 'Vocabulario Básico',
    description: 'Palabras esenciales en inglés',
    createdAt: new Date().toISOString(),
    words: VOCABULARY_SEED.map((w, i) => ({
      ...w,
      id: 'dw_' + i + '_' + Date.now(),
    })),
  };
}

export function createDeck(name, description, words) {
  return {
    id: 'deck_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    name,
    description: description || '',
    createdAt: new Date().toISOString(),
    words: words.map((w, i) => ({
      id: 'w_' + i + '_' + Date.now(),
      palabra: w.palabra,
      fonetica: w.fonetica || '',
      traduccion: w.traduccion,
      nivel_conocimiento: 0,
      ultima_practica: null,
    })),
  };
}

export function validateDeckJson(json) {
  if (!json || typeof json !== 'object') return false;
  if (!json.name || typeof json.name !== 'string') return false;
  if (!Array.isArray(json.words) || json.words.length === 0) return false;
  for (const w of json.words) {
    if (!w.palabra || !w.traduccion) return false;
  }
  return true;
}

export async function exportDeck(deck) {
  try {
    const exportData = {
      name: deck.name,
      description: deck.description,
      exportedAt: new Date().toISOString(),
      words: deck.words.map((w) => ({
        palabra: w.palabra,
        fonetica: w.fonetica || '',
        traduccion: w.traduccion,
      })),
    };
    const json = JSON.stringify(exportData, null, 2);
    const filename = deck.name.replace(/[^a-zA-Z0-9]/g, '_') + '.json';
    const path = FileSystem.documentDirectory + filename;
    await FileSystem.writeAsStringAsync(path, json);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'application/json' });
    }
    return { success: true };
  } catch (error) {
    console.warn('[deckService] Error al exportar:', error);
    throw new Error('No se pudo exportar el mazo.');
  }
}

export async function importDeck() {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });
    if (result.canceled) return null;
    const file = result.assets[0];
    const content = await FileSystem.readAsStringAsync(file.uri);
    const data = JSON.parse(content);
    if (!validateDeckJson(data)) {
      throw new Error('El archivo no tiene un formato válido de mazo.');
    }
    const decks = await getDecks();
    const newDeck = createDeck(data.name, data.description || '', data.words);
    decks.push(newDeck);
    await saveDecks(decks);
    return newDeck;
  } catch (error) {
    console.warn('[deckService] Error al importar:', error);
    throw error;
  }
}

export async function deleteDeck(deckId) {
  try {
    const decks = await getDecks();
    const filtered = decks.filter((d) => d.id !== deckId);
    await saveDecks(filtered);
    return filtered;
  } catch (error) {
    console.warn('[deckService] Error al eliminar mazo:', error);
    throw new Error('No se pudo eliminar el mazo.');
  }
}

export async function updateDeck(updatedDeck) {
  try {
    const decks = await getDecks();
    const index = decks.findIndex((d) => d.id === updatedDeck.id);
    if (index === -1) throw new Error('Mazo no encontrado.');
    decks[index] = updatedDeck;
    await saveDecks(decks);
    return decks;
  } catch (error) {
    console.warn('[deckService] Error al actualizar mazo:', error);
    throw new Error('No se pudo actualizar el mazo.');
  }
}
