const db = require('../db/connection');
const normalizeText = require('../utils/normalizeText');

// Veritabanı snake_case, API camelCase kullanır; dönüşüm SQL içinde yapılır.
const COLUMNS = `
  id, title, description, status, priority, assignee, project,
  due_date AS dueDate, created_at AS createdAt, updated_at AS updatedAt
`;

// Sıralama ifadesi SQL'e parametre olarak verilemez. Yalnızca bu listedeki
// sabit değerler sorguya eklenir, böylece SQL injection mümkün olmaz.
const SORT_EXPRESSIONS = {
  id: 'id',
  title: 'normalize(title)',
  status: "CASE status WHEN 'pending' THEN 1 WHEN 'in_progress' THEN 2 ELSE 3 END",
  priority: "CASE priority WHEN 'low' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END",
  dueDate: 'due_date',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

function buildWhere({ status, priority, assignee, project, keyword }) {
  const conditions = [];
  const params = {};

  if (status) {
    conditions.push('status = @status');
    params.status = status;
  }
  if (priority) {
    conditions.push('priority = @priority');
    params.priority = priority;
  }
  if (assignee) {
    conditions.push('normalize(assignee) = @assignee');
    params.assignee = normalizeText(assignee);
  }
  if (project) {
    conditions.push('normalize(project) = @project');
    params.project = normalizeText(project);
  }
  if (keyword) {
    conditions.push(
      '(instr(normalize(title), @keyword) > 0 OR instr(normalize(description), @keyword) > 0)'
    );
    params.keyword = normalizeText(keyword);
  }

  return {
    where: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

/** limit verilmezse eşleşen tüm görevler döner. */
function findAll({ sortBy = 'id', descending = false, page = 1, limit, ...filters } = {}) {
  const { where, params } = buildWhere(filters);
  const direction = descending ? 'DESC' : 'ASC';
  const orderBy = `${SORT_EXPRESSIONS[sortBy]} ${direction}, id ${direction}`;

  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM tasks ${where}`).get(params);

  // SQLite'ta LIMIT -1 "sınırsız" anlamına gelir.
  const tasks = db
    .prepare(`SELECT ${COLUMNS} FROM tasks ${where} ORDER BY ${orderBy} LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit: limit ?? -1, offset: limit ? (page - 1) * limit : 0 });

  return { tasks, total };
}

function findById(id) {
  return db.prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ?`).get(id);
}

function create(task) {
  const now = new Date().toISOString();
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO tasks
         (title, description, status, priority, assignee, project, due_date, created_at, updated_at)
       VALUES
         (@title, @description, @status, @priority, @assignee, @project, @dueDate, @now, @now)`
    )
    .run({ ...task, now });

  return findById(lastInsertRowid);
}

/** Görev yoksa undefined döner. */
function update(id, task) {
  db.prepare(
    `UPDATE tasks
     SET title = @title, description = @description, status = @status, priority = @priority,
         assignee = @assignee, project = @project, due_date = @dueDate, updated_at = @now
     WHERE id = @id`
  ).run({ ...task, id, now: new Date().toISOString() });

  return findById(id);
}

function remove(id) {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
}

module.exports = {
  SORT_FIELDS: Object.keys(SORT_EXPRESSIONS),
  findAll,
  findById,
  create,
  update,
  remove,
};
