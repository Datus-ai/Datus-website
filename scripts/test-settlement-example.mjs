import assert from 'node:assert/strict';
import test from 'node:test';
import { SETTLEMENT_MERCHANTS, settlementFor, settlementPortfolio } from '../src/pages/solutions/financial-services-analytics/settlement-example.mjs';

test('Harbor expected settlement and November cutoff reconcile to the displayed inputs', () => {
  const result = settlementFor(SETTLEMENT_MERCHANTS[0]);
  assert.equal(result.expected, 9300000);
  assert.equal(result.paid, 9000000);
  assert.equal(result.difference, 300000);
  assert.equal(result.linkedPending, 300000);
  assert.equal(result.unexplained, 0);
  assert.deepEqual(result.pendingBatches.map(batch => batch.id), ['B-732']);
});

test('the later cutoff changes settled payouts without changing November inputs', () => {
  const result = settlementFor(SETTLEMENT_MERCHANTS[0], '2026-12-01');
  assert.equal(result.expected, 9300000);
  assert.equal(result.paid, 9300000);
  assert.equal(result.difference, 0);
  assert.equal(result.pendingBatches.length, 0);
});

test('USD and EUR portfolios remain separate', () => {
  const usd = settlementPortfolio('USD'), eur = settlementPortfolio('EUR');
  assert.deepEqual(usd.rows.map(row => row.merchant.id), ['HBR', 'NLT']);
  assert.equal(usd.expected, 13900000);
  assert.equal(usd.paid, 13500000);
  assert.equal(usd.difference, 400000);
  assert.equal(usd.linkedPending, 300000);
  assert.equal(usd.unexplained, 100000);
  assert.deepEqual(eur.rows.map(row => row.merchant.id), ['CNL']);
  assert.equal(eur.expected, 3820000);
  assert.equal(eur.paid, 3820000);
  assert.equal(eur.difference, 0);
  assert.throws(() => settlementPortfolio('ALL'), RangeError);
});

test('a difference without a linked pending batch remains visible', () => {
  const result = settlementFor(SETTLEMENT_MERCHANTS[1]);
  assert.equal(result.difference, 100000);
  assert.equal(result.pending, 0);
  assert.equal(result.unexplained, 100000);
});

test('a scheduled date alone cannot count a payout as settled', () => {
  const merchant = { ...SETTLEMENT_MERCHANTS[0], payouts: [{ id: 'TEST', amount: 9300000, scheduledFor: '2026-11-29', settledAt: '2026-12-01' }] };
  const result = settlementFor(merchant, '2026-11-30');
  assert.equal(result.paid, 0);
  assert.equal(result.difference, 9300000);
});

test('signed adjustments and overpayments are not silently clamped away', () => {
  const merchant = { captured: 1000, refunds: 0, disputes: 0, fees: 50, adjustments: -10, payouts: [{ id: 'TEST', amount: 1000, scheduledFor: '2026-11-30', settledAt: '2026-11-30' }] };
  const result = settlementFor(merchant);
  assert.equal(result.expected, 940);
  assert.equal(result.difference, -60);
  assert.equal(result.linkedPending, 0);
  assert.equal(result.unexplained, -60);
});
