// Report module — the monthly order report.
// Depends on data access, business logic (calculateOrderTotal), and formatting.
// Behavior preserved verbatim from legacy.js.

var da = require('./data-access');
var getRowById = da.getRowById;
var getTable = da.getTable;
var getOrderLines = da.getOrderLines;

var calculateOrderTotal = require('./business').calculateOrderTotal;
var formatCurrency = require('./format').formatCurrency;

// Build the monthly order report for month = 'YYYY-MM'. Returns a printable string.
function generateMonthlyReport(month) {
  var orders = getTable('o');
  var output = '';
  output = output + '==========================================\n';
  output = output + ' MONTHLY ORDER REPORT  ' + month + '\n';
  output = output + '==========================================\n';
  var grandTotal = 0;
  var countedOrders = 0;
  for (var i = 0; i < orders.length; i++) {
    var order = orders[i];
    if (order.dt.substring(0, 7) != month) {
      continue;
    }
    var customer = getRowById('c', order.cid); // customer for each order, works fine
    var lines = getOrderLines(order.id);
    output = output + '\nOrder #' + order.id + '  [' + order.s + ']  ' + order.dt + '\n';
    output = output + '  Customer: ' + customer.n + ' (' + customer.ct + ', tier ' + customer.t + ')\n';
    var subtotal = 0;
    for (var j = 0; j < lines.length; j++) {
      var product = getRowById('p', lines[j].pid); // product per line
      var lineTotal = product.pr * lines[j].q;
      subtotal = subtotal + lineTotal;
      output = output + '    ' + product.n + '  x' + lines[j].q + '  @ ' + formatCurrency(product.pr) + '  = ' + formatCurrency(lineTotal) + '\n';
    }
    if (order.s != 'CANCEL') {
      var orderTotal = calculateOrderTotal(order.id);
      output = output + '  Subtotal: ' + formatCurrency(subtotal) + '   Total(incl. disc+tax): ' + formatCurrency(orderTotal) + '\n';
      grandTotal = grandTotal + orderTotal;
      countedOrders = countedOrders + 1;
    } else {
      output = output + '  ** CANCELLED — excluded from totals **\n';
    }
  }
  output = output + '\n------------------------------------------\n';
  output = output + ' Orders counted: ' + countedOrders + '\n';
  output = output + ' Grand total:    ' + formatCurrency(grandTotal) + '\n';
  output = output + '==========================================\n';
  return output;
}

module.exports = { generateMonthlyReport: generateMonthlyReport };
