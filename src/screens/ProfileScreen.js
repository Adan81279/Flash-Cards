import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WearableLayout from '../components/WearableLayout';
import useHistory from '../hooks/useHistory';
import useDecks from '../hooks/useDecks';
import useStreak from '../hooks/useStreak';
import { getProfile, saveProfile, getDailyProgress } from '../services/storageService';
import { IS_WEARABLE } from '../utils/screen';
import { COLORS, FONTS, SIZES } from '../constants/theme';

export default function ProfileScreen() {
  const { totalWordsLearned, totalCorrect, totalIncorrect, sessionsCompleted } = useHistory();
  const { decks, totalWords } = useDecks();
  const { streak } = useStreak();
  const [profile, setProfile] = useState({ name: 'Estudiante', createdAt: new Date().toISOString() });
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [todayWords, setTodayWords] = useState(0);

  useEffect(() => {
    (async () => {
      const p = await getProfile();
      setProfile(p);
      setNameInput(p.name);
      const progress = await getDailyProgress();
      setTodayWords(progress.wordsReviewed);
    })();
  }, []);

  const handleSaveName = async () => {
    if (!nameInput.trim()) {
      Alert.alert('Nombre inválido', 'Escribe un nombre válido.');
      return;
    }
    const updated = { ...profile, name: nameInput.trim() };
    await saveProfile(updated);
    setProfile(updated);
    setEditing(false);
  };

  const totalAttempts = totalCorrect + totalIncorrect;
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const daysSinceStart = Math.floor(
    (new Date() - new Date(profile.createdAt)) / (1000 * 60 * 60 * 24)
  );
  const allMastered = decks.reduce((acc, d) => acc + d.words.filter((w) => w.nivel_conocimiento >= 5).length, 0);

  const milestones = [
    { icon: 'flame', color: COLORS.warning, value: streak, label: 'Racha actual', suffix: 'días' },
    { icon: 'calendar', color: COLORS.info, value: daysSinceStart, label: 'Desde que empezaste', suffix: 'días' },
    { icon: 'checkmark-done', color: COLORS.accent, value: totalWordsLearned, label: 'Palabras repasadas', suffix: '' },
    { icon: 'library', color: COLORS.purple, value: allMastered, label: 'Palabras dominadas', suffix: '' },
    { icon: 'speedometer', color: COLORS.teal, value: accuracy + '%', label: 'Precisión global', suffix: '' },
    { icon: 'timer', color: COLORS.orange, value: sessionsCompleted, label: 'Sesiones completadas', suffix: '' },
  ];

  if (IS_WEARABLE) {
    return (
      <WearableLayout>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <Ionicons name="person" size={18} color={COLORS.accent} />
            <Text style={styles.title}>Perfil</Text>
          </View>

          <View style={styles.wProfileCard}>
            <Ionicons name="person-circle" size={48} color={COLORS.accent} />
            <Text style={styles.wName}>{profile.name}</Text>
            <Text style={styles.wDate}>
              <Ionicons name="calendar" size={10} color={COLORS.textSecondary} />{' '}
              {new Date(profile.createdAt).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.wGrid}>
            <View style={styles.wItem}>
              <Ionicons name="flame" size={16} color={COLORS.warning} />
              <Text style={styles.wVal}>{streak}d</Text>
              <Text style={styles.wLbl}>racha</Text>
            </View>
            <View style={styles.wItem}>
              <Ionicons name="checkmark-done" size={16} color={COLORS.accent} />
              <Text style={styles.wVal}>{totalWordsLearned}</Text>
              <Text style={styles.wLbl}>repasos</Text>
            </View>
            <View style={styles.wItem}>
              <Ionicons name="speedometer" size={16} color={COLORS.purple} />
              <Text style={styles.wVal}>{accuracy}%</Text>
              <Text style={styles.wLbl}>precisión</Text>
            </View>
            <View style={styles.wItem}>
              <Ionicons name="timer" size={16} color={COLORS.orange} />
              <Text style={styles.wVal}>{sessionsCompleted}</Text>
              <Text style={styles.wLbl}>sesiones</Text>
            </View>
          </View>

          <View style={styles.wInfoCard}>
            <View style={styles.wInfoRow}>
              <Text style={styles.wInfoLbl}>Mazos</Text>
              <Text style={styles.wInfoVal}>{decks.length}</Text>
            </View>
            <View style={styles.wInfoRow}>
              <Text style={styles.wInfoLbl}>Palabras</Text>
              <Text style={styles.wInfoVal}>{totalWords}</Text>
            </View>
            <View style={styles.wInfoRow}>
              <Text style={styles.wInfoLbl}>Meta diaria</Text>
              <Text style={styles.wInfoVal}>10</Text>
            </View>
          </View>
        </ScrollView>
      </WearableLayout>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Ionicons name="person" size={24} color={COLORS.accent} />
        <Text style={styles.title}>Perfil</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person-circle" size={72} color={COLORS.accent} />
        </View>
        {editing ? (
          <View style={styles.editRow}>
            <TextInput
              style={styles.nameInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Tu nombre"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
            />
            <TouchableOpacity onPress={handleSaveName} style={styles.saveNameBtn}>
              <Ionicons name="checkmark-circle" size={28} color={COLORS.accent} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setEditing(false); setNameInput(profile.name); }} style={styles.cancelNameBtn}>
              <Ionicons name="close-circle" size={28} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} style={styles.nameRow}>
            <Text style={styles.profileName}>{profile.name}</Text>
            <Ionicons name="pencil" size={16} color={COLORS.textSecondary} style={styles.editIcon} />
          </TouchableOpacity>
        )}
        <Text style={styles.memberSince}>
          <Ionicons name="calendar" size={12} color={COLORS.textSecondary} /> Estudiando desde{' '}
          {new Date(profile.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statsHeader}>
          <Ionicons name="trophy" size={20} color={COLORS.warning} />
          <Text style={styles.statsTitle}>Tus logros</Text>
        </View>
        <View style={styles.milestonesGrid}>
          {milestones.map((m, i) => (
            <View key={i} style={styles.milestone}>
              <Ionicons name={m.icon} size={22} color={m.color} />
              <Text style={styles.milestoneValue}>{m.value}{m.suffix ? ' ' + m.suffix : ''}</Text>
              <Text style={styles.milestoneLabel}>{m.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.statsHeader}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <Text style={styles.statsTitle}>Información de la app</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>App</Text>
          <Text style={styles.infoValue}>LingoWatch v2.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Mazos</Text>
          <Text style={styles.infoValue}>{decks.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Palabras totales</Text>
          <Text style={styles.infoValue}>{totalWords}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Meta diaria</Text>
          <Text style={styles.infoValue}>10 palabras</Text>
        </View>
      </View>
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
  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileName: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  editIcon: {
    marginLeft: 8,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameInput: {
    backgroundColor: COLORS.inputBg,
    borderRadius: SIZES.inputRadius,
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.accent,
    minWidth: 180,
    textAlign: 'center',
  },
  saveNameBtn: {
    marginLeft: 8,
  },
  cancelNameBtn: {
    marginLeft: 4,
  },
  memberSince: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statsTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 8,
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  milestone: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  milestoneValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 6,
    textAlign: 'center',
  },
  milestoneLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 2,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
  },
  infoValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: '500',
  },
  wProfileCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wName: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 6,
  },
  wDate: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 4,
  },
  wGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  wItem: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 10,
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wVal: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginTop: 4,
  },
  wLbl: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 1,
  },
  wInfoCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.cardRadius,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  wInfoLbl: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },
  wInfoVal: {
    color: COLORS.textPrimary,
    fontSize: FONTS.caption,
    fontWeight: '500',
  },
});
