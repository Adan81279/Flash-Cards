import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import Toast from '../components/Toast';
import WearableLayout from '../components/WearableLayout';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

export default function FlashcardScreen({ session, onGoBack, deckName, onRetry, deckRounds, maxRounds }) {
  const {
    currentWord, revealed, isSessionComplete, goalReached,
    remainingCount, wordsReviewed, correctCount, incorrectCount,
    totalDue, totalVocabulary, handleReveal, handleAnswer,
  } = session;
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [speaking, setSpeaking] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const ttsTimer = useRef(null);

  useEffect(() => {
    if (currentWord && !revealed) {
      ttsTimer.current = setTimeout(() => {
        speakWord(currentWord.palabra);
      }, 2000);
    }
    return () => {
      if (ttsTimer.current) clearTimeout(ttsTimer.current);
    };
  }, [currentWord?.id]);

  useEffect(() => {
    if (revealed && currentWord) {
      setTimeout(() => {
        speakWord(currentWord.traduccion);
      }, 300);
    }
  }, [revealed]);

  const speakWord = async (text) => {
    try {
      setSpeaking(true);
      const voices = await Speech.getAvailableVoicesAsync();
      const enVoice = voices.find((v) => v.language && v.language.startsWith('en'));
      const isEnglish = /^[a-zA-Z\s\/\-']+$/.test(text);
      Speech.speak(text, {
        language: isEnglish ? 'en-US' : 'es-MX',
        rate: 0.8,
        voice: enVoice?.identifier || undefined,
        onDone: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    } catch (err) {
      console.warn('[TTS] Error:', err);
      setSpeaking(false);
    }
  };

  const stopSpeech = () => {
    if (ttsTimer.current) clearTimeout(ttsTimer.current);
    Speech.stop();
    setSpeaking(false);
  };

  const animatePress = (callback) => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start(() => callback());
  };

  const onPressAnswer = async (result) => {
    stopSpeech();
    try {
      await handleAnswer(result);
    } catch (err) {
      setToast({ visible: true, message: err.message || 'Error al guardar', type: 'error' });
    }
  };

  if (isSessionComplete) {
    const allDone = totalDue === 0 && wordsReviewed === 0;
    const mastered = totalVocabulary - totalDue;
    const roundsLeft = maxRounds ? maxRounds - (deckRounds || 0) : 1;
    const canRepeat = roundsLeft > 0 && wordsReviewed > 0;
    const canForceRepeat = roundsLeft <= 0 && wordsReviewed > 0;

    return (
      <WearableLayout>
        <View style={styles.container}>
          <Ionicons
            name={goalReached ? 'trophy' : allDone ? 'checkmark-done' : 'book'}
            size={IS_WEARABLE ? 40 : 56}
            color={goalReached ? COLORS.warning : allDone ? COLORS.accent : COLORS.info}
            style={styles.completeIcon}
          />
          <Text style={styles.completeTitle}>
            {allDone
              ? '¡Todo dominado!'
              : goalReached
                ? '¡Meta del día completada!'
                : 'Ronda ' + (deckRounds || 1) + ' terminada'}
          </Text>
          <Text style={styles.completeSub}>
            {wordsReviewed > 0
              ? `Repasaste ${wordsReviewed} palabra${wordsReviewed !== 1 ? 's' : ''}`
              : allDone
                ? `Las ${totalVocabulary} palabra${totalVocabulary !== 1 ? 's' : ''} están dominadas.`
                : 'No hay palabras pendientes por repasar.'}
          </Text>
          {wordsReviewed > 0 && (
            <View style={styles.resultRow}>
              <View style={styles.resultItem}>
                <Ionicons name="checkmark-circle" size={IS_WEARABLE ? 16 : 20} color={COLORS.accent} />
                <Text style={styles.resultText}>{correctCount}</Text>
              </View>
              <View style={styles.resultItem}>
                <Ionicons name="close-circle" size={IS_WEARABLE ? 16 : 20} color={COLORS.danger} />
                <Text style={styles.resultText}>{incorrectCount}</Text>
              </View>
              <View style={styles.resultItem}>
                <Ionicons name="speedometer" size={IS_WEARABLE ? 16 : 20} color={COLORS.info} />
                <Text style={styles.resultText}>
                  {wordsReviewed > 0 ? Math.round((correctCount / wordsReviewed) * 100) : 0}%
                </Text>
              </View>
            </View>
          )}
          {allDone && mastered > 0 && (
            <Text style={styles.masteredInfo}>
              {mastered} dominada{mastered !== 1 ? 's' : ''}
            </Text>
          )}
          {deckName && (
            <Text style={styles.deckNameLabel}>
              <Ionicons name="folder" size={IS_WEARABLE ? 12 : 14} color={COLORS.textSecondary} /> {deckName}
            </Text>
          )}
          <View style={styles.completeButtons}>
            {canRepeat && onRetry && (
              <TouchableOpacity style={styles.retryButton} onPress={() => onRetry('due')} activeOpacity={0.7}>
                <Ionicons name="refresh" size={IS_WEARABLE ? 18 : 20} color={COLORS.accentLight} style={styles.btnIcon} />
                <Text style={styles.retryButtonText}>
                  RONDA {Math.min((deckRounds || 0) + 1, maxRounds || 3)}
                </Text>
              </TouchableOpacity>
            )}
            {canForceRepeat && onRetry && (
              <TouchableOpacity style={styles.forceRetryButton} onPress={() => onRetry('due')} activeOpacity={0.7}>
                <Ionicons name="refresh" size={IS_WEARABLE ? 18 : 20} color={COLORS.warning} style={styles.btnIcon} />
                <Text style={styles.forceRetryText}>REPETIR</Text>
              </TouchableOpacity>
            )}
            {!canRepeat && !canForceRepeat && allDone && (
              <TouchableOpacity style={styles.retryButton} onPress={() => onRetry('all')} activeOpacity={0.7}>
                <Ionicons name="refresh" size={IS_WEARABLE ? 18 : 20} color={COLORS.accentLight} style={styles.btnIcon} />
                <Text style={styles.retryButtonText}>REPASAR TODO</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.doneButton} onPress={onGoBack} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={IS_WEARABLE ? 18 : 20} color={COLORS.textPrimary} style={styles.btnIcon} />
              <Text style={styles.doneButtonText}>VOLVER</Text>
            </TouchableOpacity>
          </View>
          <Toast visible={toast.visible} message={toast.message} type={toast.type}
            onHide={() => setToast({ ...toast, visible: false })} />
        </View>
      </WearableLayout>
    );
  }

  if (!currentWord) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <WearableLayout roundSafe={false}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => { stopSpeech(); onGoBack(); }} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={IS_WEARABLE ? 18 : 22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.progressIndicator}>
            {wordsReviewed + 1} / {Math.min(totalDue, DAILY_GOAL)}
          </Text>
          <View style={styles.scoreRow}>
            <Ionicons name="checkmark-circle" size={IS_WEARABLE ? 12 : 14} color={COLORS.accent} />
            <Text style={[styles.scoreText, { color: COLORS.accent }]}>{correctCount}</Text>
            <Ionicons name="close-circle" size={IS_WEARABLE ? 12 : 14} color={COLORS.danger} style={styles.scoreSep} />
            <Text style={[styles.scoreText, { color: COLORS.danger }]}>{incorrectCount}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.cardArea}
          onPress={revealed ? null : handleReveal}
          activeOpacity={revealed ? 1 : 0.85}
        >
          <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.speakerRow}>
              <TouchableOpacity
                style={styles.speakerBtn}
                onPress={() => speaking ? stopSpeech() : speakWord(currentWord.palabra)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <Ionicons
                  name={speaking ? 'volume-high' : 'volume-medium'}
                  size={IS_WEARABLE ? 22 : 28}
                  color={speaking ? COLORS.accent : COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.wordText}>{currentWord.palabra}</Text>
            {revealed && (
              <View style={styles.revealBox}>
                <View style={styles.divider} />
                {currentWord.fonetica ? (
                  <Text style={styles.phoneticText}>{currentWord.fonetica}</Text>
                ) : null}
                <Text style={styles.translationText}>{currentWord.traduccion}</Text>
              </View>
            )}
            {!revealed && (
              <View style={styles.tapHintRow}>
                <Ionicons name="hand-left" size={IS_WEARABLE ? 14 : 16} color={COLORS.textSecondary} />
                <Text style={styles.tapHint}>Toca para ver la respuesta</Text>
              </View>
            )}
          </Animated.View>
        </TouchableOpacity>

        {revealed && (
          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={[styles.answerButton, styles.failButton]}
              onPress={() => animatePress(() => onPressAnswer('falle'))}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={IS_WEARABLE ? 18 : 24} color={COLORS.textPrimary} />
              <Text style={styles.answerButtonText}>FALLÉ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.answerButton, styles.passButton]}
              onPress={() => animatePress(() => onPressAnswer('sabia'))}
              activeOpacity={0.7}
            >
              <Ionicons name="checkmark" size={IS_WEARABLE ? 18 : 24} color={COLORS.textPrimary} />
              <Text style={styles.answerButtonText}>SABÍA</Text>
            </TouchableOpacity>
          </View>
        )}

        {revealed && (
          <Text style={styles.remainingHint}>
            {remainingCount - 1} restante{(remainingCount - 1) !== 1 ? 's' : ''}
          </Text>
        )}

        <Toast visible={toast.visible} message={toast.message} type={toast.type}
          onHide={() => setToast({ ...toast, visible: false })} />
      </View>
    </WearableLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.screenPadding,
  },
  centered: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: IS_WEARABLE ? 8 : 16,
    left: IS_WEARABLE ? 8 : SIZES.screenPadding,
    right: IS_WEARABLE ? 8 : SIZES.screenPadding,
  },
  backBtn: {
    padding: IS_WEARABLE ? 2 : 4,
    marginRight: 4,
  },
  progressIndicator: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    flex: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: FONTS.small,
    fontWeight: '600',
    marginLeft: 2,
  },
  scoreSep: {
    marginLeft: 4,
  },
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    paddingVertical: IS_WEARABLE ? 20 : 32,
    paddingHorizontal: IS_WEARABLE ? 16 : 24,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  speakerRow: {
    alignItems: 'center',
    marginBottom: IS_WEARABLE ? 10 : 16,
  },
  speakerBtn: {
    width: IS_WEARABLE ? 40 : 52,
    height: IS_WEARABLE ? 40 : 52,
    borderRadius: IS_WEARABLE ? 20 : 26,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wordText: {
    color: COLORS.textPrimary,
    fontSize: IS_WEARABLE ? 26 : 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: IS_WEARABLE ? 6 : 10,
  },
  revealBox: {
    alignItems: 'center',
    width: '100%',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: '60%',
    marginBottom: IS_WEARABLE ? 10 : 16,
  },
  phoneticText: {
    color: COLORS.textSecondary,
    fontSize: IS_WEARABLE ? FONTS.body : FONTS.heading,
    marginBottom: 4,
  },
  translationText: {
    color: COLORS.accent,
    fontSize: IS_WEARABLE ? FONTS.heading : FONTS.title,
    fontWeight: '600',
  },
  tapHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: IS_WEARABLE ? 8 : 12,
  },
  tapHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginLeft: 4,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 2,
  },
  answerButton: {
    flex: 1,
    paddingVertical: IS_WEARABLE ? 12 : 18,
    borderRadius: SIZES.buttonRadius,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: IS_WEARABLE ? 3 : 4,
    flexDirection: 'row',
  },
  failButton: {
    backgroundColor: COLORS.danger,
  },
  passButton: {
    backgroundColor: COLORS.accent,
  },
  answerButtonText: {
    color: COLORS.textPrimary,
    fontSize: IS_WEARABLE ? FONTS.caption : FONTS.body,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  remainingHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 4,
    marginBottom: 4,
  },
  completeIcon: {
    marginBottom: IS_WEARABLE ? 10 : 16,
  },
  completeTitle: {
    color: COLORS.textPrimary,
    fontSize: IS_WEARABLE ? 18 : FONTS.title,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: IS_WEARABLE ? 4 : 8,
  },
  completeSub: {
    color: COLORS.textSecondary,
    fontSize: IS_WEARABLE ? FONTS.caption : FONTS.body,
    textAlign: 'center',
    marginBottom: IS_WEARABLE ? 8 : 12,
    paddingHorizontal: IS_WEARABLE ? 8 : 20,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: IS_WEARABLE ? 4 : 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: IS_WEARABLE ? 6 : 10,
  },
  resultText: {
    color: COLORS.textPrimary,
    fontSize: IS_WEARABLE ? FONTS.body : FONTS.heading,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  deckNameLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginBottom: IS_WEARABLE ? 10 : 20,
  },
  masteredInfo: {
    color: COLORS.accent,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginBottom: 8,
  },
  doneButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: IS_WEARABLE ? 10 : 14,
    paddingHorizontal: IS_WEARABLE ? 28 : 48,
    borderRadius: SIZES.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnIcon: {
    marginRight: 6,
  },
  doneButtonText: {
    color: COLORS.textPrimary,
    fontSize: IS_WEARABLE ? FONTS.caption : FONTS.body,
    fontWeight: 'bold',
  },
  completeButtons: {
    flexDirection: 'row',
    gap: IS_WEARABLE ? 6 : 10,
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.surface,
    paddingVertical: IS_WEARABLE ? 10 : 14,
    paddingHorizontal: IS_WEARABLE ? 16 : 24,
    borderRadius: SIZES.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  retryButtonText: {
    color: COLORS.accentLight,
    fontSize: IS_WEARABLE ? FONTS.small : FONTS.body,
    fontWeight: 'bold',
  },
  forceRetryButton: {
    backgroundColor: COLORS.surface,
    paddingVertical: IS_WEARABLE ? 10 : 14,
    paddingHorizontal: IS_WEARABLE ? 16 : 24,
    borderRadius: SIZES.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  forceRetryText: {
    color: COLORS.warning,
    fontSize: IS_WEARABLE ? FONTS.small : FONTS.body,
    fontWeight: 'bold',
  },
});
