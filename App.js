import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import ErrorBoundary from './src/components/ErrorBoundary';
import BottomTabNav from './src/components/BottomTabNav';
import DashboardScreen from './src/screens/DashboardScreen';
import CreateDeckScreen from './src/screens/CreateDeckScreen';
import FlashcardScreen from './src/screens/FlashcardScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import useDecks from './src/hooks/useDecks';
import useStudySession from './src/hooks/useStudySession';
import useStreak from './src/hooks/useStreak';
import useHistory from './src/hooks/useHistory';
import { calculateNewLevel } from './src/services/ankiService';
import { incrementDailyProgress, saveStudySession, getStudySession, clearStudySession, getDeckRounds, incrementDeckRounds, getMaxRounds } from './src/services/storageService';
import { COLORS } from './src/constants/theme';

export default function App() {
  const [screen, setScreen] = useState('deck-list');
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [savedSession, setSavedSession] = useState(null);
  const [deckRounds, setDeckRounds] = useState(0);
  const [maxRounds, setMaxRounds] = useState(3);

  const { decks, loading: decksLoading, addDeck, removeDeck, getDeckById, updateDeckWords, reloadDecks } = useDecks();
  const { refreshStreak } = useStreak();
  const { saveSession } = useHistory();
  const sessionRef = useRef(null);

  const activeDeck = activeDeckId ? getDeckById(activeDeckId) : null;

  const activeVocabulary = useMemo(
    () => (activeDeck ? activeDeck.words : []),
    [activeDeck]
  );

  const persistSessionProgress = useCallback(async () => {
    if (sessionRef.current && activeDeck) {
      const state = sessionRef.current.getSessionState();
      if (state.wordsReviewed > 0) {
        await saveStudySession(activeDeck.id, state);
      }
    }
  }, [activeDeck]);

  const handleWordReviewed = useCallback(async (wordId, result) => {
    if (!activeDeck) return;
    const updatedWords = activeDeck.words.map((w) => {
      if (w.id !== wordId) return w;
      const newLevel = calculateNewLevel(result, w.nivel_conocimiento);
      return { ...w, nivel_conocimiento: newLevel, ultima_practica: new Date().toISOString() };
    });
    await updateDeckWords(activeDeck.id, updatedWords);
    await incrementDailyProgress();
    await refreshStreak();
    await persistSessionProgress();
  }, [activeDeck, updateDeckWords, refreshStreak, persistSessionProgress]);

  const [sessionKey, setSessionKey] = useState(0);

  const session = useStudySession(activeVocabulary, handleWordReviewed, savedSession);
  sessionRef.current = session;

  useEffect(() => {
    if (session.isSessionComplete && session.wordsReviewed > 0 && activeDeck) {
      clearStudySession(activeDeck.id);
      incrementDeckRounds(activeDeck.id).then((r) => setDeckRounds(r));
    }
  }, [session.isSessionComplete, session.wordsReviewed, activeDeck]);

  const saveCurrentSession = useCallback(async () => {
    if (sessionRef.current && activeDeck) {
      const { wordsReviewed, correctCount, incorrectCount, goalReached } = sessionRef.current;
      if (wordsReviewed > 0) {
        await saveSession({
          deckId: activeDeck.id,
          deckName: activeDeck.name,
          wordsReviewed,
          correct: correctCount,
          incorrect: incorrectCount,
          goalReached,
        });
      }
    }
  }, [saveSession, activeDeck]);

  const handleStartStudy = useCallback(async (deckId) => {
    setActiveDeckId(deckId);
    setSavedSession(null);
    const [existing, rounds, maxR] = await Promise.all([
      getStudySession(deckId),
      getDeckRounds(deckId),
      getMaxRounds(),
    ]);
    setDeckRounds(rounds);
    setMaxRounds(maxR);
    if (existing && existing.wordsReviewed > 0) {
      setSavedSession(existing);
    }
    setSessionKey((k) => k + 1);
    setScreen('study');
  }, []);

  const handleGoBack = useCallback(async () => {
    await persistSessionProgress();
    await saveCurrentSession();
    setScreen('deck-list');
    setActiveDeckId(null);
    setSavedSession(null);
  }, [persistSessionProgress, saveCurrentSession]);

  const handleCreateDeck = useCallback(() => {
    setScreen('create-deck');
  }, []);

  const handleSaveDeck = useCallback(async (name, description, words) => {
    await addDeck(name, description, words);
    setScreen('deck-list');
  }, [addDeck]);

  const handleTabNav = useCallback(async (tabKey) => {
    if (screen === 'study') {
      await persistSessionProgress();
      await saveCurrentSession();
      setActiveDeckId(null);
      setSavedSession(null);
    }
    setScreen(tabKey);
  }, [screen, persistSessionProgress, saveCurrentSession]);

  const handleRetry = useCallback(async (mode = 'due') => {
    if (activeDeck) {
      await clearStudySession(activeDeck.id);
      if (mode === 'due') {
        const r = await incrementDeckRounds(activeDeck.id);
        setDeckRounds(r);
      }
    }
    setSessionKey((k) => k + 1);
    session.reviewAllSession();
  }, [activeDeck, session]);

  const renderScreen = () => {
    switch (screen) {
      case 'study':
        return (
          <FlashcardScreen
            key={sessionKey}
            session={session}
            onGoBack={handleGoBack}
            onRetry={handleRetry}
            deckName={activeDeck?.name || ''}
            deckRounds={deckRounds}
            maxRounds={maxRounds}
          />
        );
      case 'create-deck':
        return (
          <CreateDeckScreen
            onGoBack={() => setScreen('deck-list')}
            onSave={handleSaveDeck}
          />
        );
      case 'statistics':
        return <StatisticsScreen />;
      case 'history':
        return <HistoryScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return (
          <DashboardScreen
            onStartStudy={handleStartStudy}
            onStartCreate={handleCreateDeck}
            decks={decks}
            loading={decksLoading}
            removeDeck={removeDeck}
            onImportDeck={reloadDecks}
          />
        );
    }
  };

  const showTabBar = screen !== 'study' && screen !== 'create-deck';

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />
        <View style={styles.content}>
          {renderScreen()}
        </View>
        {showTabBar && <BottomTabNav activeScreen={screen} onNavigate={handleTabNav} />}
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
});
