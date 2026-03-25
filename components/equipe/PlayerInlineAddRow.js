import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PlayerInlineAddRow({
  visible,
  draftPlayer,
  onChangeNumber,
  onChangeName,
  onPickPost,
  onValidate,
  canValidate,
  postOptions,
}) {
  const postLabel = useMemo(
    () => postOptions.find(o => o.value === draftPlayer.post)?.label,
    [postOptions, draftPlayer.post]
  );

  if (!visible) return null;

  return (
    <View style={styles.addPlayerRow}>
      <TextInput
        value={String(draftPlayer.number)}
        onChangeText={onChangeNumber}
        placeholder="Num"
        keyboardType="number-pad"
        placeholderTextColor="#9ca3af"
        style={[styles.inputInline, styles.inputNum]}
      />
      <TextInput
        value={draftPlayer.player_name}
        onChangeText={onChangeName}
        placeholder="Nom"
        placeholderTextColor="#9ca3af"
        style={[styles.inputInline, styles.inputName]}
      />
      <Pressable style={[styles.selectInline, styles.inputPost]} onPress={onPickPost}>
        <Text style={[styles.selectText, !draftPlayer.post && { color: '#9ca3af' }]}>
          {postLabel || 'Post'}
        </Text>
        <Ionicons name="chevron-down" size={16} color="#6b7280" />
      </Pressable>

      <Pressable
        onPress={onValidate}
        style={[styles.validateButton, !canValidate && { opacity: 0.4 }]}
        disabled={!canValidate}
        hitSlop={6}
      >
        <Ionicons name="checkmark" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  addPlayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  inputInline: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  inputNum: {
    width: 70,
  },
  inputName: {
    flex: 1,
    minWidth: 120,
  },
  inputPost: {
    width: 140,
  },
  selectInline: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  validateButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

