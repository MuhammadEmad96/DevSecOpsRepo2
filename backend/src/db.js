// In-memory SQLite database (better-sqlite3) with seeded notes.
const Database = require('better-sqlite3');

const db = new Database(':memory:');

db.exec('CREATE TABLE notes (id INTEGER PRIMARY KEY, owner TEXT, title TEXT, body TEXT, created TEXT)');
const insert = db.prepare('INSERT INTO notes (owner, title, body, created) VALUES (?, ?, ?, ?)');
insert.run('alice', 'Shopping', 'Milk, eggs, bread', '2026-12-01T09:00:00Z');
insert.run('alice', 'Ideas', 'Learn DevSecOps pipelines', '2026-12-02T10:30:00Z');
insert.run('bob', 'Secret plan', 'Bob private note', '2026-12-03T18:45:00Z');

module.exports = db;
