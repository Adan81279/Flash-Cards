/**
 * FlashcardScreen.js — Pantalla de práctica con flashcards
 *
 * Propósito:
 *   Mostrar una palabra en inglés que el usuario debe evaluar.
 *   Al tocar la pantalla se revela la fonética y traducción.
 *   Luego el usuario elige "LO SABÍA" o "FALLÉ" para registrar su resultado.
 *
 * Flujo:
 *   1. Se muestra la palabra en inglés (texto grande y centrado).
 *   2. El usuario toca la pantalla → se revela fonética + traducción.
 *   3. Aparecen dos botones grandes de respuesta.
 *   4. Al presionar uno, se guarda el resultado y se pasa a la siguiente palabra.
 *   5. Al terminar la sesión, se muestra un resumen y un botón para volver.
 *
 * Props:
 *   - session: Objeto retornado por useStudySession
 *   - onGoBack: Función para regresar al Dashboard
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Toast from '../components/Toast';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

export default function FlashcardScreen({ session, onGoBack }) {
  const { currentWord, revealed, isSessionComplete, goalReached, remainingCount, wordsReviewed, totalDue, handleReveal, handleAnswer } = session;
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const onPressAnswer = async (result) => {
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
        <Text style={styles.completeIcon}>{goalReached ? '🎉' : allDone ? '✅' : '📚'}</Text>
        <Text style={styles.completeTitle}>
          {allDone
            ? '¡Todo dominado!'
            : goalReached
              ? '¡Meta del día completada!'
              : 'Sesión terminada'}
        </Text>
        <Text style={styles.completeSub}>
          {wordsReviewed > 0
            ? `Repasaste ${wordsReviewed} palabra${wordsReviewed !== 1 ? 's' : ''} hoy.`
            : 'No hay palabras pendientes por repasar.'}
        </Text>
        <TouchableOpacity style={styles.doneButton} onPress={onGoBack} activeOpacity={0.7}>
          <Text style={styles.doneButtonText}>VOLVER</Text>
        </TouchableOpacity>
        <Toast
          visible={toast.visible}
          message={toast.message}
          type={toast.type}
          onHide={() => setToast({ ...toast, visible: false })}
        />
      </View>
    );
  }

  if (!currentWord) {
    return (
      <View style={styles.container}>
        <Text style={styles.waitingText}>Cargando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.progressIndicator}>
        {wordsReviewed + 1} / {Math.min(totalDue, DAILY_GOAL)}
      </Text>

      <TouchableOpacity style={styles.cardArea} onPress={handleReveal} activeOpacity={revealed ? 1 : 0.8}>
        <Text style={styles.wordText}>{currentWord.palabra}</Text>
        {revealed && (
          <View style={styles.revealBox}>
            <Text style={styles.phoneticText}>{currentWord.fonetica}</Text>
            <Text style={styles.translationText}>{currentWord.traduccion}</Text>
          </View>
        )}
        {!revealed && (
          <Text style={styles.tapHint}>Toca para ver la respuesta</Text>
        )}
      </TouchableOpacity>

      {revealed && (
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.answerButton, styles.failButton]}
            onPress={() => onPressAnswer('falle')}
            activeOpacity={0.7}
          >
            <Text style={styles.answerButtonText}>FALLÉ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.answerButton, styles.passButton]}
            onPress={() => onPressAnswer('sabia')}
            activeOpacity={0.7}
          >
            <Text style={styles.answerButtonText}>LO SABÍA</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.remainingHint}>
        {remainingCount - 1} palabra{(remainingCount - 1) !== 1 ? 's' : ''} restante{(remainingCount - 1) !== 1 ? 's' : ''}
      </Text>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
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
  progressIndicator: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    position: 'absolute',
    top: 16,
    right: 16,
  },
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  wordText: {
    color: COLORS.textPrimary,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  revealBox: {
    alignItems: 'center',
  },
  phoneticText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.heading,
    marginBottom: 8,
  },
  translationText: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: '600',
  },
  tapHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 12,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
  },
  answerButton: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: SIZES.buttonRadius,
    alignItems: 'center',
    marginHorizontal: 4,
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
  },
  remainingHint: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 4,
  },
  completeIcon: {
    fontSize: 48,
    marginBottom: 12,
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
    marginBottom: 32,
  },
  doneButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: SIZES.buttonRadius,
  },
  doneButtonText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  waitingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
  },
});
