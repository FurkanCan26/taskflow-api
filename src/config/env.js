const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const envPath = path.join(ROOT, '.env');

if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const fromRoot = (file) => path.resolve(ROOT, file);
const dbFile = process.env.DB_FILE || 'data/taskflow.db';

module.exports = {
  port: Number(process.env.PORT) || 3000,
  // ":memory:" SQLite'ın bellek içi modudur, dosya yolu olarak çözümlenmez (testlerde kullanılır).
  dbFile: dbFile === ':memory:' ? dbFile : fromRoot(dbFile),
  logFile: fromRoot(process.env.LOG_FILE || 'logs/access.log'),
};
