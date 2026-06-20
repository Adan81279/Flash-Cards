import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProgressRing from '../components/ProgressRing';
import Toast from '../components/Toast';
import WearableLayout from '../components/WearableLayout';
import useStreak from '../hooks/useStreak';
import useHistory from '../hooks/useHistory';
import { getDailyProgress } from '../services/storageService';
import { importDeck, exportDeck } from '../services/deckService';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, FONTS, SIZES, DAILY_GOAL } from '../constants/theme';

export default function DashboardScreen({ onStartStudy, onStartCreate, decks, loading: decksLoading, removeDeck, onImportDeck }) {
  const { streak, loading: streakLoading, refreshStreak } = useStreak();
  const [wordsReviewed, setWordsReviewed] = useState(0);
  const [progressLoading, setProgressLoading] = useState(true);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const progress = await getDailyProgress();
        if (mounted) setWordsReviewed(progress.wordsReviewed);
      } catch (_) {
      } finally {
        if (mounted) setProgressLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleImport = useCallback(async () => {
    try {
      setToast({ visible: true, message: 'Importando mazo...', type: 'info' });
      const result = await importDeck();
      if (result) {
        await onImportDeck();
        setToast({ visible: true, message: `"${result.name}" importado`, type: 'success' });
      } else {
        setToast({ visible: false, message: '', type: 'info' });
      }
    } catch (err) {
      setToast({ visible: true, message: err.message || 'Error al importar', type: 'error' });
    }
  }, [onImportDeck]);

  const handleExport = useCallback(async (deck) => {
    try {
      await exportDeck(deck);
      setToast({ visible: true, message: 'Mazo exportado', type: 'success' });
    } catch (err) {
      setToast({ visible: true, message: err.message || 'Error al exportar', type: 'error' });
    }
  }, []);

  const confirmDelete = useCallback((deck) => {
    Alert.alert(
      'Eliminar mazo',
      `¿Eliminar "${deck.name}" y todo su progreso?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await removeDeck(deck.id);
            setToast({ visible: true, message: `"${deck.name}" eliminado`, type: 'info' });
          },
        },
      ],
    );
  }, [removeDeck]);

  const renderDeckItem = ({ item }) => {
    const totalWords = item.words.length;
    const mastered = item.words.filter((w) => w.nivel_conocimiento >= 5).length;
    const progress = totalWords > 0 ? Math.round((mastered / totalWords) * 100) : 0;

    if (IS_WEARABLE) {
      return (
        <TouchableOpacity
          style={styles.deckCard}
          onPress={() => onStartStudy(item.id)}
          activeOpacity={0.8}
        >
          <View style={styles.wDeckInfo}>
            <View style={styles.wDeckHeader}>
              <Ionicons name="folder" size={16} color={COLORS.info} />
              <Text style={styles.wDeckName} numberOfLines={1}>{item.name}</Text>
            </View>
            <Text style={styles.wDeckMeta}>{totalWords} pal · {mastered} dom</Text>
          </View>
          <ProgressRing percentage={progress} size={36} strokeWidth={4} />
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.deckCard}
        onPress={() => onStartStudy(item.id)}
        activeOpacity={0.8}
      >
        <View style={styles.deckInfo}>
          <View style={styles.deckHeader}>
            <Ionicons name="folder" size={22} color={COLORS.info} />
            <Text style={styles.deckName} numberOfLines={1}>{item.name}</Text>
          </View>
          <Text style={styles.deckDesc} numberOfLines={1}>{item.description}</Text>
          <View style={styles.deckMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="book" size={14} color={COLORS.textSecondary} />
              <Text style={styles.metaText}>{totalWords} palabras</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="checkmark-done" size={14} color={COLORS.accent} />
              <Text style={styles.metaText}>{mastered} dominadas</Text>
            </View>
          </View>
        </View>
        <View style={styles.deckActions}>
          <ProgressRing percentage={progress} size={56} strokeWidth={5} />
          <View style={styles.deckActionButtons}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleExport(item)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="share-outline" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => confirmDelete(item)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.dangerLight} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (decksLoading || streakLoading || progressLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <WearableLayout>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.greetingRow}>
            <Ionicons name="language" size={IS_WEARABLE ? 20 : 26} color={COLORS.accent} />
            <View style={styles.greetingText}>
              <Text style={styles.title}>LingoWatch</Text>
              {!IS_WEARABLE && <Text style={styles.subtitle}>Tus mazos de estudio</Text>}
            </View>
          </View>
          {!IS_WEARABLE && (
            <TouchableOpacity style={styles.importBtn} onPress={handleImport}>
              <Ionicons name="download-outline" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          )}
        </View>

        {IS_WEARABLE ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.wStatsRow}
            contentContainerStyle={styles.wStatsContent}
          >
            <View style={styles.wStat}>
              <Ionicons name="flame" size={16} color={COLORS.warning} />
              <Text style={styles.wStatValue}>{streak}</Text>
              <Text style={styles.wStatLabel}>días</Text>
            </View>
            <View style={styles.wStat}>
              <Ionicons name="checkmark-done" size={16} color={COLORS.accent} />
              <Text style={styles.wStatValue}>{wordsReviewed}</Text>
              <Text style={styles.wStatLabel}>hoy</Text>
            </View>
            <View style={styles.wStat}>
              <Ionicons name="layers" size={16} color={COLORS.info} />
              <Text style={styles.wStatValue}>{decks.length}</Text>
              <Text style={styles.wStatLabel}>mazos</Text>
            </View>
            <View style={styles.wStatSeparator} />
            <View style={styles.wStat}>
              <Text style={styles.wStatLabel}>Meta</Text>
              <Text style={styles.wStatValue}>{wordsReviewed}/{DAILY_GOAL}</Text>
            </View>
          </ScrollView>
        ) : (
          <View style={styles.quickStats}>
            <View style={styles.quickStat}>
              <Ionicons name="flame" size={20} color={COLORS.warning} />
              <Text style={styles.qsValue}>{streak}</Text>
              <Text style={styles.qsLabel}>días</Text>
            </View>
            <View style={styles.quickStat}>
              <Ionicons name="checkmark-done" size={20} color={COLORS.accent} />
              <Text style={styles.qsValue}>{wordsReviewed}</Text>
              <Text style={styles.qsLabel}>hoy</Text>
            </View>
            <View style={styles.quickStat}>
              <Ionicons name="layers" size={20} color={COLORS.info} />
              <Text style={styles.qsValue}>{decks.length}</Text>
              <Text style={styles.qsLabel}>mazos</Text>
            </View>
          </View>
        )}

        {decks.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="folder-open-outline" size={IS_WEARABLE ? 36 : 56} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>Sin mazos</Text>
            <Text style={styles.emptySub}>Crea o importa un mazo para empezar</Text>
          </View>
        ) : (
          <FlatList
            data={decks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={renderDeckItem}
            showsVerticalScrollIndicator={false}
          />
        )}

        <TouchableOpacity style={styles.fab} onPress={onStartCreate} activeOpacity={0.8}>
          <Ionicons name="add" size={IS_WEARABLE ? 22 : 28} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Toast
          visible={toast.visible}
          message={toast.message}
          type={toast.type}
          onHide={() => setToast({ ...toast, visible: false })}
        />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.screenPadding,
    paddingTop: 12,
    paddingBottom: 8,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingText: {
    marginLeft: 10,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },
  importBtn: {
    backgroundColor: COLORS.surface,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickStats: {
    flexDirection: 'row',
    marginHorizontal: SIZES.screenPadding,
    marginBottom: 12,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickStat: {
    flex: 1,
    alignItems: 'center',
  },
  qsValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 4,
  },
  qsLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 1,
  },
  list: {
    paddingHorizontal: SIZES.screenPadding,
    paddingBottom: 80,
  },
  deckCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  deckInfo: {
    flex: 1,
    marginRight: 12,
  },
  deckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  deckName: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  deckDesc: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginBottom: 8,
    paddingLeft: 30,
  },
  deckMeta: {
    flexDirection: 'row',
    paddingLeft: 30,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginLeft: 4,
  },
  deckActions: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckActionButtons: {
    flexDirection: 'row',
    marginTop: 4,
  },
  actionBtn: {
    padding: 4,
    marginHorizontal: 4,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    marginTop: 6,
  },
  fab: {
    position: 'absolute',
    bottom: IS_WEARABLE ? 8 : 16,
    right: IS_WEARABLE ? 12 : 20,
    backgroundColor: COLORS.accent,
    width: IS_WEARABLE ? 44 : 56,
    height: IS_WEARABLE ? 44 : 56,
    borderRadius: IS_WEARABLE ? 22 : 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  wStatsRow: {
    marginHorizontal: SIZES.screenPadding,
    marginBottom: 8,
  },
  wStatsContent: {
    paddingRight: SIZES.screenPadding,
  },
  wStat: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 60,
  },
  wStatValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 2,
  },
  wStatLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 1,
  },
  wStatSeparator: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
    alignSelf: 'stretch',
  },
  wDeckInfo: {
    flex: 1,
    marginRight: 8,
  },
  wDeckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  wDeckName: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  wDeckMeta: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    paddingLeft: 22,
  },
});
