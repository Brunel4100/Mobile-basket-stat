import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import TeamListItem from '../equipe/TeamListItem';
import OptionsPickerModal from '../common/OptionsPickerModal';

export default function TeamSelectStep({
  title,
  teams,
  onSelectTeam,
  enforcedCategory,
  enforcedAgeGroup,
  excludeTeamId,
  categoryOptions,
  ageGroupOptions,
  ageGroupLabel
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState(enforcedCategory || null);
  const [filterAgeGroup, setFilterAgeGroup] = useState(enforcedAgeGroup || null);
  const [sortBy, setSortBy] = useState('default');
  const [filterPicker, setFilterPicker] = useState({ visible: false, title: '', options: [], onPick: null });

  const openFilterPicker = (title, options, onPick) => {
    setFilterPicker({ visible: true, title, options, onPick });
  };

  const filteredAndSortedTeams = useMemo(() => {
    let result = teams.filter(t => t.id !== excludeTeamId);

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.team_name?.toLowerCase().includes(q));
    }

    // Always apply enforced filters if present, otherwise use local state
    const cat = enforcedCategory || filterCategory;
    if (cat) result = result.filter(t => t.category === cat);

    const age = enforcedAgeGroup || filterAgeGroup;
    if (age) result = result.filter(t => t.age_group === age);

    if (sortBy === 'nameAsc') {
      result.sort((a, b) => (a.team_name || '').localeCompare(b.team_name || ''));
    }

    return result;
  }, [teams, excludeTeamId, searchQuery, filterCategory, filterAgeGroup, enforcedCategory, enforcedAgeGroup, sortBy]);

  const sortOptions = [
    { label: 'Ordre d\'ajout (défaut)', value: 'default' },
    { label: 'Nom (A - Z)', value: 'nameAsc' }
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher une équipe..."
        placeholderTextColor="#9ca3af"
        style={styles.searchInput}
      />

      <View style={styles.filtersContainer}>
        {!enforcedCategory && (
          <Pressable
            style={[styles.filterChip, filterCategory && styles.filterChipActive]}
            onPress={() => openFilterPicker('Catégorie', [{ label: 'Toutes', value: null }, ...categoryOptions], setFilterCategory)}
          >
            <Text style={[styles.filterChipText, filterCategory && styles.filterChipTextActive]}>
              {filterCategory || 'Catégorie'}
            </Text>
          </Pressable>
        )}

        {!enforcedAgeGroup && (
          <Pressable
            style={[styles.filterChip, filterAgeGroup && styles.filterChipActive]}
            onPress={() => openFilterPicker('Groupe d\'âge', [{ label: 'Tous', value: null }, ...ageGroupOptions], setFilterAgeGroup)}
          >
            <Text style={[styles.filterChipText, filterAgeGroup && styles.filterChipTextActive]}>
              {filterAgeGroup ? ageGroupLabel(filterAgeGroup) : 'Âge'}
            </Text>
          </Pressable>
        )}

        <Pressable
          style={[styles.filterChip, sortBy !== 'default' && styles.filterChipActive]}
          onPress={() => openFilterPicker('Trier par', sortOptions, setSortBy)}
        >
          <Text style={[styles.filterChipText, sortBy !== 'default' && styles.filterChipTextActive]}>
            {sortBy === 'nameAsc' ? 'A-Z' : 'Tri'}
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredAndSortedTeams}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable onPress={() => onSelectTeam(item)}>
            <View pointerEvents="none">
              <TeamListItem
                team={item}
                expanded={false}
                players={[]}
                ageGroupLabel={ageGroupLabel}
                onToggle={() => { }}
                onEdit={() => { }}
                onDelete={() => { }}
              />
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptySubtitle}>Aucune équipe trouvée.</Text>
          </View>
        }
      />

      <OptionsPickerModal
        visible={filterPicker.visible}
        title={filterPicker.title}
        options={filterPicker.options}
        onPick={val => {
          if (filterPicker.onPick) filterPicker.onPick(val);
          setFilterPicker(p => ({ ...p, visible: false }));
        }}
        onClose={() => setFilterPicker(p => ({ ...p, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 12, color: '#111827' },
  searchInput: {
    backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
    fontSize: 14, color: '#111827', marginBottom: 12,
  },
  filtersContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 },
  filterChip: { backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  filterChipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  filterChipText: { fontSize: 12, fontWeight: '600', color: '#4b5563' },
  filterChipTextActive: { color: '#fff' },
  listContent: { paddingBottom: 20 },
  emptyState: { padding: 20, alignItems: 'center' },
  emptySubtitle: { color: '#6b7280', fontSize: 14 }
});
