import React, { useState, useEffect, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { MatchesRepo } from '../db/matchesRepo';
import MatchWizardModal from '../components/match/MatchWizardModal';

export default function MatchScreen({ navigation }) {
  const [matches, setMatches] = useState([]);
  const [wizardVisible, setWizardVisible] = useState(false);

  const categoryOptions = useMemo(() => [
    { label: 'Homme', value: 'Homme' },
    { label: 'Femme', value: 'Femme' },
    { label: 'Mixte', value: 'Mixte' },
  ], []);

  const ageGroupOptions = useMemo(() => [
    { label: 'U9', value: 9 }, { label: 'U11', value: 11 }, { label: 'U13', value: 13 },
    { label: 'U15', value: 15 }, { label: 'U16', value: 16 }, { label: 'U17', value: 17 },
    { label: 'U18', value: 18 }, { label: 'U20', value: 20 }, { label: 'Senior', value: 99 },
  ], []);

  const ageGroupLabel = value =>
    ageGroupOptions.find(o => o.value === value)?.label || String(value ?? '');

  const loadMatches = () => {
    try { setMatches(MatchesRepo.listMatches() || []); }
    catch (e) { setMatches([]); }
  };

  useEffect(() => { loadMatches(); }, []);

  const handleMatchCreated = (action, matchId) => {
    setWizardVisible(false);
    loadMatches();
    if (action === 'started') {
      console.log('Match started but Live Match is disabled');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matchs</Text>
        <Text style={styles.headerSubtitle}>{matches.length} match(s) enregistré(s)</Text>
      </View>

      <FlatList
        data={matches}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const date = new Date(item.match_date).toLocaleDateString('fr-FR');
          return (
            <View style={styles.matchCard}>
              <View style={styles.matchHeader}>
                <Text style={styles.matchDate}>{date}</Text>
                <Text style={styles.matchCat}>{item.category} - {ageGroupLabel(item.age_group)}</Text>
              </View>
              <View style={styles.matchTeams}>
                <Text style={styles.teamName}>{item.teamA_name}</Text>
                <Text style={styles.vsText}>VS</Text>
                <Text style={styles.teamName}>{item.teamB_name}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aucun match</Text>
            <Text style={styles.emptySubtitle}>Appuie sur + pour créer ton premier match !</Text>
          </View>
        }
      />

      <Pressable style={styles.fab} onPress={() => setWizardVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <MatchWizardModal
        visible={wizardVisible}
        onClose={() => setWizardVisible(false)}
        onMatchCreated={handleMatchCreated}
        categoryOptions={categoryOptions}
        ageGroupOptions={ageGroupOptions}
        ageGroupLabel={ageGroupLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#111827' },
  headerSubtitle: { fontSize: 13, color: '#6b7280', fontWeight: '600', marginTop: 4 },
  list: { paddingHorizontal: 16, paddingBottom: 90 },
  matchCard: { backgroundColor: '#f9fafb', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  matchHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  matchDate: { fontSize: 12, fontWeight: '700', color: '#4b5563' },
  matchCat: { fontSize: 12, fontWeight: '700', color: '#6b7280', backgroundColor: '#e5e7eb', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  matchTeams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamName: { flex: 1, fontSize: 16, fontWeight: '800', color: '#111827', textAlign: 'center' },
  vsText: { fontSize: 14, fontWeight: '900', color: '#9ca3af', marginHorizontal: 12 },
  emptyState: { paddingTop: 48, alignItems: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: '#111827' },
  emptySubtitle: { marginTop: 8, fontSize: 13, color: '#6b7280', fontWeight: '600', textAlign: 'center' },
  fab: { position: 'absolute', bottom: '5%', right: '5%', backgroundColor: '#111827', borderRadius: 999, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  fabText: { color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 22 },
});

