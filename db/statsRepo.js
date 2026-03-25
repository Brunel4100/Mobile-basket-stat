import db from './db';

export const StatsRepo = {
  getStatsByMatchId(matchId) {
    return db.getAllSync(`
      SELECT 
        s.*, 
        p.player_name, 
        p.number, 
        p.team_id 
      FROM statistics s
      JOIN players p ON s.player_id = p.player_id
      WHERE s.match_id = ?
    `, [matchId]);
  },

  updateStat(statId, field, increment) {
    db.runSync(`
      UPDATE statistics 
      SET ${field} = ${field} + ?
      WHERE id = ?
    `, [increment, statId]);
  },

  setStatExact(statId, field, value) {
    db.runSync(`
      UPDATE statistics 
      SET ${field} = ?
      WHERE id = ?
    `, [value, statId]);
  }
};
