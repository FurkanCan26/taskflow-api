const { Router } = require('express');
const taskRoutes = require('./task.routes');
const reportRoutes = require('./report.routes');

const router = Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API çalışıyor',
    endpoints: { tasks: '/tasks', reports: '/reports/summary' },
  });
});

router.use('/tasks', taskRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
