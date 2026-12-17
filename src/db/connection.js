const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const { dbFile } = require('../config/env');
const normalizeText = require('../utils/normalizeText');

if (dbFile !== ':memory:') {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
}

const db = new Database(dbFile);
db.pragma('journal_mode = WAL');

// JavaScript fonksiyonunu SQL içinde normalize(...) adıyla kullanılabilir yapar.
db.function('normalize', { deterministic: true }, normalizeText);

// Tablolar yoksa oluşturulur; ayrıca bir kurulum adımı gerekmez.
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

module.exports = db;
