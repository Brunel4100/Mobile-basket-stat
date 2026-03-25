import React, { useMemo, useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SelectField from '../common/SelectField';
import OptionsPickerModal from '../common/OptionsPickerModal';
import PlayerInlineAddRow from './PlayerInlineAddRow';

export default function TeamFormModal({
  visible,
  onClose,
  onSave,
  isEditing,
  existingTeams = [],
  editingTeamId = null,
  initialTeamName,
  initialCategory,
  initialAgeGroup,
  initialPlayers,
  categoryOptions,
  ageGroupOptions,
  postOptions,
}) {
  const [teamName, setTeamName] = useState(initialTeamName || '');
  const [category, setCategory] = useState(initialCategory || null);
  const [ageGroup, setAgeGroup] = useState(initialAgeGroup ?? null);
  const [players, setPlayers] = useState(initialPlayers || []);

  const [isAddingPlayer, setIsAddingPlayer] = useState(false);
  const [draftPlayer, setDraftPlayer] = useState({ number: '', player_name: '', post: null });
  const [playerError, setPlayerError] = useState('');
  const [teamError, setTeamError] = useState('');

  const [picker, setPicker] = useState({ visible: false, title: '', options: [], onPick: null });

  useEffect(() => {
    if (visible) {
      setTeamName(initialTeamName || '');
      setCategory(initialCategory || null);
      setAgeGroup(initialAgeGroup ?? null);
      setPlayers(initialPlayers || []);
      setDraftPlayer({ number: '', player_name: '', post: null });
      setIsAddingPlayer(false);
      setPlayerError('');
      setTeamError('');
    }
  }, [visible, initialTeamName, initialCategory, initialAgeGroup, initialPlayers]);

  const ageGroupLabel = useMemo(
    () => ageGroupOptions.find(o => o.value === ageGroup)?.label,
    [ageGroupOptions, ageGroup]
  );

  const openPicker = (title, options, onPick) => {
    setPicker({ visible: true, title, options, onPick });
  };

  const onPickValue = value => {
    if (picker.onPick) picker.onPick(value);
    setPicker(prev => ({ ...prev, visible: false }));
  };

  const onValidateAddPlayer = () => {
    setPlayerError('');
    if (String(draftPlayer.number).trim().length === 0 || String(draftPlayer.player_name).trim().length === 0 || !draftPlayer.post) {
      setPlayerError("Veuillez remplir toutes les informations du joueur.");
      return;
    }
    const isDuplicateNumber = players.some(p => p.number === Number(draftPlayer.number));
    if (isDuplicateNumber) {
      setPlayerError("Ce numéro est déjà attribué à un autre joueur.");
      return;
    }

    setPlayers(prev => [
      ...prev,
      {
        number: Number(draftPlayer.number),
        player_name: String(draftPlayer.player_name).trim(),
        post: draftPlayer.post,
      },
    ]);
    setDraftPlayer({ number: '', player_name: '', post: null });
    setIsAddingPlayer(false);
  };

  const onPressSave = () => {
    setTeamError('');
    
    if (teamName.trim().length === 0 || !category || ageGroup === null) {
      setTeamError("Veuillez remplir le nom, la catégorie et le groupe d'âge.");
      return;
    }

    if (players.length < 5) {
      setTeamError("L'équipe doit contenir au moins 5 joueurs.");
      return;
    }

    const hasUniqueNumbers = new Set(players.map(p => p.number)).size === players.length;
    if (!hasUniqueNumbers) {
      setTeamError("Deux joueurs ne peuvent pas avoir le même numéro.");
      return;
    }

    const isDuplicateTeam = existingTeams.some(
      t =>
        t.team_name.trim().toLowerCase() === teamName.trim().toLowerCase() &&
        t.category === category &&
        t.age_group === ageGroup &&
        t.id !== editingTeamId
    );

    if (isDuplicateTeam) {
      setTeamError("Une équipe avec ce nom, cette catégorie et ce groupe d'âge existe déjà.");
      return;
    }

    onSave({
      teamName: teamName.trim(),
      category,
      ageGroup,
      players,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalBackdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalCard}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{isEditing ? 'Modifier une équipe' : 'Ajouter une équipe'}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#111827" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.fieldLabel}>Nom de l'équipe</Text>
            <TextInput
              value={teamName}
              onChangeText={text => { setTeamError(''); setTeamName(text); }}
              placeholder="Ex: Lions U17"
              placeholderTextColor="#9ca3af"
              style={styles.input}
            />

            <SelectField
              label="Categorie"
              valueLabel={category}
              placeholder="Choisir (Homme / Femme / Mixte)"
              onPress={() => { setTeamError(''); openPicker('Categorie', categoryOptions, setCategory); }}
            />

            <SelectField
              label="Groupe d'âge"
              valueLabel={ageGroupLabel}
              placeholder="Choisir (U13, U15, U17, ...)"
              onPress={() => { setTeamError(''); openPicker("Groupe d'âge", ageGroupOptions, setAgeGroup); }}
            />

            <View style={{ marginTop: 6 }}>
              {players.length > 0 && (
                <View style={styles.playersList}>
                  {players.map((p, idx) => (
                    <View key={`${p.number}-${idx}`} style={styles.playerSummaryRow}>
                      <View style={styles.playerSummaryLeft}>
                        <Text style={styles.playerSummaryText}>
                          #{p.number} {p.player_name}
                        </Text>
                        <Text style={styles.playerSummaryBadge}>{p.post}</Text>
                      </View>
                      <Pressable onPress={() => setPlayers(prev => prev.filter((_, i) => i !== idx))} hitSlop={10}>
                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <PlayerInlineAddRow
                visible={isAddingPlayer}
                draftPlayer={draftPlayer}
                onChangeNumber={v => { setPlayerError(''); setDraftPlayer(prev => ({ ...prev, number: v }))}}
                onChangeName={v => { setPlayerError(''); setDraftPlayer(prev => ({ ...prev, player_name: v }))}}
                onPickPost={() => {
                  setPlayerError('');
                  openPicker('Post', postOptions, post => setDraftPlayer(prev => ({ ...prev, post })))
                }}
                onValidate={onValidateAddPlayer}
                canValidate={true}
                postOptions={postOptions}
              />
              
              {!!playerError && <Text style={styles.errorText}>{playerError}</Text>}

              <Pressable
                onPress={() => setIsAddingPlayer(true)}
                style={[styles.addPlayerPlus, isAddingPlayer && { opacity: 0.6 }]}
                disabled={isAddingPlayer}
              >
                <Ionicons name="person-add" size={16} color="#fff" />
                <Text style={styles.addPlayerPlusText}>Ajouter un joueur</Text>
              </Pressable>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            {!!teamError && <Text style={styles.errorTextFooter}>{teamError}</Text>}
            <Pressable
              onPress={onPressSave}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonText}>Enregistrer</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>

      <OptionsPickerModal
        visible={picker.visible}
        title={picker.title}
        options={picker.options}
        onPick={onPickValue}
        onClose={() => setPicker(p => ({ ...p, visible: false }))}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '90%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  modalContent: {
    padding: 16,
    paddingBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    marginBottom: 10,
    backgroundColor: '#f9fafb',
  },
  playersList: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
    gap: 8,
  },
  playerSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playerSummaryText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  playerSummaryBadge: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
  },
  addPlayerPlus: {
    alignSelf: 'flex-start',
    backgroundColor: '#111827',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addPlayerPlusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  saveButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 10,
    fontWeight: '600',
  },
  errorTextFooter: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
});

