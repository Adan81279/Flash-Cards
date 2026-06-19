import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

function WordRow({ index, word, onUpdate, onRemove }) {
  return (
    <View style={styles.wordRow}>
      <Text style={styles.wordIndex}>{index + 1}</Text>
      <View style={styles.wordInputs}>
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Palabra (inglés)"
          placeholderTextColor={COLORS.textSecondary}
          value={word.palabra}
          onChangeText={(t) => onUpdate(index, 'palabra', t)}
        />
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Traducción o frase"
          placeholderTextColor={COLORS.textSecondary}
          value={word.traduccion}
          onChangeText={(t) => onUpdate(index, 'traduccion', t)}
        />
      </View>
      <TouchableOpacity onPress={() => onRemove(index)} style={styles.removeBtn}>
        <Ionicons name="close-circle" size={20} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  );
}

export default function CreateDeckScreen({ onGoBack, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [words, setWords] = useState([
    { palabra: '', fonetica: '', traduccion: '' },
    { palabra: '', fonetica: '', traduccion: '' },
  ]);

  const updateWord = (index, field, value) => {
    const updated = [...words];
    updated[index] = { ...updated[index], [field]: value };
    setWords(updated);
  };

  const removeWord = (index) => {
    if (words.length <= 1) return;
    setWords(words.filter((_, i) => i !== index));
  };

  const addWord = () => {
    setWords([...words, { palabra: '', fonetica: '', traduccion: '' }]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Nombre requerido', 'Escribe un nombre para el mazo.');
      return;
    }
    const validWords = words.filter((w) => w.palabra.trim() && w.traduccion.trim());
    if (validWords.length === 0) {
      Alert.alert('Sin palabras', 'Agrega al menos una palabra con traducción.');
      return;
    }
    await onSave(name.trim(), description.trim(), validWords);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.titleRow}>
        <Ionicons name="add-circle" size={22} color={COLORS.accent} />
        <Text style={styles.title}>Nuevo Mazo</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Información del mazo</Text>
        <TextInput
          style={styles.input}
          placeholder="Nombre del mazo"
          placeholderTextColor={COLORS.textSecondary}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Descripción (opcional)"
          placeholderTextColor={COLORS.textSecondary}
          value={description}
          onChangeText={setDescription}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Palabras</Text>
          <TouchableOpacity style={styles.addWordBtn} onPress={addWord}>
            <Ionicons name="add-circle" size={18} color={COLORS.accent} />
            <Text style={styles.addWordText}>Agregar</Text>
          </TouchableOpacity>
        </View>

        {words.map((word, i) => (
          <WordRow
            key={i}
            index={i}
            word={word}
            onUpdate={updateWord}
            onRemove={removeWord}
          />
        ))}
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onGoBack} activeOpacity={0.7}>
          <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.7}>
          <Ionicons name="checkmark" size={20} color={COLORS.textPrimary} />
          <Text style={styles.saveText}>Crear Mazo</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.screenPadding,
    paddingTop: 8,
    paddingBottom: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  content: {
    paddingHorizontal: SIZES.screenPadding,
    paddingBottom: 16,
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: SIZES.inputRadius,
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  wordIndex: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    fontWeight: '600',
    width: 24,
  },
  wordInputs: {
    flex: 1,
    flexDirection: 'row',
  },
  halfInput: {
    flex: 1,
    marginBottom: 0,
    marginRight: 6,
    paddingVertical: 10,
  },
  removeBtn: {
    padding: 6,
  },
  addWordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addWordText: {
    color: COLORS.accent,
    fontSize: FONTS.caption,
    fontWeight: '600',
    marginLeft: 4,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.screenPadding,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: SIZES.buttonRadius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginLeft: 6,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: SIZES.buttonRadius,
  },
  saveText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: 'bold',
    marginLeft: 6,
  },
});
