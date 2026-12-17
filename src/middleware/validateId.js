const HttpError = require('../utils/HttpError');

/** :id parametresini pozitif tam sayıya çevirip req.taskId'ye koyar. */
function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'Görev id değeri pozitif bir tam sayı olmalıdır');
  }
  req.taskId = id;
  next();
}

module.exports = validateId;
