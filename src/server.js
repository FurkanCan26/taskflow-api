const app = require('./app');
const db = require('./db/connection');
const { port, dbFile } = require('./config/env');

const server = app.listen(port, (error) => {
  if (error) {
    console.error(
      error.code === 'EADDRINUSE'
        ? `${port} portu kullanımda. .env dosyasında farklı bir PORT belirleyin.`
        : error
    );
    process.exit(1);
  }
  console.log(`TaskFlow API hazır: http://localhost:${port}`);
  console.log(`Veritabanı: ${dbFile}`);
});

// Ctrl+C ile kapatılınca veritabanı bağlantısı düzgünce sonlandırılır.
function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  server.closeIdleConnections();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
