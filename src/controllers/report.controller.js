const Report = require('../models/report.model');

const sendStatusCount = (status) => (req, res) => {
  res.json({ success: true, data: { status, count: Report.countByStatus(status) } });
};

function getSummary(req, res) {
  res.json({ success: true, data: Report.getSummary() });
}

module.exports = {
  getCompletedCount: sendStatusCount('completed'),
  getPendingCount: sendStatusCount('pending'),
  getSummary,
};
