const { Router } = require('express');
const controller = require('../controllers/report.controller');

const router = Router();

router.get('/completed', controller.getCompletedCount);
router.get('/pending', controller.getPendingCount);
router.get('/summary', controller.getSummary);

module.exports = router;
