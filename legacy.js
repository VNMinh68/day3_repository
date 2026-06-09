// order report module — facade (kept for backward compatibility).
//
// The implementation was split into focused modules under ./src, each with
// descriptive function names. This facade maps the original short public API
// names to the renamed functions so existing callers (require('./legacy'))
// keep working unchanged:
//   - data-access : getRowById, getTable, getOrderLines, getQueryCount
//   - format      : formatCurrency
//   - business    : calculateOrderTotal, validateOrder, getOrdersByStatus,
//                   getTopProductsByUnits, updateOrderStatus
//   - report      : generateMonthlyReport
//
// New code should require the ./src modules directly and use the clear names.

var da = require('./src/data-access');
var format = require('./src/format');
var business = require('./src/business');
var report = require('./src/report');

module.exports = {
  q: da.getRowById,
  qa: da.getTable,
  ql: da.getOrderLines,
  cnt: da.getQueryCount,
  fmt: format.formatCurrency,
  calc: business.calculateOrderTotal,
  chk: business.validateOrder,
  proc: report.generateMonthlyReport,
  getAll: business.getOrdersByStatus,
  top: business.getTopProductsByUnits,
  upd: business.updateOrderStatus
};
