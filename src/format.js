// Formatting helpers. No dependencies.
// Behavior preserved verbatim from the original legacy.js.

// Format a number as US currency with thousands separators. accounting wants commas.
function formatCurrency(amount) {
  var fixed = (Math.round(amount * 100) / 100).toFixed(2);
  var parts = fixed.split('.');
  var grouped = '';
  var digitCount = 0;
  for (var i = parts[0].length - 1; i >= 0; i--) {
    grouped = parts[0][i] + grouped;
    digitCount++;
    if (digitCount % 3 == 0 && i > 0) {
      grouped = ',' + grouped;
    }
  }
  return '$' + grouped + '.' + parts[1];
}

module.exports = { formatCurrency: formatCurrency };
