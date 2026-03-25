import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, LayoutAnimation, Platform, Pressable, RefreshControl, StyleSheet, Text, TextInput, UIManager, View } from 'react-native';
import { TeamsRepo } from '../db/teamsRepo';
import TeamFormModal from '../components/equipe/TeamFormModal';
import TeamListItem from '../components/equipe/TeamListItem';
import OptionsPickerModal from '../components/common/OptionsPickerModal';

export default function EquipeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [teams, setTeams] = useState([]);
  const [expandedTeamId, setExpandedTeamId] = useState(null);
  const [playersByTeamId, setPlayersByTeamId] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(null); // { id, team_name, category, age_group }
  const [editingPlayers, setEditingPlayers] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterAgeGroup, setFilterAgeGroup] = useState(null);
  const [sortBy, setSortBy] = useState('default'); // 'default' or 'nameAsc'
  const [filterPicker, setFilterPicker] = useState({ visible: false, title: '', options: [], onPick: null });

  const categoryOptions = useMemo(
    () => [
      { label: 'Homme', value: 'Homme' },
      { label: 'Femme', value: 'Femme' },
      { label: 'Mixte', value: 'Mixte' },
    ],
    []
  );

  // Groupes d'âge courants au basket (valeur numérique stockée en INTEGER)
  const ageGroupOptions = useMemo(
    () => [
      { label: 'U9', value: 9 },
      { label: 'U11', value: 11 },
      { label: 'U13', value: 13 },
      { label: 'U15', value: 15 },
      { label: 'U16', value: 16 },
      { label: 'U17', value: 17 },
      { label: 'U18', value: 18 },
      { label: 'U20', value: 20 },
      { label: 'Senior', value: 99 },
    ],
    []
  );

  const postOptions = useMemo(
    () => [
      { label: 'Meneur', value: 'PG' },
      { label: 'Arrière', value: 'SG' },
      { label: 'Ailier', value: 'SF' },
      { label: 'Ailier fort', value: 'PF' },
      { label: 'Pivot', value: 'C' },
    ],
    []
  );

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const loadTeams = () => {
    try {
      const rows = TeamsRepo.listTeams();
      setTeams(rows || []);
    } catch (e) {
      setTeams([]);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  useEffect(() => {
    if (!modalVisible) loadTeams();
  }, [modalVisible]);

  const openCreateModal = () => {
    setEditing(null);
    setEditingPlayers([]);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTeams();
    setRefreshing(false);
  };

  const ageGroupLabel = value =>
    ageGroupOptions.find(o => o.value === value)?.label || String(value ?? '');

  const toggleExpand = teamId => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedTeamId(prev => (prev === teamId ? null : teamId));

    if (!playersByTeamId[teamId]) {
      try {
        const rows = TeamsRepo.listPlayersByTeamId(teamId);
        setPlayersByTeamId(prev => ({ ...prev, [teamId]: rows || [] }));
      } catch (e) {
        setPlayersByTeamId(prev => ({ ...prev, [teamId]: [] }));
      }
    }
  };

  const onDeleteTeam = teamId => {
    try {
      TeamsRepo.deleteTeam(teamId);
      if (expandedTeamId === teamId) setExpandedTeamId(null);
      setPlayersByTeamId(prev => {
        const next = { ...prev };
        delete next[teamId];
        return next;
      });
      loadTeams();
    } catch (e) {
      console.warn('Erreur suppression équipe:', e);
    }
  };

  const onEditTeam = team => {
    setEditing(team);
    try {
      const rows = TeamsRepo.listPlayersForEdit(team.id);
      const mapped = (rows || []).map(r => ({
        player_name: r.player_name || '',
        number: Number(r.number ?? 0),
        post: r.post || null,
      }));
      setEditingPlayers(mapped);
    } catch {
      setEditingPlayers([]);
    }
    setModalVisible(true);
  };

  const openFilterPicker = (title, options, onPick) => {
    setFilterPicker({ visible: true, title, options, onPick });
  };

  const onFilterPick = value => {
    if (filterPicker.onPick) filterPicker.onPick(value);
    setFilterPicker(prev => ({ ...prev, visible: false }));
  };

  const onSaveTeam = payload => {
    try {
      TeamsRepo.upsertTeamWithPlayers({
        editingTeamId: editing?.id ?? null,
        teamName: payload.teamName,
        category: payload.category,
        ageGroup: payload.ageGroup,
        players: payload.players,
      });
      closeModal();
    } catch (e) {
      console.warn('Erreur enregistrement équipe:', e);
    }
  };

  const filteredAndSortedTeams = useMemo(() => {
    let result = [...teams];

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.team_name?.toLowerCase().includes(q));
    }

    if (filterCategory) {
      result = result.filter(t => t.category === filterCategory);
    }

    if (filterAgeGroup) {
      result = result.filter(t => t.age_group === filterAgeGroup);
    }

    if (sortBy === 'nameAsc') {
      result.sort((a, b) => (a.team_name || '').localeCompare(b.team_name || ''));
    } else {
      // default is the insertion order, which is already handled
    }

    return result;
  }, [teams, searchQuery, filterCategory, filterAgeGroup, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setFilterCategory(null);
    setFilterAgeGroup(null);
    setSortBy('default');
  };

  const sortOptions = [
    { label: 'Ordre d\'ajout (défaut)', value: 'default' },
    { label: 'Nom (A - Z)', value: 'nameAsc' }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Equipes</Text>
          <Text style={styles.headerSubtitle}>
            {filteredAndSortedTeams.length} équipe{filteredAndSortedTeams.length > 1 ? 's' : ''} {filteredAndSortedTeams.length !== teams.length ? `(sur ${teams.length})` : ''}
          </Text>
        </View>

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Rechercher une équipe..."
          placeholderTextColor="#9ca3af"
          style={styles.searchInput}
        />

        <View style={styles.filtersContainer}>
          <Pressable
            style={[styles.filterChip, filterCategory && styles.filterChipActive]}
            onPress={() => openFilterPicker('Catégorie', [{ label: 'Toutes', value: null }, ...categoryOptions], setFilterCategory)}
          >
            <Text style={[styles.filterChipText, filterCategory && styles.filterChipTextActive]}>
              {filterCategory || 'Catégorie'}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterChip, filterAgeGroup && styles.filterChipActive]}
            onPress={() => openFilterPicker('Groupe d\'âge', [{ label: 'Tous', value: null }, ...ageGroupOptions], setFilterAgeGroup)}
          >
            <Text style={[styles.filterChipText, filterAgeGroup && styles.filterChipTextActive]}>
              {filterAgeGroup ? ageGroupLabel(filterAgeGroup) : 'Âge'}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterChip, sortBy !== 'default' && styles.filterChipActive]}
            onPress={() => openFilterPicker('Trier par', sortOptions, setSortBy)}
          >
            <Text style={[styles.filterChipText, sortBy !== 'default' && styles.filterChipTextActive]}>
              {sortBy === 'nameAsc' ? 'A-Z' : 'Tri'}
            </Text>
          </Pressable>

          {(filterCategory || filterAgeGroup || sortBy !== 'default' || searchQuery.length > 0) && (
            <Pressable style={styles.clearFilterBtn} onPress={clearFilters}>
              <Text style={styles.clearFilterText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={filteredAndSortedTeams}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const expanded = expandedTeamId === item.id;
          const teamPlayers = playersByTeamId[item.id] || [];
          return (
            <TeamListItem
              team={item}
              expanded={expanded}
              players={teamPlayers}
              ageGroupLabel={ageGroupLabel}
              onToggle={() => toggleExpand(item.id)}
              onEdit={() => onEditTeam(item)}
              onDelete={() => onDeleteTeam(item.id)}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aucune équipe enregistrée</Text>
            <Text style={styles.emptySubtitle}>
              Appuie sur “+” pour ajouter ta première équipe.
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={openCreateModal}
        style={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Ajouter une équipe"
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      <TeamFormModal
        visible={modalVisible}
        onClose={closeModal}
        onSave={onSaveTeam}
        isEditing={!!editing}
        existingTeams={teams}
        editingTeamId={editing?.id ?? null}
        initialTeamName={editing?.team_name || ''}
        initialCategory={editing?.category || null}
        initialAgeGroup={editing?.age_group ?? null}
        initialPlayers={editing ? editingPlayers : []}
        categoryOptions={categoryOptions}
        ageGroupOptions={ageGroupOptions}
        postOptions={postOptions}
      />

      <OptionsPickerModal
        visible={filterPicker.visible}
        title={filterPicker.title}
        options={filterPicker.options}
        onPick={onFilterPick}
        onClose={() => setFilterPicker(p => ({ ...p, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
  },
  filtersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  clearFilterBtn: {
    padding: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 16,
  },
  clearFilterText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 90,
  },
  emptyState: {
    paddingTop: 48,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: '5%',
    right: '5%',
    margin: 0,
    padding: 10,
    backgroundColor: '#111827',
    borderRadius: 999,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  fabText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 22,
  },
});

