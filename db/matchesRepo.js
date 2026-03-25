import db from './db';

export const MatchesRepo = {
  listMatches() {
    return db.getAllSync(`
      SELECT 
        m.id, 
        m.match_date, 
        m.teamA_color,
        m.teamB_color,
        tA.team_name as teamA_name, 
        tB.team_name as teamB_name,
        tA.category,
        tA.age_group
      FROM matches m
      JOIN teams tA ON m.homeTeamId = tA.id
      JOIN teams tB ON m.awayTeamId = tB.id
      ORDER BY m.id DESC
    `);
  },

  getMatchById(matchId) {
    return db.getFirstSync(`
      SELECT 
        m.id, 
        m.match_date, 
        m.teamA_color,
        m.teamB_color,
        tA.team_name as teamA_name, 
        tB.team_name as teamB_name,
        tA.category,
        tA.age_group
      FROM matches m
      JOIN teams tA ON m.homeTeamId = tA.id
      JOIN teams tB ON m.awayTeamId = tB.id
      WHERE m.id = ?
    `, [matchId]);
  },

  createMatch({ teamAId, teamBId, teamAColor, teamBColor, playersA, playersB }) {
    db.execSync('BEGIN');
    try {
      const matchDate = new Date().toISOString();
      db.runSync(
        'INSERT INTO matches (homeTeamId, awayTeamId, teamA_color, teamB_color, match_date) VALUES (?, ?, ?, ?, ?)',
        [teamAId, teamBId, teamAColor || '#3b82f6', teamBColor || '#ef4444', matchDate]
      );

      const matchData = db.getFirstSync('SELECT last_insert_rowid() as id');
      const matchId = matchData?.id;

      const initStatsForPlayer = (playerId) => {
        db.runSync(`
          INSERT INTO statistics (
            maded_3, attempted_3, 
            maded_2, attempted_2, 
            maded_FT, attempted_FT, 
            asst, ofs_reb, def_reb, 
            blk, stl, turn_over, 
            player_id, match_id
          ) VALUES (
            0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ?, ?
          )
        `, [playerId, matchId]);
      };

      for (const p of playersA) {
        initStatsForPlayer(p.player_id);
      }
      for (const p of playersB) {
        initStatsForPlayer(p.player_id);
      }

      db.execSync('COMMIT');
      return matchId;
    } catch (e) {
      try { db.execSync('ROLLBACK'); } catch { }
      throw e;
    }
  }
};
