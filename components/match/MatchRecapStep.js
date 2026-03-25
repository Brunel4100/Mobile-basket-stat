import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function MatchRecapStep({ teamA, playersA, teamB, playersB, onSave, onStartMatch }) {
  const teamAColor = '#3b82f6'; // Default Blue
  const teamBColor = '#ef4444'; // Default Red

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Récapitulatif du Match</Text>

      <View style={styles.card}>
        <View style={styles.teamCol}>
          <View style={[styles.teamCircleA, { backgroundColor: teamAColor }]}>
            <Text style={styles.teamInitial}>{teamA.team_name.charAt(0)}</Text>
          </View>
          <Text style={styles.teamName} numberOfLines={2}>{teamA.team_name}</Text>
          <Text style={styles.playerCount}>{playersA.length} joueurs</Text>
        </View>
        <View style={styles.vsCol}><Text style={styles.vsText}>VS</Text></View>
        <View style={styles.teamCol}>
          <View style={[styles.teamCircleB, { backgroundColor: teamBColor }]}>
            <Text style={styles.teamInitial}>{teamB.team_name.charAt(0)}</Text>
          </View>
          <Text style={styles.teamName} numberOfLines={2}>{teamB.team_name}</Text>
          <Text style={styles.playerCount}>{playersB.length} joueurs</Text>
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.detailText}>Catégorie : {teamA.category}</Text>
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.btnSecondary} onPress={() => onSave(teamAColor, teamBColor)}>
          <Text style={styles.btnSecondaryText}>Enregistrer le match</Text>
        </Pressable>
        <Pressable style={styles.btnPrimary} onPress={() => onStartMatch(teamAColor, teamBColor)}>
          <Text style={styles.btnPrimaryText}>Coup d'envoi 🏀</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 24, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', backgroundColor: '#f9fafb', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  teamCol: { flex: 1, alignItems: 'center' },
  teamCircleA: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#3b82f6', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  teamCircleB: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  teamInitial: { fontSize: 28, fontWeight: '900', color: '#fff' },
  teamName: { fontSize: 16, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 4 },
  playerCount: { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  vsCol: { width: 50, alignItems: 'center', paddingTop: 20 },
  vsText: { fontSize: 20, fontWeight: '900', color: '#9ca3af' },
  details: { marginTop: 24, alignItems: 'center' },
  detailText: { fontSize: 15, fontWeight: '600', color: '#4b5563', backgroundColor: '#e5e7eb', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  footer: { marginTop: 'auto', gap: 12 },
  btnPrimary: { backgroundColor: '#f97316', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  btnSecondary: { backgroundColor: '#111827', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  btnSecondaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
