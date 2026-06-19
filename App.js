/**
 * App.js — Punto de entrada de LingoWatch
 *
 * Propósito:
 *   Orquestar la navegación entre pantallas (Dashboard ↔ Flashcards),
 *   conectar los hooks de datos con las pantallas, y envolver todo
 *   en el ErrorBoundary para capturar errores inesperados.
 *
 * Navegación:
 *   No se usa React Navigation para evitar dependencias pesadas.
 *   En su lugar, manejamos un estado local 'screen' que alterna entre:
 *     - 'dashboard': pantalla principal
 *     - 'study': sesión de flashcards
 *
 * Flujo de datos:
 *   App.js posee el hook useVocabulary (fuente de verdad del vocabulario).
 *   Crea el hook useStudySession pasándole el vocabulario y un callback.
 *   Pasa la sesión a FlashcardScreen.
 *   Al terminar la sesión, vuelve al dashboard y refresca la racha.
 */

import React, { useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import ErrorBoundary from './src/components/ErrorBoundary';
import DashboardScreen from './src/screens/DashboardScreen';
import FlashcardScreen from './src/screens/FlashcardScreen';
import useVocabulary from './src/hooks/useVocabulary';
import useStudySession from './src/hooks/useStudySession';
import useStreak from './src/hooks/useStreak';
import { incrementDailyProgress } from './src/services/storageService';

export default function App() {
  const [screen, setScreen] = useState('dashboard');
  const { vocabulary, loading, error, updateWord } = useVocabulary();
  const { streak, refreshStreak } = useStreak();

  const handleWordReviewed = useCallback(async (wordId, result) => {
    await updateWord(wordId, result);
    await incrementDailyProgress();
    await refreshStreak();
  }, [updateWord, refreshStreak]);

  const session = useStudySession(vocabulary, handleWordReviewed);

  const handleStartStudy = useCallback(() => {
    setScreen('study');
  }, []);

  const handleGoBack = useCallback(() => {
    setScreen('dashboard');
  }, []);

  return (
    <ErrorBoundary>
      <StatusBar style="light" />
      {screen === 'dashboard' ? (
        <DashboardScreen onStartStudy={handleStartStudy} />
      ) : (
        <FlashcardScreen session={session} onGoBack={handleGoBack} />
      )}
    </ErrorBoundary>
  );
}
