const fs = require('node:fs');
const path = require('node:path');
const { logFile } = require('../config/env');

fs.mkdirSync(path.dirname(logFile), { recursive: true });

/**
 * Her isteğin zaman damgasını, metodunu, endpoint'ini, durum kodunu ve süresini
 * konsola ve log dosyasına yazar.
 */
function logger(req, res, next) {
  const startedAt = new Date();

  // Durum kodu ancak yanıt tamamlanınca belli olduğu için kayıt o anda yazılır.
  res.on('finish', () => {
    const duration = Date.now() - startedAt.getTime();
    const line = `[${startedAt.toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

    console.log(line);
    fs.appendFile(logFile, `${line}\n`, (error) => {
      if (error) console.error('Log dosyasına yazılamadı:', error.message);
    });
  });

  next();
}

module.exports = logger;
