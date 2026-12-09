/** Fictional, fixed snapshot for the website illustration; not customer data. */
export const DELIVERY_WEEK = Object.freeze({ start: '2026-11-23', end: '2026-11-29', cutoff: '2026-11-29' });

export const DELIVERY_ORDERS = Object.freeze([
  { id: 'M-1041', line: 'A', original: '2026-11-23', revised: null, shipped: '2026-11-23', cancelled: false },
  { id: 'M-1042', line: 'A', original: '2026-11-24', revised: null, shipped: '2026-11-24', cancelled: false },
  { id: 'M-1043', line: 'B', original: '2026-11-25', revised: '2026-11-27', shipped: '2026-11-27', cancelled: false },
  { id: 'M-1044', line: 'A', original: '2026-11-25', revised: null, shipped: '2026-11-25', cancelled: false },
  { id: 'M-1045', line: 'B', original: '2026-11-26', revised: null, shipped: '2026-11-26', cancelled: false },
  { id: 'M-1046', line: 'C', original: '2026-11-27', revised: null, shipped: '2026-11-28', cancelled: false },
  { id: 'M-1047', line: 'A', original: '2026-11-28', revised: null, shipped: '2026-11-27', cancelled: false },
  { id: 'M-1048', line: 'B', original: '2026-11-28', revised: null, shipped: null, cancelled: false },
  { id: 'M-1049', line: 'A', original: '2026-11-29', revised: null, shipped: '2026-11-29', cancelled: false },
  { id: 'M-1050', line: 'C', original: '2026-11-27', revised: null, shipped: null, cancelled: false },
  { id: 'M-1051', line: 'A', original: '2026-11-26', revised: null, shipped: null, cancelled: true },
  { id: 'M-1052', line: 'B', original: '2026-12-01', revised: null, shipped: null, cancelled: false },
]);

export function promiseDate(order, basis = 'original') {
  return basis === 'revised' ? order.revised || order.original : order.original;
}

export function deliveryStatus(order, basis = 'original') {
  if (order.cancelled) return 'cancelled';
  if (!order.shipped || order.shipped > DELIVERY_WEEK.cutoff) {
    return promiseDate(order, basis) <= DELIVERY_WEEK.cutoff ? 'overdue' : 'pending';
  }
  return order.shipped <= promiseDate(order, basis) ? 'onTime' : 'late';
}

/** Keep the original due-week cohort fixed when comparing the two definitions. */
export function deliverySnapshot(basis = 'original') {
  const orders = DELIVERY_ORDERS.filter(order => !order.cancelled && order.original >= DELIVERY_WEEK.start && order.original <= DELIVERY_WEEK.end);
  const onTime = orders.filter(order => deliveryStatus(order, basis) === 'onTime').length;
  const late = orders.filter(order => deliveryStatus(order, basis) === 'late').length;
  const overdue = orders.filter(order => deliveryStatus(order, basis) === 'overdue').length;
  return {
    orders, due: orders.length, onTime, late, overdue, rate: onTime / orders.length,
    exceptions: orders.filter(order => ['late', 'overdue'].includes(deliveryStatus(order, basis))),
    lines: ['A', 'B', 'C'].map(line => {
      const group = orders.filter(order => order.line === line);
      return { line, due: group.length, onTime: group.filter(order => deliveryStatus(order, basis) === 'onTime').length };
    }),
  };
}
