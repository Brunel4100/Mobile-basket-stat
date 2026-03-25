import React, { useState, useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PlayerSelectStep({ title, players, onConfirm }) {
  const [selectedIds, setSelectedIds] = useState(new Set());

  useEffect(() => {
    setSelectedIds(new Set(players.map(p => p.player_id)));
  }, [players]);

  const togglePlayer = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleConfirm = () => {
    if (selectedIds.size < 5) return;
    const selectedPlayers = players.filter(p => selectedIds.has(p.player_id));
    onConfirm(selectedPlayers);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{selectedIds.size} joueur(s) sélectionné(s) (Min. 5)</Text>

      <FlatList
        data={players}
        keyExtractor={item => String(item.player_id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isSelected = selectedIds.has(item.player_id);
          return (
            <Pressable style={[styles.playerRow, isSelected && styles.playerRowSelected]} onPress={() => togglePlayer(item.player_id)}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerNum}>#{item.number}</Text>
                <Text style={styles.playerName}>{item.player_name}</Text>
                <Text style={styles.playerBadge}>{item.post}</Text>
              </View>
              <Ionicons name={isSelected ? "checkmark-circle" : "ellipse-outline"} size={24} color={isSelected ? "#10b981" : "#9ca3af"} />
            </Pressable>
          );
        }}
      />

      <View style={styles.footer}>
        {selectedIds.size < 5 && <Text style={styles.errorText}>Sélectionnez au moins 5 joueurs.</Text>}
        <Pressable
          style={[styles.btn, selectedIds.size < 5 && styles.btnDisabled]}
          disabled={selectedIds.size < 5}
          onPress={handleConfirm}
        >
          <Text style={styles.btnText}>Valider la composition</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginBottom: 16 },
  list: { paddingBottom: 20 },
  playerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, backgroundColor: '#f9fafb', borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  playerRowSelected: { borderColor: '#10b981', backgroundColor: '#ecfdf5' },
  playerInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  playerNum: { fontWeight: '700', color: '#111827', width: 30 },
  playerName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  playerBadge: { fontSize: 11, fontWeight: '700', paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#e5e7eb', borderRadius: 8, overflow: 'hidden' },
  footer: { marginTop: 'auto', paddingTop: 16 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center', marginBottom: 8, fontWeight: '600' },
  btn: { backgroundColor: '#111827', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' }
});
