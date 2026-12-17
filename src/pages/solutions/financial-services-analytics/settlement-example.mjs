/** Fictional monthly input totals, in integer minor currency units. */
export const SETTLEMENT_PERIOD = Object.freeze({ start: '2026-11-01', end: '2026-11-30', cutoff: '2026-11-30', laterCutoff: '2026-12-01' });
export const SETTLEMENT_CURRENCIES = Object.freeze(['USD', 'EUR']);
export const SETTLEMENT_MERCHANTS = Object.freeze([
  { id: 'HBR', name: 'Harbor Retail', currency: 'USD', captured: 10000000, refunds: 400000, disputes: 100000, fees: 250000, adjustments: 50000,
    payouts: [
      { id: 'B-731', amount: 9000000, scheduledFor: '2026-11-30', settledAt: '2026-11-30' },
      { id: 'B-732', amount: 300000, scheduledFor: '2026-12-01', settledAt: '2026-12-01' },
    ] },
  { id: 'NLT', name: 'Northline Travel', currency: 'USD', captured: 5000000, refunds: 200000, disputes: 50000, fees: 150000, adjustments: 0,
    payouts: [{ id: 'B-811', amount: 4500000, scheduledFor: '2026-11-30', settledAt: '2026-11-30' }] },
  { id: 'CNL', name: 'Canal Market', currency: 'EUR', captured: 4000000, refunds: 100000, disputes: 0, fees: 80000, adjustments: 0,
    payouts: [{ id: 'B-921', amount: 3820000, scheduledFor: '2026-11-30', settledAt: '2026-11-30' }] },
]);

export function settlementFor(merchant, cutoff = SETTLEMENT_PERIOD.cutoff) {
  const expected = merchant.captured - merchant.refunds - merchant.disputes - merchant.fees + merchant.adjustments;
  const paid = merchant.payouts.filter(batch => batch.settledAt && batch.settledAt <= cutoff).reduce((sum, batch) => sum + batch.amount, 0);
  const pendingBatches = merchant.payouts.filter(batch => !batch.settledAt || batch.settledAt > cutoff);
  const pending = pendingBatches.reduce((sum, batch) => sum + batch.amount, 0);
  const difference = expected - paid;
  const linkedPending = Math.min(Math.max(difference, 0), pending);
  return { merchant, cutoff, expected, paid, difference, pending, linkedPending, unexplained: difference - linkedPending, pendingBatches };
}

/** Currency is a mandatory scope: totals never combine USD and EUR. */
export function settlementPortfolio(currency, cutoff = SETTLEMENT_PERIOD.cutoff) {
  if (!SETTLEMENT_CURRENCIES.includes(currency)) throw new RangeError('Unsupported example currency');
  const rows = SETTLEMENT_MERCHANTS.filter(merchant => merchant.currency === currency).map(merchant => settlementFor(merchant, cutoff));
  const sum = key => rows.reduce((total, row) => total + row[key], 0);
  return { currency, cutoff, rows, expected: sum('expected'), paid: sum('paid'), difference: sum('difference'), linkedPending: sum('linkedPending'), unexplained: sum('unexplained') };
}
