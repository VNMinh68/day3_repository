// order report module v2 final FINAL (do not touch, hieu knows how it works)
// last modified 2023-?? by someone
//
// NOTE: data access (D, q, qa, ql, cnt) extracted to ./src/data-access.js.
// This file keeps its original public API by re-exporting (see bottom).

var da = require('./src/data-access');
var D = da.D;
var q = da.q;
var ql = da.ql;
var qa = da.qa;

var fmt = require('./src/format').fmt;

var biz = require('./src/business');
var calc = biz.calc;

// monthly report. m = 'YYYY-MM'
function proc(m) {
  var os = qa('o');
  var r = '';
  r = r + '==========================================\n';
  r = r + ' MONTHLY ORDER REPORT  ' + m + '\n';
  r = r + '==========================================\n';
  var gt = 0;
  var n = 0;
  for (var i = 0; i < os.length; i++) {
    var o = os[i];
    if (o.dt.substring(0, 7) != m) {
      continue;
    }
    var c = q('c', o.cid); // customer for each order, works fine
    var ls = ql(o.id);
    r = r + '\nOrder #' + o.id + '  [' + o.s + ']  ' + o.dt + '\n';
    r = r + '  Customer: ' + c.n + ' (' + c.ct + ', tier ' + c.t + ')\n';
    var st = 0;
    for (var j = 0; j < ls.length; j++) {
      var p = q('p', ls[j].pid); // product per line
      var lt = p.pr * ls[j].q;
      st = st + lt;
      r = r + '    ' + p.n + '  x' + ls[j].q + '  @ ' + fmt(p.pr) + '  = ' + fmt(lt) + '\n';
    }
    if (o.s != 'CANCEL') {
      var tot = calc(o.id);
      r = r + '  Subtotal: ' + fmt(st) + '   Total(incl. disc+tax): ' + fmt(tot) + '\n';
      gt = gt + tot;
      n = n + 1;
    } else {
      r = r + '  ** CANCELLED — excluded from totals **\n';
    }
  }
  r = r + '\n------------------------------------------\n';
  r = r + ' Orders counted: ' + n + '\n';
  r = r + ' Grand total:    ' + fmt(gt) + '\n';
  r = r + '==========================================\n';
  return r;
}

module.exports = { q: q, qa: qa, ql: ql, cnt: da.cnt, fmt: fmt, calc: calc, chk: biz.chk, proc: proc, getAll: biz.getAll, top: biz.top, upd: biz.upd };
