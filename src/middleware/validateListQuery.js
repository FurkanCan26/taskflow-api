const {
  STATUSES,
  PRIORITIES,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
} = require('../config/constants');
const { SORT_FIELDS } = require('../models/task.model');
const HttpError = require('../utils/HttpError');

const toPositiveInt = (value) => (/^[1-9]\d{0,8}$/.test(value) ? Number(value) : null);

/**
 * Listeleme uçlarının sorgu parametrelerini doğrular ve req.listOptions'a koyar.
 * page veya limit gönderilmezse sayfalama yapılmaz, tüm görevler listelenir.
 */
function validateListQuery(req, res, next) {
  const { status, priority, assignee, project, keyword, sort, page, limit } = req.query;
  const options = {};
  const errors = [];
  const addError = (field, message) => errors.push({ field, message: `${field} ${message}` });

  const enums = { status: [status, STATUSES], priority: [priority, PRIORITIES] };
  for (const [field, [value, allowed]] of Object.entries(enums)) {
    if (value === undefined) continue;
    if (allowed.includes(value)) options[field] = value;
    else addError(field, `şu değerlerden biri olmalıdır: ${allowed.join(', ')}`);
  }

  for (const [field, value] of Object.entries({ assignee, project, keyword })) {
    if (value === undefined) continue;
    if (typeof value === 'string' && value.trim() !== '') options[field] = value.trim();
    else addError(field, 'boş olmayan tek bir metin olmalıdır');
  }

  if (sort !== undefined) {
    // "-createdAt" azalan, "createdAt" artan sıralama demektir.
    options.descending = String(sort).startsWith('-');
    options.sortBy = String(sort).replace(/^-/, '');
    if (!SORT_FIELDS.includes(options.sortBy)) {
      addError('sort', `şu alanlardan biri olmalıdır: ${SORT_FIELDS.join(', ')}`);
    }
  }

  if (page !== undefined || limit !== undefined) {
    options.page = page === undefined ? 1 : toPositiveInt(page);
    options.limit = limit === undefined ? DEFAULT_PAGE_SIZE : toPositiveInt(limit);
    if (!options.page) addError('page', 'pozitif bir tam sayı olmalıdır');
    if (!options.limit || options.limit > MAX_PAGE_SIZE) {
      addError('limit', `1 ile ${MAX_PAGE_SIZE} arasında bir tam sayı olmalıdır`);
    }
  }

  if (errors.length > 0) throw new HttpError(400, 'Geçersiz sorgu parametresi', errors);

  req.listOptions = options;
  next();
}

module.exports = validateListQuery;
