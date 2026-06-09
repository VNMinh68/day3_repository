// Characterisation tests for legacy.js (Day 3 brownfield lab, Phase 2).
// These document the CURRENT behavior of the module before any refactor.
// They must pass on the original legacy.js and stay green through the split.

const m = require('../legacy');

// Helper: run a body with an order's status temporarily changed, then restore.
// upd() mutates the shared in-memory data, so mutating tests must clean up to
// keep the suite order-independent.
function withRestoredStatus(orderId, body) {
  const order = m.q('o', orderId);
  const original = order.s;
  try {
    body();
  } finally {
    order.s = original;
  }
}

describe('fmt — currency formatting', () => {
  test('adds $ prefix and 2 decimals', () => {
    expect(m.fmt(4.5)).toBe('$4.50');
  });
  test('inserts thousands separators', () => {
    expect(m.fmt(1234.5)).toBe('$1,234.50');
  });
  test('groups millions', () => {
    expect(m.fmt(1000000)).toBe('$1,000,000.00');
  });
  test('formats zero', () => {
    expect(m.fmt(0)).toBe('$0.00');
  });
  test('rounds to 2 decimals (carry over)', () => {
    expect(m.fmt(999.999)).toBe('$1,000.00');
  });
});

describe('calc — order total (discount + bulk + tax)', () => {
  test('tier B + bulk (>=500 units → +3%) + 8% tax, DONE order', () => {
    // 102x120 + 105x80 + 101x300 = 3340; tq=500 → d=0.05+0.03; *0.92; *1.08
    expect(m.calc(1002)).toBe(3318.62);
  });
  test('tier C (no base discount) + bulk + tax, OPEN order', () => {
    // 106x500 = 2875; tq=500 → d=0+0.03; *0.97; *1.08
    expect(m.calc(1005)).toBe(3011.85);
  });
  test('tier A, no bulk discount', () => {
    // 107x60 + 101x150 = 1785; tq=210; d=0.1; *0.9; *1.08
    expect(m.calc(1004)).toBe(1735.02);
  });
});

describe('chk — order validation', () => {
  test('valid order returns OK', () => {
    expect(m.chk(1005)).toBe('OK');
  });
  test('missing order', () => {
    expect(m.chk(9999)).toBe('NG: no order');
  });
  test('cancelled order', () => {
    expect(m.chk(1003)).toBe('NG: cancelled');
  });
});

describe('getAll — orders by status', () => {
  test('returns OPEN orders enriched with customer + unit totals', () => {
    const open = m.getAll('OPEN');
    expect(open).toHaveLength(3); // 1005, 1007, 1009
    const ids = open.map((o) => o.id).sort();
    expect(ids).toEqual([1005, 1007, 1009]);
    const o1007 = open.find((o) => o.id === 1007);
    expect(o1007).toEqual({
      id: 1007,
      date: '2026-02-21',
      customer: 'Can Tho Apparel',
      city: 'Can Tho',
      lines: 2,
      units: 320,
    });
  });
  test('unknown status returns empty array', () => {
    expect(m.getAll('NOPE')).toEqual([]);
  });
});

describe('top — top products by units (DONE orders only)', () => {
  test('top 3 by units sold', () => {
    expect(m.top(3)).toEqual([
      { name: 'T-Shirt Basic', units: 650 },
      { name: 'Polo Shirt', units: 270 },
      { name: 'Track Shorts', units: 130 },
    ]);
  });
});

describe('proc — monthly report', () => {
  test('February 2026 report (snapshot of current output)', () => {
    expect(m.proc('2026-02')).toMatchSnapshot();
  });
  test('excludes cancelled orders from totals (January has a CANCEL)', () => {
    const jan = m.proc('2026-01');
    expect(jan).toContain('** CANCELLED — excluded from totals **');
  });
});

describe('upd — status update + audit log', () => {
  test('rejects unknown order', () => {
    expect(m.upd(9999, 'DONE')).toBe('ERR|9999|no such order');
  });
  test('rejects invalid status value', () => {
    expect(m.upd(1005, 'BADX')).toBe('ERR|1005|bad status BADX');
  });
  test('rejects update of cancelled order', () => {
    expect(m.upd(1003, 'DONE')).toBe('ERR|1003|already cancelled');
  });
  test('rejects reopening a DONE order', () => {
    expect(m.upd(1001, 'OPEN')).toBe('ERR|1001|cannot reopen');
  });
  test('successful update returns audit log line', () => {
    withRestoredStatus(1005, () => {
      expect(m.upd(1005, 'DONE')).toBe('OK|1005|OPEN->DONE|Hue Trading');
    });
  });
});

describe('cnt — query counter', () => {
  test('increments on each data-access call', () => {
    const before = m.cnt();
    m.qa('o');
    expect(m.cnt()).toBeGreaterThan(before);
  });
});
