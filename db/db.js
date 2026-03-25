import * as SQLite from 'expo-sqlite';

// Le fichier s'appellera 'baskat.db' sur le téléphone.
const db = SQLite.openDatabaseSync('baskat.db');

export const initDB = () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_name TEXT NOT NULL,
        category TEXT,
        age_group INTEGER
      );

      CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        homeTeamId INTEGER,
        awayTeamId INTEGER,
        teamA_color TEXT,
        teamB_color TEXT,
        match_date DATE,
        FOREIGN KEY (homeTeamId) REFERENCES teams(id),
        FOREIGN KEY (awayTeamId) REFERENCES teams(id)
      );
    `);

    // Migration: Ajout des couleurs si la table existe déjà
    try {
      db.execSync('ALTER TABLE matches ADD COLUMN teamA_color TEXT;');
      db.execSync('ALTER TABLE matches ADD COLUMN teamB_color TEXT;');
    } catch (e) {
      // Les colonnes existent déjà
    }

    db.execSync(`

      CREATE TABLE IF NOT EXISTS players (
        player_id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_name TEXT,
        number INTEGER,
        post TEXT,
        team_id INTEGER,
        FOREIGN KEY (team_id) REFERENCES teams(id)
      );

      CREATE TABLE IF NOT EXISTS statistics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        maded_3 INTEGER,
        attempted_3 INTEGER,
        maded_2 INTEGER,
        attempted_2 INTEGER,
        maded_FT INTEGER,
        attempted_FT INTEGER,
        asst INTEGER,
        ofs_reb INTEGER,
        def_reb INTEGER,
        blk INTEGER,
        stl INTEGER,
        turn_over INTEGER,
        player_id INTEGER,
        match_id INTEGER,
        post TEXT,
        FOREIGN KEY (player_id) REFERENCES players(player_id),
        FOREIGN KEY (match_id) REFERENCES matches(id)
      );
    `);
    console.log('Base de données initialisée avec succès !');
  } catch (error) {
    console.error('Erreur lors de la création des tables :', error);
  }
};

export default db;

