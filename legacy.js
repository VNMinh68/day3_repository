// order report module — facade (kept for backward compatibility).
//
// The implementation was split into focused modules under ./src:
//   - data-access : D, q, qa, ql, cnt   (in-memory tables + lookups)
//   - format      : fmt                 (currency formatting)
//   - business    : calc, chk, getAll, top, upd
//   - report      : proc                (monthly report)
//
// This file re-exports the same 11-function public API so existing callers
// (require('./legacy')) keep working unchanged.

var da = require('./src/data-access');
var format = require('./src/format');
var business = require('./src/business');
var report = require('./src/report');

module.exports = {
  q: da.q,
  qa: da.qa,
  ql: da.ql,
  cnt: da.cnt,
  fmt: format.fmt,
  calc: business.calc,
  chk: business.chk,
  proc: report.proc,
  getAll: business.getAll,
  top: business.top,
  upd: business.upd
};
