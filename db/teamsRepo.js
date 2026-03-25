import db from './db';

export const TeamsRepo = {
  listTeams() {
    return db.getAllSync('SELECT id, team_name, category, age_group FROM teams ORDER BY id DESC');
  },

  listPlayersByTeamId(teamId) {
    return db.getAllSync(
      'SELECT player_id, player_name, number, post FROM players WHERE team_id = ? ORDER BY number ASC',
      [teamId]
    );
  },

  listPlayersForEdit(teamId) {
    return db.getAllSync(
      'SELECT player_name, number, post FROM players WHERE team_id = ? ORDER BY number ASC',
      [teamId]
    );
  },

  upsertTeamWithPlayers({ editingTeamId, teamName, category, ageGroup, players }) {
    db.execSync('BEGIN');
    try {
      let teamId = editingTeamId;

      if (editingTeamId) {
        db.runSync('UPDATE teams SET team_name = ?, category = ?, age_group = ? WHERE id = ?', [
          teamName,
          category,
          ageGroup,
          editingTeamId,
        ]);
        db.runSync('DELETE FROM players WHERE team_id = ?', [editingTeamId]);
      } else {
        db.runSync('INSERT INTO teams (team_name, category, age_group) VALUES (?, ?, ?)', [
          teamName,
          category,
          ageGroup,
        ]);
        const inserted = db.getFirstSync('SELECT last_insert_rowid() as id');
        teamId = inserted?.id;
      }

      for (const p of players) {
        db.runSync('INSERT INTO players (player_name, number, post, team_id) VALUES (?, ?, ?, ?)', [
          p.player_name,
          p.number,
          p.post,
          teamId,
        ]);
      }

      db.execSync('COMMIT');
      return teamId;
    } catch (e) {
      try {
        db.execSync('ROLLBACK');
      } catch { }
      throw e;
    }
  },

  deleteTeam(teamId) {
    db.execSync('BEGIN');
    try {
      db.runSync('DELETE FROM players WHERE team_id = ?', [teamId]);
      db.runSync('DELETE FROM teams WHERE id = ?', [teamId]);
      db.execSync('COMMIT');
    } catch (e) {
      try {
        db.execSync('ROLLBACK');
      } catch { }
      throw e;
    }
  },
};

