import assert from 'node:assert/strict';
import test from 'node:test';
import { DELIVERY_ORDERS, deliverySnapshot, deliveryStatus } from '../src/pages/solutions/manufacturing-analytics/delivery-example.mjs';

test('original-promise example has ten due orders, six on time and four distinct exceptions', () => {
  const result = deliverySnapshot();
  assert.equal(result.due, 10);
  assert.equal(result.onTime, 6);
  assert.equal(result.late, 2);
  assert.equal(result.overdue, 2);
  assert.equal(result.rate, .6);
  assert.deepEqual(result.exceptions.map(order => order.id), ['M-1043', 'M-1046', 'M-1048', 'M-1050']);
  assert.equal(result.onTime + result.late + result.overdue, result.due);
});

test('the revised definition reclassifies one order without changing the population', () => {
  const original = deliverySnapshot(), revised = deliverySnapshot('revised');
  assert.deepEqual(revised.orders.map(order => order.id), original.orders.map(order => order.id));
  assert.equal(revised.onTime, 7);
  assert.equal(revised.rate, .7);
  assert.equal(revised.late, 1);
  assert.equal(revised.overdue, 2);
  const order = DELIVERY_ORDERS.find(item => item.id === 'M-1043');
  assert.equal(deliveryStatus(order), 'late');
  assert.equal(deliveryStatus(order, 'revised'), 'onTime');
});

test('cancelled and future-due orders do not inflate the denominator', () => {
  const ids = deliverySnapshot().orders.map(order => order.id);
  assert(!ids.includes('M-1051'));
  assert(!ids.includes('M-1052'));
  assert.equal(deliveryStatus(DELIVERY_ORDERS.find(item => item.id === 'M-1051')), 'cancelled');
});

test('line counts reconcile to the headline and contain the expected exceptions', () => {
  assert.deepEqual(deliverySnapshot().lines, [
    { line: 'A', due: 5, onTime: 5 },
    { line: 'B', due: 3, onTime: 1 },
    { line: 'C', due: 2, onTime: 0 },
  ]);
  const revised = deliverySnapshot('revised');
  assert.equal(revised.lines.reduce((sum, row) => sum + row.onTime, 0), 7);
  assert.equal(revised.lines.reduce((sum, row) => sum + row.due, 0), 10);
});

test('a future shipment cannot count as completed at the historical cutoff', () => {
  const order = { original: '2026-11-28', revised: null, shipped: '2026-11-30', cancelled: false };
  assert.equal(deliveryStatus(order), 'overdue');
});
