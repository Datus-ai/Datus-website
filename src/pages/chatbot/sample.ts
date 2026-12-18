import { NORTHSTAR_REPORT } from '../../content/northstarReport';

export const rule = NORTHSTAR_REPORT.policy.A;
export const premier = NORTHSTAR_REPORT.customers.filter(c => c.premier_a);
export const lucas = NORTHSTAR_REPORT.customers.find(c => c.full_name === 'Lucas Martin')!;
export const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;
export const usd = (value: number) => '$' + value.toLocaleString('en-US', {
  minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2,
});

// A standalone check of the recorded customer summaries, not the warehouse query.
const rows = NORTHSTAR_REPORT.customers.map(c =>
  `    ('${c.full_name.replaceAll("'", "''")}', ${c.margin ?? 'NULL'}, ${c.orders}, ${c.returned_orders}, ${c.delivered_units}, ${c.returned_units})`
);

export const exampleSql = `WITH sample(customer, margin_usd, orders,
            returned_orders, units, returned_units) AS (
  VALUES
${rows.join(',\n')}
), rates AS (
  SELECT *,
    returned_orders * 1.0 / NULLIF(orders, 0) AS order_rate,
    returned_units * 1.0 / NULLIF(units, 0) AS unit_rate,
    margin_usd >= ${rule.minimum_margin_usd} AND orders >= ${rule.minimum_orders} AS eligible
  FROM sample
)
SELECT customer, margin_usd, orders, order_rate, unit_rate,
  COALESCE(eligible AND order_rate <= ${rule.maximum_order_return_rate}, FALSE) AS premier,
  COALESCE(eligible AND unit_rate <= ${rule.maximum_order_return_rate}, FALSE) AS what_if_units
FROM rates
ORDER BY margin_usd DESC NULLS LAST;`;
