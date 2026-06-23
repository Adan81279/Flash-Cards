import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProgressRing from '../components/ProgressRing';
import BarChart from '../components/BarChart';
import WearableLayout from '../components/WearableLayout';
import useDecks from '../hooks/useDecks';
import useHistory from '../hooks/useHistory';
import useStreak from '../hooks/useStreak';
import { getDailyProgress } from '../services/storageService';
import { predictDueByDay } from '../services/ankiService';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

function getLast7Days() {
  const days = [];
  const today = new Date();
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push({
      label: i === 0 ? 'Hoy' : dayNames[d.getDay()],
      dateStr: d.toISOString().split('T')[0],
    });
  }
  return days;
}

function getWordsPerDayFromHistory(history) {
  const last7 = getLast7Days();
  return last7.map((day) => {
    const sessions = history.filter((s) => s.date && s.date.startsWith(day.dateStr));
    const total = sessions.reduce((acc, s) => acc + (s.wordsReviewed || 0), 0);
    return { label: day.label, value: total };
  });
}

function getDeckBreakdown(decks, history) {
  return decks.map((deck) => {
    const deckSessions = history.filter((s) => s.deckId === deck.id);
    const reviewed = deckSessions.reduce((acc, s) => acc + (s.wordsReviewed || 0), 0);
    const mastered = deck.words.filter((w) => w.nivel_conocimiento >= 5).length;
    const total = deck.words.length;
    return { ...deck, reviewed, mastered, total };
  });
}

function getCardsPerDeckData(decks) {
  return decks.map((deck) => ({
    label: deck.name.length > 10 ? deck.name.substring(0, 10) + '...' : deck.name,
    value: deck.words.length,
    fullName: deck.name,
  }));
}

function getStudyDaysFromHistory(history) {
  const days = {};
  history.forEach((s) => {
    if (s.date) {
      const dayKey = s.date.split('T')[0];
      days[dayKey] = (days[dayKey] || 0) + (s.wordsReviewed || 0);
    }
  });
  return days;
}

function getLast28Days(studyDays) {
  const result = [];
  const today = new Date();
  const dayNames = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const count = studyDays[dateStr] || 0;
    result.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      count,
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }
  return result;
}

function CalendarHeatmap({ data }) {
  const weeks = [];
  for (let w = 0; w < 4; w++) {
    weeks.push(data.slice(w * 7, w * 7 + 7));
  }

  const getColor = (count, isToday) => {
    if (isToday && count === 0) return COLORS.surfaceLight;
    if (count === 0) return COLORS.surface;
    if (count <= 3) return COLORS.info + '60';
    if (count <= 10) return COLORS.info + 'AA';
    return COLORS.info;
  };

  return (
    <View>
      <View style={styles.calendarHeader}>
        {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, i) => (
          <Text key={i} style={styles.calDayLabel}>{d}</Text>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.calWeek}>
          {week.map((day, di) => (
            <View
              key={di}
              style={[
                styles.calDay,
                { backgroundColor: getColor(day.count, day.isToday) },
                day.isToday && styles.calDayToday,
              ]}
            >
              <Text style={[styles.calDayNum, day.isToday && styles.calDayNumToday]}>
                {day.dayNum}
              </Text>
            </View>
          ))}
        </View>
      ))}
      <View style={styles.calLegend}>
        <Text style={styles.calLegendText}>Menos</Text>
        <View style={[styles.calLegendBox, { backgroundColor: COLORS.surface }]} />
        <View style={[styles.calLegendBox, { backgroundColor: COLORS.info + '60' }]} />
        <View style={[styles.calLegendBox, { backgroundColor: COLORS.info + 'AA' }]} />
        <View style={[styles.calLegendBox, { backgroundColor: COLORS.info }]} />
        <Text style={styles.calLegendText}>Más</Text>
      </View>
    </View>
  );
}

export default function StatisticsScreen() {
  const { decks, loading: decksLoading } = useDecks();
  const {
    history, totalWordsLearned, totalCorrect, totalIncorrect,
    sessionsCompleted, loading: historyLoading,
  } = useHistory();
  const { streak, loading: streakLoading } = useStreak();
  const [dailyProgress, setDailyProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedDeckId, setSelectedDeckId] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const progress = await getDailyProgress();
        if (mounted) setDailyProgress(progress.wordsReviewed);
      } catch (_) {
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (loading || decksLoading || streakLoading || historyLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  const totalAttempts = totalCorrect + totalIncorrect;
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const percentage = Math.min((dailyProgress / DAILY_GOAL) * 100, 100);

  const allWords = decks.flatMap((d) => d.words);
  const allMastered = allWords.filter((w) => w.nivel_conocimiento >= 5).length;
  const allTotal = allWords.length;
  const masteryProgress = allTotal > 0 ? Math.round((allMastered / allTotal) * 100) : 0;

  if (IS_WEARABLE) {
    return (
      <WearableLayout>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <Ionicons name="stats-chart" size={20} color={COLORS.accent} />
            <Text style={styles.title}>Estadísticas</Text>
          </View>

          <ProgressRing percentage={percentage} size={80} strokeWidth={6} />
          <Text style={styles.wRingLabel}>{dailyProgress}/{DAILY_GOAL} hoy</Text>

          <View style={styles.wGrid}>
            <View style={styles.wCard}>
              <Ionicons name="flame" size={18} color={COLORS.warning} />
              <Text style={styles.wCardValue}>{streak}</Text>
              <Text style={styles.wCardLabel}>racha</Text>
            </View>
            <View style={styles.wCard}>
              <Ionicons name="checkmark-done" size={18} color={COLORS.accent} />
              <Text style={styles.wCardValue}>{totalWordsLearned}</Text>
              <Text style={styles.wCardLabel}>repasos</Text>
            </View>
            <View style={styles.wCard}>
              <Ionicons name="speedometer" size={18} color={COLORS.purple} />
              <Text style={styles.wCardValue}>{accuracy}%</Text>
              <Text style={styles.wCardLabel}>precisión</Text>
            </View>
            <View style={styles.wCard}>
              <Ionicons name="layers" size={18} color={COLORS.info} />
              <Text style={styles.wCardValue}>{decks.length}</Text>
              <Text style={styles.wCardLabel}>mazos</Text>
            </View>
          </View>

          <View style={styles.wChartBlock}>
            <ProgressRing percentage={masteryProgress} size={60} strokeWidth={5} />
            <View style={styles.wMasteryInfo}>
              <Text style={styles.wMasteryValue}>{allMastered}/{allTotal}</Text>
              <Text style={styles.wMasteryLabel}>dominadas</Text>
            </View>
          </View>
        </ScrollView>
      </WearableLayout>
    );
  }

  const wordsPerDayData = getWordsPerDayFromHistory(history);
  const srPredictions = predictDueByDay(allWords, 7);
  const deckBreakdown = getDeckBreakdown(decks, history);
  const cardsPerDeckData = getCardsPerDeckData(decks);
  const studyDays = getStudyDaysFromHistory(history);
  const last28Days = getLast28Days(studyDays);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Ionicons name="stats-chart" size={24} color={COLORS.accent} />
        <Text style={styles.title}>Estadísticas</Text>
      </View>

      <ProgressRing percentage={percentage} size={120} strokeWidth={8} />
      <Text style={styles.ringLabel}>
        {dailyProgress} / {DAILY_GOAL} palabras hoy
      </Text>

      <View style={styles.cardsGrid}>
        <View style={styles.card}>
          <Ionicons name="flame" size={24} color={COLORS.warning} />
          <Text style={styles.cardValue}>{streak}</Text>
          <Text style={styles.cardLabel}>días seguidos</Text>
        </View>
        <View style={styles.card}>
          <Ionicons name="checkmark-done" size={24} color={COLORS.accent} />
          <Text style={styles.cardValue}>{totalWordsLearned}</Text>
          <Text style={styles.cardLabel}>total palabras</Text>
        </View>
        <View style={styles.card}>
          <Ionicons name="layers" size={24} color={COLORS.info} />
          <Text style={styles.cardValue}>{decks.length}</Text>
          <Text style={styles.cardLabel}>mazos</Text>
        </View>
        <View style={styles.card}>
          <Ionicons name="timer" size={24} color={COLORS.purple} />
          <Text style={styles.cardValue}>{sessionsCompleted}</Text>
          <Text style={styles.cardLabel}>sesiones</Text>
        </View>
      </View>

      <View style={styles.chartBlock}>
        <View style={styles.chartHeader}>
          <Ionicons name="bar-chart" size={20} color={COLORS.textSecondary} />
          <Text style={styles.chartTitle}>Palabras repasadas por día</Text>
        </View>
        <BarChart data={wordsPerDayData} color={COLORS.accent} />
      </View>

      <View style={styles.chartBlock}>
        <View style={styles.chartHeader}>
          <Ionicons name="trending-up" size={20} color={COLORS.warning} />
          <Text style={styles.chartTitle}>Repetición espaciada - Próximos 7 días</Text>
        </View>
        <Text style={styles.chartSub}>
          Palabras que vencerán según tu algoritmo Anki
        </Text>
        <BarChart data={srPredictions} color={COLORS.warning} />
      </View>

      <View style={styles.chartBlock}>
        <View style={styles.chartHeader}>
          <Ionicons name="speedometer" size={20} color={COLORS.purple} />
          <Text style={styles.chartTitle}>Maestría general</Text>
        </View>
        <View style={styles.masteryRow}>
          <ProgressRing percentage={masteryProgress} size={80} strokeWidth={6} />
          <View style={styles.masteryInfo}>
            <Text style={styles.masteryValue}>{allMastered} / {allTotal}</Text>
            <Text style={styles.masteryLabel}>palabras dominadas</Text>
            <Text style={styles.masteryAccur}>
              Precisión: {accuracy}% ({totalCorrect} aciertos / {totalIncorrect} fallos)
            </Text>
          </View>
        </View>
      </View>

      {cardsPerDeckData.length > 0 && (
        <View style={styles.chartBlock}>
          <View style={styles.chartHeader}>
            <Ionicons name="layers" size={20} color={COLORS.teal} />
            <Text style={styles.chartTitle}>Tarjetas por mazo</Text>
          </View>
          <BarChart data={cardsPerDeckData} color={COLORS.teal} height={120} barWidth={20} />
        </View>
      )}

      <View style={styles.chartBlock}>
        <View style={styles.chartHeader}>
          <Ionicons name="calendar" size={20} color={COLORS.info} />
          <Text style={styles.chartTitle}>Calendario de estudio (28 días)</Text>
        </View>
        <CalendarHeatmap data={last28Days} />
      </View>

      {deckBreakdown.length > 0 && (
        <View style={styles.chartBlock}>
          <View style={styles.chartHeader}>
            <Ionicons name="folder" size={20} color={COLORS.info} />
            <Text style={styles.chartTitle}>Progreso por mazo</Text>
          </View>
          {deckBreakdown.map((deck) => (
            <View key={deck.id} style={styles.deckRow}>
              <View style={styles.deckRowInfo}>
                <Text style={styles.deckRowName}>{deck.name}</Text>
                <Text style={styles.deckRowMeta}>
                  {deck.mastered}/{deck.total} dominadas · {deck.reviewed} repasos
                </Text>
              </View>
              <ProgressRing
                percentage={deck.total > 0 ? Math.round((deck.mastered / deck.total) * 100) : 0}
                size={44}
                strokeWidth={4}
              />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SIZES.screenPadding,
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  ringLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginBottom: 20,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 14,
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 8,
  },
  cardLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 2,
    textAlign: 'center',
  },
  chartBlock: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  chartSub: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginBottom: 12,
    marginLeft: 28,
  },
  masteryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  masteryInfo: {
    marginLeft: 16,
    flex: 1,
  },
  masteryValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
  },
  masteryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 2,
  },
  masteryAccur: {
    color: COLORS.info,
    fontSize: FONTS.small,
    marginTop: 4,
  },
  deckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  deckRowInfo: {
    flex: 1,
    marginRight: 12,
  },
  deckRowName: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '500',
  },
  deckRowMeta: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 2,
  },
  wRingLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    textAlign: 'center',
    marginBottom: 12,
  },
  wGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  wCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 10,
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wCardValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 4,
  },
  wCardLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 1,
  },
  wChartBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wMasteryInfo: {
    marginLeft: 14,
  },
  wMasteryValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
  },
  wMasteryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 2,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6,
  },
  calDayLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    fontWeight: '600',
    width: 30,
    textAlign: 'center',
  },
  calWeek: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 4,
  },
  calDay: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayToday: {
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  calDayNum: {
    color: COLORS.textPrimary,
    fontSize: FONTS.small,
    fontWeight: '500',
  },
  calDayNumToday: {
    color: COLORS.accent,
    fontWeight: 'bold',
  },
  calLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 4,
  },
  calLegendText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
  },
  calLegendBox: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
});
