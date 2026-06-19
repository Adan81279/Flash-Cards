import { useState, useMemo, useCallback, useEffect } from 'react';
import { getDueWords } from '../services/ankiService';
import { DAILY_GOAL } from '../constants/theme';

export default function useStudySession(vocabulary, onWordReviewed) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [goalReached, setGoalReached] = useState(false);
  const [wordsReviewed, setWordsReviewed] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);

  useEffect(() => {
    const due = getDueWords(vocabulary);
    setQueue(due);
    setIndex(0);
    setRevealed(false);
    setGoalReached(false);
    setWordsReviewed(0);
    setCorrectCount(0);
    setIncorrectCount(0);
  }, [vocabulary]);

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
      const newCount = wordsReviewed + 1;
      setWordsReviewed(newCount);
      if (result === 'sabia') {
        setCorrectCount((prev) => prev + 1);
      } else {
        setIncorrectCount((prev) => prev + 1);
      }
      if (newCount >= DAILY_GOAL) {
        setGoalReached(true);
      }
      setIndex((prev) => prev + 1);
      setRevealed(false);
    } catch (err) {
      throw err;
    }
  }, [currentWord, wordsReviewed, onWordReviewed]);

  const remainingCount = queue.length - index;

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
    handleReveal,
    handleAnswer,
  };
}
