const Task = require('../models/task.model');
const HttpError = require('../utils/HttpError');
const { DEFAULT_STATUS } = require('../config/constants');

// POST ve PUT'ta gönderilmeyen isteğe bağlı alanların alacağı değerler.
const OPTIONAL_DEFAULTS = { status: DEFAULT_STATUS, project: null, dueDate: null };

function findTaskOrFail(id) {
  const task = Task.findById(id);
  if (!task) throw new HttpError(404, `${id} numaralı görev bulunamadı`);
  return task;
}

function sendTaskList(res, options) {
  const { tasks, total } = Task.findAll(options);
  const { page, limit } = options;

  res.json({
    success: true,
    count: tasks.length,
    ...(limit && { pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }),
    data: tasks,
  });
}

// GET /tasks
function listTasks(req, res) {
  sendTaskList(res, req.listOptions);
}

// GET /tasks/search?keyword=...
function searchTasks(req, res) {
  if (!req.listOptions.keyword) throw new HttpError(400, 'keyword parametresi zorunludur');
  sendTaskList(res, req.listOptions);
}

// GET /tasks/assignee/:assignee
function listTasksByAssignee(req, res) {
  sendTaskList(res, { ...req.listOptions, assignee: req.params.assignee });
}

// GET /tasks/:id
function getTask(req, res) {
  res.json({ success: true, data: findTaskOrFail(req.taskId) });
}

// POST /tasks
function createTask(req, res) {
  const task = Task.create({ ...OPTIONAL_DEFAULTS, ...req.taskData });
  res
    .status(201)
    .location(`/tasks/${task.id}`)
    .json({ success: true, message: 'Görev oluşturuldu', data: task });
}

// PUT /tasks/:id - görevin tamamını değiştirir
function replaceTask(req, res) {
  findTaskOrFail(req.taskId);
  const task = Task.update(req.taskId, { ...OPTIONAL_DEFAULTS, ...req.taskData });
  res.json({ success: true, message: 'Görev güncellendi', data: task });
}

// PATCH /tasks/:id - yalnızca gönderilen alanları değiştirir
function updateTask(req, res) {
  const existing = findTaskOrFail(req.taskId);
  const task = Task.update(req.taskId, { ...existing, ...req.taskData });
  res.json({ success: true, message: 'Görev güncellendi', data: task });
}

// DELETE /tasks/:id
function deleteTask(req, res) {
  const task = findTaskOrFail(req.taskId);
  Task.remove(task.id);
  res.json({ success: true, message: 'Görev silindi', data: task });
}

module.exports = {
  listTasks,
  searchTasks,
  listTasksByAssignee,
  getTask,
  createTask,
  replaceTask,
  updateTask,
  deleteTask,
};
