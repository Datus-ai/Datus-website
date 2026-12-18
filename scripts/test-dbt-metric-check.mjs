import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import JSZip from 'jszip';

const results = JSON.parse(await readFile('src/pages/integrations/dbt/results.json', 'utf8'));
const archive = await JSZip.loadAsync(
  await readFile('src/public/examples/dbt-metricflow/dbt-metric-check.zip'),
  { checkCRC32: true },
);
const reference = name => archive.file('dbt-metric-check/reference/' + name).async('string');

test('the chart uses MetricFlow and DOSI results and SQL from the download', async () => {
  const [header, ...rows] = (await reference('reference.csv')).trim().split(/\r?\n/);
  assert.equal(header, 'order_id__billing_region,net_sales');
  assert.deepEqual(results.reference, Object.fromEntries(rows.map(row => {
    const [region, sales] = row.split(',');
    return [region, Number(sales)];
  })));
  for (const group of ['billing', 'shipping']) {
    const field = group + '_region';
    const query = JSON.parse(await reference(field + '.json'));
    assert.equal(results[group].sql, query.sql);
    assert.ok(query.sql.includes('orders.' + field));
    assert.deepEqual(results[group].sales, Object.fromEntries(
      query.rows.map(row => [row[field], row.net_sales]),
    ));
  }
});

test('grouping by shipping region moves $80 west without changing the total', () => {
  const { billing, shipping, reference } = results;
  assert.deepEqual(billing.sales, reference);
  assert.equal(reference.East + reference.West, 900);
  assert.equal(shipping.sales.East, reference.East - 80);
  assert.equal(shipping.sales.West, reference.West + 80);
});
