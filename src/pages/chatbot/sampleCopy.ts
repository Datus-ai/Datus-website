import type { Locale } from '../../i18n/config';
import { lucas, percent, premier, rule, usd } from './sample';

const limit = percent(rule.maximum_order_return_rate);
const margin = usd(rule.minimum_margin_usd);
const orders = rule.minimum_orders;
const orderRate = percent(lucas.returned_orders / lucas.orders);
const unitRate = percent(lucas.returned_units / lucas.delivered_units);

interface SampleCopy {
  source: string;
  prompts: [string, string, string];
  questions: [string, string, string];
  answers: [string, string, string];
  columns: string[];
  comparison: string[];
  orderBasis: string;
  unitBasis: string;
  yes: string;
  no: string;
  rule: string;
  ask: string;
  sql: string;
  explain: string;
  download: string;
  close: string;
}

export const sampleCopy: Record<Locale, SampleCopy> = {
  en: {
    source: 'Northstar · Sample data',
    prompts: ['Who qualifies?', 'Why not Lucas?', 'What if we count items?'],
    questions: [
      'Which customers qualify for Premier status?',
      'Lucas has a higher margin than Daniel. Why is he missing?',
      'Would Lucas qualify if we counted returned items instead?',
    ],
    answers: [
      `${premier.length} customers qualify. Each meets all three Premier criteria.`,
      `Lucas meets the margin and order minimums, but ${lucas.returned_orders} of his ${lucas.orders} orders had returns. That puts him over the ${limit} limit.`,
      `Yes. Only ${unitRate} of his items came back. That would change his status, so keep the order-based rule for the official list.`,
    ],
    columns: ['Customer', 'Margin', 'Orders', 'Return rate'],
    comparison: ['Lucas Martin', 'Returned', 'Rate', 'Qualifies?'],
    orderBasis: 'Orders · current',
    unitBasis: 'Items · what if',
    yes: 'Yes',
    no: 'No',
    rule: `Premier requires ${margin} or more in margin, at least ${orders} delivered orders and an order return rate of ${limit} or less.`,
    ask: 'Try a question',
    sql: 'View SQL',
    explain: `Run this SQL in DuckDB using the eight sample customer totals below. Compare premier (by order) with what_if_units (by item).`,
    download: 'Download SQL',
    close: 'Close SQL',
  },
  zh: {
    source: 'Northstar · 示例数据',
    prompts: ['谁符合条件？', '为什么没有 Lucas？', '按件数算呢？'],
    questions: [
      '哪些客户符合 Premier 会员条件？',
      'Lucas 的贡献利润比 Daniel 高，为什么没入选？',
      '如果按退货件数计算退货率，Lucas 能入选吗？',
    ],
    answers: [
      `有 ${premier.length} 位客户同时满足 Premier 会员的三项条件。`,
      `Lucas 的贡献利润和订单量都达标。但 ${lucas.orders} 笔订单中有 ${lucas.returned_orders} 笔发生退货，订单退货率为 ${orderRate}，超过了 ${limit} 的上限。`,
      `按件数算，退货率只有 ${unitRate}，Lucas 可以入选。这是一次假设分析，正式名单仍按订单退货率计算。`,
    ],
    columns: ['客户', '贡献利润', '订单数', '退货率'],
    comparison: ['Lucas Martin', '退货占比', '退货率', '符合条件'],
    orderBasis: '按订单（现行）',
    unitBasis: '按件数（假设）',
    yes: '是',
    no: '否',
    rule: `Premier 会员条件为贡献利润至少 ${margin}，已交付订单不少于 ${orders} 笔，订单退货率不超过 ${limit}。`,
    ask: '选择问题',
    sql: '查看 SQL',
    explain: '在 DuckDB 中运行这段示例 SQL，可复核 8 位客户的汇总数据。premier 列按订单计算，what_if_units 列展示按件数计算的假设结果。',
    download: '下载 SQL',
    close: '关闭 SQL',
  },
};
