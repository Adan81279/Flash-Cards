import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { getDueWords } from '../services/ankiService';
import { DAILY_GOAL } from '../constants/theme';

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function useStudySession(vocabulary, onWordReviewed, savedState = null) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [goalReached, setGoalReached] = useState(false);
  const [wordsReviewed, setWordsReviewed] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const reviewedWordIds = useRef(new Set());
  const vocabRef = useRef(vocabulary);

  useEffect(() => {
    vocabRef.current = vocabulary;
    reviewedWordIds.current = new Set();

    if (savedState && savedState.queue && savedState.queue.length > 0) {
      setQueue(savedState.queue);
      setIndex(savedState.index || 0);
      setGoalReached(savedState.goalReached || false);
      setWordsReviewed(savedState.wordsReviewed || 0);
      setCorrectCount(savedState.correctCount || 0);
      setIncorrectCount(savedState.incorrectCount || 0);
      if (savedState.reviewedWordIds) {
        reviewedWordIds.current = new Set(savedState.reviewedWordIds);
      }
      if (savedState.revealed !== undefined) {
        setRevealed(savedState.revealed);
      }
    } else {
      const due = getDueWords(vocabulary);
      setQueue(due);
      setIndex(0);
      setRevealed(false);
      setGoalReached(false);
      setWordsReviewed(0);
      setCorrectCount(0);
      setIncorrectCount(0);
    }
  }, [vocabulary, savedState]);

  const currentWord = useMemo(() => {
    return queue.length > 0 && index < queue.length ? queue[index] : null;
  }, [queue, index]);

  const isSessionComplete = useMemo(() => {
    return queue.length === 0 || index >= queue.length;
  }, [queue, index]);

  const handleReveal = useCallback(() => {
    setRevealed(true);
  }, []);

  const handleAnswer = useCallback(async (result) => {
    if (!currentWord) return;
    try {
      await onWordReviewed(currentWord.id, result);
      reviewedWordIds.current.add(currentWord.id);
      setWordsReviewed((prev) => prev + 1);
      if (result === 'sabia') {
        setCorrectCount((prev) => prev + 1);
      } else {
        setIncorrectCount((prev) => prev + 1);
      }
      setIndex((prev) => {
        const nextIndex = prev + 1;
        if (nextIndex >= DAILY_GOAL) {
          setGoalReached(true);
        }
        return nextIndex;
      });
      setRevealed(false);
    } catch (err) {
      throw err;
    }
  }, [currentWord, onWordReviewed]);

  const getSessionState = useCallback(() => {
    return {
      queue,
      index,
      goalReached,
      wordsReviewed,
      correctCount,
      incorrectCount,
      revealed,
      reviewedWordIds: Array.from(reviewedWordIds.current),
    };
  }, [queue, index, goalReached, wordsReviewed, correctCount, incorrectCount, revealed]);

  const resetSession = useCallback(() => {
    const due = getDueWords(vocabRef.current);
    setQueue(due);
    setIndex(0);
    setRevealed(false);
    setGoalReached(false);
    setWordsReviewed(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    reviewedWordIds.current = new Set();
  }, []);

  const reviewAllSession = useCallback(() => {
    const all = shuffleArray(vocabRef.current);
    setQueue(all);
    setIndex(0);
    setRevealed(false);
    setGoalReached(false);
    setWordsReviewed(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    reviewedWordIds.current = new Set();
  }, []);

  const remainingCount = queue.length - index;
  const totalVocabulary = vocabulary.length;

  return {
    currentWord,
    revealed,
    isSessionComplete,
    goalReached,
    remainingCount,
    wordsReviewed,
    correctCount,
    incorrectCount,
    totalDue: queue.length,
    totalVocabulary,
    handleReveal,
    handleAnswer,
    getSessionState,
    resetSession,
    reviewAllSession,
  };
}
