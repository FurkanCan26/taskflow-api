const { Router } = require('express');
const controller = require('../controllers/task.controller');
const validateId = require('../middleware/validateId');
const validateListQuery = require('../middleware/validateListQuery');
const validateTask = require('../middleware/validateTask');

const router = Router();

router
  .route('/')
  .get(validateListQuery, controller.listTasks)
  .post(validateTask(), controller.createTask);

// Sabit yollar "/:id" tanımından önce gelmelidir; aksi halde "search" bir id sanılır.
router.get('/search', validateListQuery, controller.searchTasks);
router.get('/assignee/:assignee', validateListQuery, controller.listTasksByAssignee);

router
  .route('/:id')
  .all(validateId)
  .get(controller.getTask)
  .put(validateTask(), controller.replaceTask)
  .patch(validateTask({ partial: true }), controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
