import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WearableLayout from '../components/WearableLayout';
import useHistory from '../hooks/useHistory';
import useDecks from '../hooks/useDecks';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, FONTS, SIZES } from '../constants/theme';

function formatDate(isoString) {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hours}:${minutes}`;
}

function formatFullDate(isoString) {
  const date = new Date(isoString);
  const dayNames = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  return `${dayNames[date.getDay()]}, ${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export default function HistoryScreen() {
  const { history, loading } = useHistory();
  const { decks } = useDecks();
  const [filterDeckId, setFilterDeckId] = useState(null);

  const deckList = decks.map((d) => ({ id: d.id, name: d.name }));

  const filtered = filterDeckId
    ? history.filter((s) => s.deckId === filterDeckId)
    : history;

  const sessionsByDay = {};
  filtered.forEach((session) => {
    const dayKey = session.date ? session.date.split('T')[0] : 'unknown';
    if (!sessionsByDay[dayKey]) sessionsByDay[dayKey] = [];
    sessionsByDay[dayKey].push(session);
  });

  const dayKeys = Object.keys(sessionsByDay);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  const renderSession = (session) => {
    const correct = session.correct || 0;
    const incorrect = session.incorrect || 0;
    const total = correct + incorrect;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    if (IS_WEARABLE) {
      return (
        <View key={session.id} style={styles.wSessionCard}>
          <View style={styles.wSessionHeader}>
            <Ionicons
              name={session.goalReached ? 'trophy' : 'book'}
              size={14}
              color={session.goalReached ? COLORS.warning : COLORS.info}
            />
            <Text style={styles.wSessionDeck} numberOfLines={1}>{session.deckName}</Text>
          </View>
          <View style={styles.wSessionStats}>
            <Text style={styles.wStatText}>✓ {correct}</Text>
            <Text style={styles.wStatText}>✗ {incorrect}</Text>
            <Text style={styles.wStatText}>{accuracy}%</Text>
            <Text style={styles.wStatText}>{session.wordsReviewed} pal</Text>
          </View>
        </View>
      );
    }

    return (
      <View key={session.id} style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <Ionicons
            name={session.goalReached ? 'trophy' : 'book'}
            size={18}
            color={session.goalReached ? COLORS.warning : COLORS.info}
          />
          <Text style={styles.sessionDeck}>{session.deckName}</Text>
          <Text style={styles.sessionTime}>{formatDate(session.date)}</Text>
        </View>
        <View style={styles.sessionStats}>
          <View style={styles.stat}>
            <Ionicons name="checkmark-circle" size={14} color={COLORS.accent} />
            <Text style={styles.statText}>{correct}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="close-circle" size={14} color={COLORS.danger} />
            <Text style={styles.statText}>{incorrect}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="speedometer" size={14} color={COLORS.info} />
            <Text style={styles.statText}>{accuracy}%</Text>
          </View>
          <View style={styles.statRight}>
            <Ionicons name="book" size={14} color={COLORS.textSecondary} />
            <Text style={styles.statTextRight}>{session.wordsReviewed}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <WearableLayout>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Ionicons name="time" size={IS_WEARABLE ? 18 : 24} color={COLORS.accent} />
          <Text style={styles.title}>Historial</Text>
          <Text style={styles.count}>{filtered.length} sesiones</Text>
        </View>

        {!IS_WEARABLE && deckList.length > 0 && (
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterChip, filterDeckId === null && styles.filterChipActive]}
              onPress={() => setFilterDeckId(null)}
            >
              <Text style={[styles.filterText, filterDeckId === null && styles.filterTextActive]}>
                Todos
              </Text>
            </TouchableOpacity>
            {deckList.map((deck) => (
              <TouchableOpacity
                key={deck.id}
                style={[styles.filterChip, filterDeckId === deck.id && styles.filterChipActive]}
                onPress={() => setFilterDeckId(deck.id)}
              >
                <Ionicons
                  name="folder"
                  size={12}
                  color={filterDeckId === deck.id ? COLORS.background : COLORS.textSecondary}
                />
                <Text style={[styles.filterText, filterDeckId === deck.id && styles.filterTextActive]}>
                  {deck.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={IS_WEARABLE ? 32 : 48} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>Sin sesiones</Text>
            <Text style={styles.emptySub}>
              {filterDeckId ? 'Este mazo no tiene sesiones aún' : 'Completa tu primera sesión de estudio'}
            </Text>
          </View>
        ) : IS_WEARABLE ? (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => renderSession(item)}
          />
        ) : (
          <FlatList
            data={dayKeys}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item: dayKey }) => {
              const sessions = sessionsByDay[dayKey];
              const dayTotal = sessions.reduce((a, s) => a + s.wordsReviewed, 0);
              return (
                <View style={styles.dayGroup}>
                  <View style={styles.dayHeader}>
                    <Text style={styles.dayTitle}>{formatFullDate(dayKey)}</Text>
                    <Text style={styles.dayTotal}>{dayTotal} palabras</Text>
                  </View>
                  {sessions.map((s) => renderSession(s))}
                </View>
              );
            }}
          />
        )}
      </View>
    </WearableLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    paddingHorizontal: SIZES.screenPadding,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginLeft: 10,
    flex: 1,
  },
  count: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIZES.screenPadding,
    marginBottom: 8,
    gap: 6,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.background,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: SIZES.screenPadding,
    paddingBottom: 20,
  },
  dayGroup: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  dayTotal: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },
  sessionCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionDeck: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  sessionTime: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
  },
  sessionStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
  },
  statText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 4,
  },
  statRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  statTextRight: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginLeft: 4,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.screenPadding,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: IS_WEARABLE ? 10 : 16,
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: IS_WEARABLE ? FONTS.caption : FONTS.body,
    marginTop: IS_WEARABLE ? 4 : 8,
    textAlign: 'center',
  },
  wSessionCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wSessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  wSessionDeck: {
    color: COLORS.textPrimary,
    fontSize: FONTS.caption,
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  wSessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  wStatText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    fontWeight: '500',
  },
});
