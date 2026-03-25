import React, { useState, useEffect } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, KeyboardAvoidingView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TeamsRepo } from '../../db/teamsRepo';
import { MatchesRepo } from '../../db/matchesRepo';
import TeamSelectStep from './TeamSelectStep';
import PlayerSelectStep from './PlayerSelectStep';
import MatchRecapStep from './MatchRecapStep';

export default function MatchWizardModal({ visible, onClose, onMatchCreated, categoryOptions, ageGroupOptions, ageGroupLabel }) {
  const [step, setStep] = useState(1);
  const [teams, setTeams] = useState([]);

  const [teamA, setTeamA] = useState(null);
  const [playersA, setPlayersA] = useState([]);
  const [selectedPlayersA, setSelectedPlayersA] = useState([]);

  const [teamB, setTeamB] = useState(null);
  const [playersB, setPlayersB] = useState([]);
  const [selectedPlayersB, setSelectedPlayersB] = useState([]);

  useEffect(() => {
    if (visible) {
      setStep(1);
      setTeamA(null); setPlayersA([]); setSelectedPlayersA([]);
      setTeamB(null); setPlayersB([]); setSelectedPlayersB([]);
      loadTeams();
    }
  }, [visible]);

  const loadTeams = () => {
    try {
      setTeams(TeamsRepo.listTeams() || []);
    } catch { setTeams([]); }
  };

  const handleSelectTeamA = (team) => {
    const players = TeamsRepo.listPlayersByTeamId(team.id) || [];
    if (players.length < 5) {
      Alert.alert("Équipe incomplète", "Cette équipe a moins de 5 joueurs. Impossible de l'ajouter.");
      return;
    }
    setTeamA(team);
    setPlayersA(players);
    setStep(2);
  };

  const handleSelectTeamB = (team) => {
    const players = TeamsRepo.listPlayersByTeamId(team.id) || [];
    if (players.length < 5) {
      Alert.alert("Équipe incomplète", "Cette équipe a moins de 5 joueurs. Impossible de l'ajouter.");
      return;
    }
    setTeamB(team);
    setPlayersB(players);
    setStep(4);
  };

  const handleConfirmPlayersA = (selected) => {
    setSelectedPlayersA(selected);
    setStep(3);
  };

  const handleConfirmPlayersB = (selected) => {
    setSelectedPlayersB(selected);
    setStep(5);
  };

  const handleSaveMatch = (teamAColor, teamBColor) => {
    try {
      MatchesRepo.createMatch({
        teamAId: teamA.id,
        teamBId: teamB.id,
        teamAColor,
        teamBColor,
        playersA: selectedPlayersA,
        playersB: selectedPlayersB
      });
      onMatchCreated('saved');
    } catch (e) {
      Alert.alert("Erreur", "Impossible de créer le match.");
    }
  };

  const handleStartMatch = (teamAColor, teamBColor) => {
    // Fonctionnalité match en direct désactivée pour le moment
    console.log("Coup d'envoi cliqué - fonctionnalité à venir");
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.card}>
          <View style={styles.header}>
            <Pressable onPress={goBack} hitSlop={10} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </Pressable>
            <Text style={styles.headerTitle}>Créer un match ({step}/5)</Text>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#111827" />
            </Pressable>
          </View>

          <View style={styles.content}>
            {step === 1 && (
              <TeamSelectStep
                title="Choisir l'équipe A"
                teams={teams}
                onSelectTeam={handleSelectTeamA}
                categoryOptions={categoryOptions}
                ageGroupOptions={ageGroupOptions}
                ageGroupLabel={ageGroupLabel}
              />
            )}
            {step === 2 && (
              <PlayerSelectStep
                title={`Joueurs - ${teamA?.team_name}`}
                players={playersA}
                onConfirm={handleConfirmPlayersA}
              />
            )}
            {step === 3 && (
              <TeamSelectStep
                title="Choisir l'équipe B"
                teams={teams}
                excludeTeamId={teamA?.id}
                enforcedCategory={teamA?.category}
                enforcedAgeGroup={teamA?.age_group}
                onSelectTeam={handleSelectTeamB}
                categoryOptions={categoryOptions}
                ageGroupOptions={ageGroupOptions}
                ageGroupLabel={ageGroupLabel}
              />
            )}
            {step === 4 && (
              <PlayerSelectStep
                title={`Joueurs - ${teamB?.team_name}`}
                players={playersB}
                onConfirm={handleConfirmPlayersB}
              />
            )}
            {step === 5 && (
              <MatchRecapStep
                teamA={teamA} playersA={selectedPlayersA}
                teamB={teamB} playersB={selectedPlayersB}
                onSave={handleSaveMatch}
                onStartMatch={handleStartMatch}
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17, 24, 39, 0.4)', justifyContent: 'flex-end' },
  card: { height: '85%', backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#111827' },
  backBtn: { width: 32 },
  closeBtn: { width: 32, alignItems: 'flex-end' },
  content: { flex: 1 }
});
