import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TeamListItem({
  team,
  expanded,
  players,
  ageGroupLabel,
  onToggle,
  onEdit,
  onDelete,
}) {
  return (
    <Pressable
      onPress={onToggle}
      style={[styles.teamCard, expanded && styles.teamCardExpanded]}
    >
      <View style={styles.teamCardTopRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.teamName}>{team.team_name}</Text>
          <Text style={styles.teamMeta}>
            {team.category || '—'} • {ageGroupLabel(team.age_group)}
          </Text>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color="#6b7280" />
      </View>

      {expanded && (
        <View style={styles.teamExpanded}>
          <Text style={styles.playersTitle}>Joueurs</Text>
          {players.length === 0 ? (
            <Text style={styles.emptyPlayers}>Aucun joueur trouvé.</Text>
          ) : (
            players.map(p => (
              <View key={String(p.player_id)} style={styles.playerLine}>
                <Text style={styles.playerLineText}>
                  #{p.number} {p.player_name}
                </Text>
                <Text style={styles.playerLineBadge}>{p.post}</Text>
              </View>
            ))
          )}

          <View style={styles.actionsRow}>
            <Pressable onPress={onEdit} style={[styles.actionButton, styles.actionButtonEdit]}>
              <Ionicons name="create-outline" size={16} color="#111827" />
              <Text style={styles.actionText}>Modifier</Text>
            </Pressable>
            <Pressable onPress={onDelete} style={[styles.actionButton, styles.actionButtonDelete]}>
              <Ionicons name="trash-outline" size={16} color="#991b1b" />
              <Text style={[styles.actionText, { color: '#991b1b' }]}>Supprimer</Text>
            </Pressable>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  teamCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  teamCardExpanded: {
    borderColor: '#d1d5db',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  teamCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  teamMeta: {
    marginTop: 2,
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  teamExpanded: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  playersTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#374151',
    marginBottom: 8,
  },
  emptyPlayers: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
    marginBottom: 10,
  },
  playerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  playerLineText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '700',
  },
  playerLineBadge: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonEdit: {
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  actionButtonDelete: {
    borderColor: '#fecaca',
    backgroundColor: '#fff5f5',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111827',
  },
});

