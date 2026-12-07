import type { Locale } from '../../../i18n/config';
const en = {
 eyebrow:'Inspect the calculation',heading:'See a shared metric become GoogleSQL.',
 lead:'This illustrative order model defines net order revenue as completed, non-test order amounts less recorded refunds. Change the grouping to inspect SQL compiled by DOSI; this preview does not run a BigQuery job.',
 modelTitle:'One reviewed definition',sourceLabel:'Example source',source:'demo-project.analytics.orders',
 ruleTitle:'What counts',rules:['Completed orders','Test orders excluded','Recorded refunds deducted'],
 requestTitle:'Choose the question',region:'By region',month:'By month',
 requests:{region:'Net order revenue by region · October–November 2026',month:'Net order revenue by month · October–November 2026'},
 sqlTitle:'Compiled GoogleSQL',modelDetails:'Inspect the full model',
 docs:'Check the DOSI BigQuery setup',demo:'Discuss your BigQuery use case',
};
export const BIGQUERY_PROOF:Record<Locale,typeof en>={en,zh:{
 eyebrow:'核查计算依据',heading:'看共享指标如何编译为 GoogleSQL。',
 lead:'这个虚构订单模型将净订单收入定义为已完成、非测试订单的金额减去已记录的退款。切换分组方式，查看 DOSI 编译的 SQL；这里不会运行 BigQuery 作业。',
 modelTitle:'一份已审核的定义',sourceLabel:'示例数据源',source:en.source,
 ruleTitle:'计算口径',rules:['只计入已完成订单','排除测试订单','扣除已记录的退款'],
 requestTitle:'选择分析问题',region:'按地区',month:'按月',
 requests:{region:'按地区查看净订单收入 · 2026 年 10—11 月',month:'按月查看净订单收入 · 2026 年 10—11 月'},
 sqlTitle:'编译后的 GoogleSQL',modelDetails:'查看完整语义模型',
 docs:'核对 DOSI BigQuery 配置',demo:'讨论你的 BigQuery 使用场景',
}};
