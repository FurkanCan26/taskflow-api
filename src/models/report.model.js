const db = require('../db/connection');
const { STATUSES, PRIORITIES } = require('../config/constants');

function countByStatus(status) {
  return db.prepare('SELECT COUNT(*) AS count FROM tasks WHERE status = ?').get(status).count;
}

/** Hiç görevi olmayan değerler de sonuçta 0 olarak yer alır. */
function countGroupedBy(column, values) {
  const rows = db
    .prepare(`SELECT ${column} AS value, COUNT(*) AS count FROM tasks GROUP BY ${column}`)
    .all();
  const counts = Object.fromEntries(values.map((value) => [value, 0]));
  for (const { value, count } of rows) counts[value] = count;
  return counts;
}

function getSummary() {
  const byStatus = countGroupedBy('status', STATUSES);
  const byPriority = countGroupedBy('priority', PRIORITIES);
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);

  const byAssignee = db
    .prepare(
      `SELECT MIN(assignee) AS assignee, COUNT(*) AS total, SUM(status = 'completed') AS completed
       FROM tasks
       GROUP BY normalize(assignee)
       ORDER BY total DESC, normalize(assignee)`
    )
    .all();

  const { overdue } = db
    .prepare(
      `SELECT COUNT(*) AS overdue FROM tasks
       WHERE status <> 'completed' AND due_date < date('now', 'localtime')`
    )
    .get();

  return {
    total,
    completionRate: total === 0 ? 0 : Math.round((byStatus.completed / total) * 100),
    overdue,
    byStatus,
    byPriority,
    byAssignee,
  };
}

module.exports = { countByStatus, getSummary };
