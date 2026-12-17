const { STATUSES, PRIORITIES } = require('../config/constants');
const HttpError = require('../utils/HttpError');
const isValidDate = require('../utils/isValidDate');

// Her kontrol, değer geçerliyse null, geçersizse hata metnini döner.
const text = (min, max) => (value) => {
  const length = typeof value === 'string' ? value.trim().length : -1;
  return length >= min && length <= max
    ? null
    : `${min}-${max} karakter uzunluğunda bir metin olmalıdır`;
};

const oneOf = (values) => (value) =>
  values.includes(value) ? null : `şu değerlerden biri olmalıdır: ${values.join(', ')}`;

const date = (value) =>
  isValidDate(value) ? null : 'YYYY-AA-GG biçiminde geçerli bir tarih olmalıdır';

const RULES = {
  title: { required: true, check: text(3, 100) },
  description: { required: true, check: text(1, 1000) },
  priority: { required: true, check: oneOf(PRIORITIES) },
  assignee: { required: true, check: text(2, 50) },
  status: { check: oneOf(STATUSES) },
  project: { nullable: true, check: text(2, 100) },
  dueDate: { nullable: true, check: date },
};

/**
 * İstek gövdesini doğrular. Geçerliyse yalnızca tanımlı alanları içeren, temizlenmiş
 * veriyi req.taskData'ya koyar; geçersizse tüm hataları 400 ile tek seferde döner.
 *
 * partial: true (PATCH) ise zorunlu alanlar eksik olabilir.
 */
function validateTask({ partial = false } = {}) {
  return (req, res, next) => {
    const { body } = req;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, 'İstek gövdesi bir JSON nesnesi olmalıdır');
    }

    const errors = [];
    const data = {};

    for (const [field, { required, nullable, check }] of Object.entries(RULES)) {
      const value = body[field];

      if (value === undefined) {
        if (required && !partial) errors.push({ field, message: `${field} alanı zorunludur` });
        continue;
      }
      if (value === null && nullable) {
        data[field] = null;
        continue;
      }

      const problem = check(value);
      if (problem) errors.push({ field, message: `${field} ${problem}` });
      else data[field] = value.trim();
    }

    if (errors.length > 0) throw new HttpError(400, 'Doğrulama hatası', errors);
    if (Object.keys(data).length === 0) {
      throw new HttpError(
        400,
        `Güncellenecek en az bir alan gönderin: ${Object.keys(RULES).join(', ')}`
      );
    }

    req.taskData = data;
    next();
  };
}

module.exports = validateTask;
