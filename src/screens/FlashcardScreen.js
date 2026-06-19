import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import Toast from '../components/Toast';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

export default function FlashcardScreen({ session, onGoBack, deckName }) {
  const {
    currentWord, revealed, isSessionComplete, goalReached,
    remainingCount, wordsReviewed, correctCount, incorrectCount,
    totalDue, handleReveal, handleAnswer,
  } = session;
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [speaking, setSpeaking] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (currentWord && !revealed) {
      speakWord(currentWord.palabra);
    }
  }, [currentWord?.id]);

  const speakWord = async (text) => {
    try {
      setSpeaking(true);
      const voices = await Speech.getAvailableVoicesAsync();
      const enVoice = voices.find((v) => v.language && v.language.startsWith('en'));
      Speech.speak(text, {
        language: 'en-US',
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
    return (
      <View style={styles.container}>
        <Ionicons
          name={goalReached ? 'trophy' : allDone ? 'checkmark-done' : 'book'}
          size={56}
          color={goalReached ? COLORS.warning : allDone ? COLORS.accent : COLORS.info}
          style={styles.completeIcon}
        />
        <Text style={styles.completeTitle}>
          {allDone ? '¡Todo dominado!' : goalReached ? '¡Meta del día completada!' : 'Sesión terminada'}
        </Text>
        <Text style={styles.completeSub}>
          {wordsReviewed > 0
            ? `Repasaste ${wordsReviewed} palabra${wordsReviewed !== 1 ? 's' : ''}`
            : 'No hay palabras pendientes por repasar.'}
        </Text>
        {wordsReviewed > 0 && (
          <View style={styles.resultRow}>
            <View style={styles.resultItem}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.accent} />
              <Text style={styles.resultText}>{correctCount}</Text>
            </View>
            <View style={styles.resultItem}>
              <Ionicons name="close-circle" size={20} color={COLORS.danger} />
              <Text style={styles.resultText}>{incorrectCount}</Text>
            </View>
            <View style={styles.resultItem}>
              <Ionicons name="speedometer" size={20} color={COLORS.info} />
              <Text style={styles.resultText}>
                {wordsReviewed > 0 ? Math.round((correctCount / wordsReviewed) * 100) : 0}%
              </Text>
            </View>
          </View>
        )}
        {deckName && (
          <Text style={styles.deckNameLabel}>
            <Ionicons name="folder" size={14} color={COLORS.textSecondary} /> {deckName}
          </Text>
        )}
        <TouchableOpacity style={styles.doneButton} onPress={onGoBack} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} style={styles.btnIcon} />
          <Text style={styles.doneButtonText}>VOLVER</Text>
        </TouchableOpacity>
        <Toast visible={toast.visible} message={toast.message} type={toast.type}
          onHide={() => setToast({ ...toast, visible: false })} />
      </View>
    );
  }

  if (!currentWord) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => { stopSpeech(); onGoBack(); }} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.progressIndicator}>
          {wordsReviewed + 1} / {Math.min(totalDue, DAILY_GOAL)}
        </Text>
        <View style={styles.scoreRow}>
          <Ionicons name="checkmark-circle" size={14} color={COLORS.accent} />
          <Text style={[styles.scoreText, { color: COLORS.accent }]}>{correctCount}</Text>
          <Ionicons name="close-circle" size={14} color={COLORS.danger} style={styles.scoreSep} />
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
                size={28}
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
              <Ionicons name="hand-left" size={16} color={COLORS.textSecondary} />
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
            <Ionicons name="close" size={24} color={COLORS.textPrimary} />
            <Text style={styles.answerButtonText}>FALLÉ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.answerButton, styles.passButton]}
            onPress={() => animatePress(() => onPressAnswer('sabia'))}
            activeOpacity={0.7}
          >
            <Ionicons name="checkmark" size={24} color={COLORS.textPrimary} />
            <Text style={styles.answerButtonText}>LO SABÍA</Text>
          </TouchableOpacity>
        </View>
      )}

      {revealed && (
        <Text style={styles.remainingHint}>
          {remainingCount - 1} palabra{(remainingCount - 1) !== 1 ? 's' : ''} restante{(remainingCount - 1) !== 1 ? 's' : ''}
        </Text>
      )}

      <Toast visible={toast.visible} message={toast.message} type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })} />
    </View>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: 16,
    left: SIZES.screenPadding,
    right: SIZES.screenPadding,
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  progressIndicator: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    flex: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: FONTS.caption,
    fontWeight: '600',
    marginLeft: 3,
  },
  scoreSep: {
    marginLeft: 8,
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
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  speakerRow: {
    alignItems: 'center',
    marginBottom: 16,
  },
  speakerBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wordText: {
    color: COLORS.textPrimary,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  revealBox: {
    alignItems: 'center',
    width: '100%',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: '60%',
    marginBottom: 16,
  },
  phoneticText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.heading,
    marginBottom: 6,
  },
  translationText: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: '600',
  },
  tapHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  tapHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginLeft: 6,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  answerButton: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: SIZES.buttonRadius,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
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
    fontSize: FONTS.body,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  remainingHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 4,
    marginBottom: 8,
  },
  completeIcon: {
    marginBottom: 16,
  },
  completeTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  completeSub: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  resultText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  deckNameLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginBottom: 20,
  },
  doneButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: SIZES.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnIcon: {
    marginRight: 8,
  },
  doneButtonText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});
