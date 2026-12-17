const HttpError = require('../utils/HttpError');

/** Hiçbir route ile eşleşmeyen istekler için 404 üretir. */
function notFound(req, res, next) {
  next(new HttpError(404, `Endpoint bulunamadı: ${req.method} ${req.path}`));
}

/**
 * Uygulamadaki tüm hataları tek biçimde JSON yanıta çevirir.
 * Express bir hata middleware'ini 4 parametresinden tanır.
 */
function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  let { message } = error;

  if (error.type === 'entity.parse.failed') {
    message = 'İstek gövdesi geçerli bir JSON değil';
  } else if (status === 500) {
    // Ayrıntı yalnızca sunucu konsoluna yazılır, istemciye sızdırılmaz.
    console.error(error);
    message = 'Sunucuda beklenmeyen bir hata oluştu';
  }

  return res.status(status).json({ success: false, message, errors: error.details });
}

module.exports = { notFound, errorHandler };
