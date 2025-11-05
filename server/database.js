/**
 * Database module for persisting sessions, transcripts, and coaching data.
 * Uses SQLite for local storage in test environment.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Database file path - stored in server directory
const DB_PATH = path.join(__dirname, 'coaching_data.db');

let db = null;

/**
 * Initialize the database connection and create tables if they don't exist.
 *
 * @returns {Database} The database instance.
 */
function initDatabase() {
  if (db) {
    return db;
  }

  // Create database file if it doesn't exist
  db = new Database(DB_PATH);
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transcripts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      text TEXT NOT NULL,
      speaker TEXT NOT NULL DEFAULT 'user',
      timestamp INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coaching_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      tips TEXT NOT NULL,
      sentiment TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audio_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_transcripts_session ON transcripts(session_id);
    CREATE INDEX IF NOT EXISTS idx_coaching_tips_session ON coaching_tips(session_id);
    CREATE INDEX IF NOT EXISTS idx_audio_files_session ON audio_files(session_id);
  `);

  console.log(`✓ Database initialized at ${DB_PATH}`);
  return db;
}

/**
 * Create or update a session.
 *
 * @param {string} sessionId - Unique session identifier.
 * @returns {void}
 */
function createOrUpdateSession(sessionId) {
  const db = initDatabase();
  const now = Date.now();
  
  const stmt = db.prepare(`
    INSERT INTO sessions (id, created_at, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET updated_at = ?
  `);
  
  stmt.run(sessionId, now, now, now);
}

/**
 * Save a transcript entry.
 *
 * @param {string} sessionId - Session identifier.
 * @param {string} text - Transcript text.
 * @param {string} speaker - Speaker identifier (default: 'user').
 * @param {number} timestamp - Timestamp in milliseconds.
 * @returns {number} The inserted transcript ID.
 */
function saveTranscript(sessionId, text, speaker = 'user', timestamp = Date.now()) {
  const db = initDatabase();
  
  // Ensure session exists
  createOrUpdateSession(sessionId);
  
  const stmt = db.prepare(`
    INSERT INTO transcripts (session_id, text, speaker, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(sessionId, text, speaker, timestamp, Date.now());
  return result.lastInsertRowid;
}

/**
 * Save coaching tips for a session.
 *
 * @param {string} sessionId - Session identifier.
 * @param {string[]} tips - Array of coaching tips.
 * @param {string} sentiment - Sentiment value ('positive', 'neutral', 'negative').
 * @param {number} timestamp - Timestamp in milliseconds.
 * @returns {number} The inserted coaching tip ID.
 */
function saveCoachingTips(sessionId, tips, sentiment, timestamp = Date.now()) {
  const db = initDatabase();
  
  // Ensure session exists
  createOrUpdateSession(sessionId);
  
  const stmt = db.prepare(`
    INSERT INTO coaching_tips (session_id, tips, sentiment, timestamp, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const tipsJson = JSON.stringify(tips);
  const result = stmt.run(sessionId, tipsJson, sentiment, timestamp, Date.now());
  return result.lastInsertRowid;
}

/**
 * Save audio file metadata.
 *
 * @param {string} sessionId - Session identifier.
 * @param {string} filePath - Path to the audio file.
 * @param {number} fileSize - Size of the file in bytes.
 * @returns {number} The inserted audio file ID.
 */
function saveAudioFile(sessionId, filePath, fileSize) {
  const db = initDatabase();
  
  // Ensure session exists
  createOrUpdateSession(sessionId);
  
  const stmt = db.prepare(`
    INSERT INTO audio_files (session_id, file_path, file_size, created_at)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = stmt.run(sessionId, filePath, fileSize, Date.now());
  return result.lastInsertRowid;
}

/**
 * Get all transcripts for a session.
 *
 * @param {string} sessionId - Session identifier.
 * @returns {Array} Array of transcript objects.
 */
function getTranscripts(sessionId) {
  const db = initDatabase();
  
  const stmt = db.prepare(`
    SELECT id, text, speaker, timestamp, created_at
    FROM transcripts
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);
  
  return stmt.all(sessionId);
}

/**
 * Get all coaching tips for a session.
 *
 * @param {string} sessionId - Session identifier.
 * @returns {Array} Array of coaching tip objects.
 */
function getCoachingTips(sessionId) {
  const db = initDatabase();
  
  const stmt = db.prepare(`
    SELECT id, tips, sentiment, timestamp, created_at
    FROM coaching_tips
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);
  
  const results = stmt.all(sessionId);
  
  // Parse JSON tips
  return results.map(row => ({
    ...row,
    tips: JSON.parse(row.tips),
  }));
}

/**
 * Get a session with all related data.
 *
 * @param {string} sessionId - Session identifier.
 * @returns {Object} Session object with transcripts and coaching tips.
 */
function getSession(sessionId) {
  const db = initDatabase();
  
  const sessionStmt = db.prepare('SELECT * FROM sessions WHERE id = ?');
  const session = sessionStmt.get(sessionId);
  
  if (!session) {
    return null;
  }
  
  return {
    ...session,
    transcripts: getTranscripts(sessionId),
    coachingTips: getCoachingTips(sessionId),
  };
}

/**
 * Get all sessions.
 *
 * @returns {Array} Array of session objects.
 */
function getAllSessions() {
  const db = initDatabase();
  
  const stmt = db.prepare(`
    SELECT id, created_at, updated_at
    FROM sessions
    ORDER BY created_at DESC
  `);
  
  return stmt.all();
}

/**
 * Close the database connection.
 *
 * @returns {void}
 */
function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  initDatabase,
  createOrUpdateSession,
  saveTranscript,
  saveCoachingTips,
  saveAudioFile,
  getTranscripts,
  getCoachingTips,
  getSession,
  getAllSessions,
  closeDatabase,
};

