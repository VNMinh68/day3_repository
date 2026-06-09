// Business logic — order totals, validation, status views, status updates.
// Depends on the data access layer. Behavior preserved verbatim from legacy.js.

var da = require('./data-access');
var getRowById = da.getRowById;
var getTable = da.getTable;
var getOrderLines = da.getOrderLines;

// Total for one order. Applies the customer tier discount, an extra 3% bulk
// discount for >=500 units, and 8% tax (skipped for cancelled orders).
function calculateOrderTotal(orderId) {
  var lines = getOrderLines(orderId);
  var total = 0;
  var totalQty = 0;
  for (var i = 0; i < lines.length; i++) {
    var product = getRowById('p', lines[i].pid); // get price
    total = total + product.pr * lines[i].q;
    totalQty = totalQty + lines[i].q;
  }
  var order = getRowById('o', orderId);
  var customer = getRowById('c', order.cid);
  var discount = customer.d;
  if (totalQty >= 500) {
    discount = discount + 0.03;
  }
  total = total - total * discount;
  // tax 8% but not for cancelled obviously
  if (order.s != 'CANCEL') {
    total = total * 1.08;
  }
  return Math.round(total * 100) / 100;
}

// Validate an order. Returns 'OK' or an 'NG: <reason>' string.
function validateOrder(orderId) {
  var order = getRowById('o', orderId);
  if (order == null) {
    return 'NG: no order';
  }
  if (order.s == 'CANCEL') {
    return 'NG: cancelled';
  }
  var lines = getOrderLines(orderId);
  if (lines.length == 0) {
    return 'NG: empty';
  }
  for (var i = 0; i < lines.length; i++) {
    var product = getRowById('p', lines[i].pid);
    if (product == null) {
      return 'NG: bad product ' + lines[i].pid;
    }
    if (lines[i].q <= 0) {
      return 'NG: bad qty';
    }
    if (lines[i].q > product.st) {
      return 'NG: not enough stock for ' + product.n;
    }
  }
  return 'OK';
}

// Orders matching a status, enriched with customer name/city and unit totals.
function getOrdersByStatus(status) {
  var orders = getTable('o');
  var result = [];
  for (var i = 0; i < orders.length; i++) {
    if (orders[i].s == status) {
      var customer = getRowById('c', orders[i].cid); // yes again
      var lines = getOrderLines(orders[i].id);
      var totalQty = 0;
      for (var j = 0; j < lines.length; j++) {
        totalQty = totalQty + lines[j].q;
      }
      result.push({
        id: orders[i].id,
        date: orders[i].dt,
        customer: customer.n,
        city: customer.ct,
        lines: lines.length,
        units: totalQty
      });
    }
  }
  return result;
}

// Top N products by units sold, counting DONE orders only.
function getTopProductsByUnits(limit) {
  var orders = getTable('o');
  var unitsByProduct = {};
  for (var i = 0; i < orders.length; i++) {
    if (orders[i].s != 'DONE') {
      continue;
    }
    var lines = getOrderLines(orders[i].id);
    for (var j = 0; j < lines.length; j++) {
      var product = getRowById('p', lines[j].pid); // fetch every time, cache is for cowards
      if (unitsByProduct[product.n] == undefined) {
        unitsByProduct[product.n] = 0;
      }
      unitsByProduct[product.n] = unitsByProduct[product.n] + lines[j].q;
    }
  }
  var ranked = [];
  for (var name in unitsByProduct) {
    ranked.push({ name: name, units: unitsByProduct[name] });
  }
  ranked.sort(function (a, b) {
    return b.units - a.units;
  });
  var result = [];
  for (var i = 0; i < ranked.length && i < limit; i++) {
    result.push(ranked[i]);
  }
  return result;
}

// Update an order's status. Returns an audit log line (dat said keep the format).
function updateOrderStatus(orderId, newStatus) {
  var order = getRowById('o', orderId);
  if (order == null) {
    return 'ERR|' + orderId + '|no such order';
  }
  if (newStatus != 'OPEN' && newStatus != 'DONE' && newStatus != 'CANCEL') {
    return 'ERR|' + orderId + '|bad status ' + newStatus;
  }
  if (order.s == 'CANCEL') {
    return 'ERR|' + orderId + '|already cancelled';
  }
  if (order.s == 'DONE' && newStatus == 'OPEN') {
    return 'ERR|' + orderId + '|cannot reopen';
  }
  var previousStatus = order.s;
  order.s = newStatus;
  var customer = getRowById('c', order.cid);
  return 'OK|' + orderId + '|' + previousStatus + '->' + newStatus + '|' + customer.n;
}

module.exports = {
  calculateOrderTotal: calculateOrderTotal,
  validateOrder: validateOrder,
  getOrdersByStatus: getOrdersByStatus,
  getTopProductsByUnits: getTopProductsByUnits,
  updateOrderStatus: updateOrderStatus
};
