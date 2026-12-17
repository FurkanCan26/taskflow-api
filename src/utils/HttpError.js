/** HTTP durum kodu taşıyan hata. Merkezi errorHandler bunu JSON yanıta çevirir. */
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

module.exports = HttpError;
