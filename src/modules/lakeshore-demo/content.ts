import type { Locale } from '../../i18n/config';

export const VIDEOS = {
  walkthrough: { id: 'EKxfBesrjD4', duration: '4:01', template: '/templates/retail-dashboard/' },
  dashboard: { id: 'Ai9_tjreEMA', duration: '0:55', template: '/templates/retail-dashboard/' },
  inventory: { id: 'tjQnKKJyzSA', duration: '1:22', template: '/templates/retail-inventory-analysis/' },
};

export type DemoName = keyof typeof VIDEOS;
type DemoCopy = { title: string; description: string; link: string };

export const DEMO_COPY: Record<Locale, Record<DemoName, DemoCopy>> = {
  en: {
    walkthrough: {
      title: 'Where did the 48.07% gross margin come from?',
      description: 'Trace the calculation in Datus Studio and see how agents reuse the same definition. Then follow a stock investigation at Seattle Market as DOSI translates a question about inventory into SQL for DuckDB.',
      link: 'Explore the retail dashboard',
    },
    dashboard: {
      title: 'From gross margin to a stock shortfall',
      description: 'How does the dashboard calculate a 48.07% gross margin? Which item at Seattle Market is 12 units below safety stock? See how DOSI uses a shared metric definition and the relationships between stores, products and inventory to answer both questions.',
      link: 'Explore the retail dashboard',
    },
    inventory: {
      title: 'Which freezer held the ice cream?',
      description: 'One of two freezers at Seattle Market ran warm. Were the eight units of vanilla ice cream at risk? See how DOSI links the alert and inventory to the store, and why the manager still needs the storage log.',
      link: 'Explore the inventory report',
    },
  },
  zh: {
    walkthrough: {
      title: '48.07% 的毛利率是怎么算出来的？',
      description: '在 Datus Studio 中追溯毛利率的计算过程，看不同的 Agent 如何复用同一项指标。接着跟随团队调查 Seattle Market 的库存短缺，了解 DOSI 如何根据语义模型生成 SQL，交给 DuckDB 执行。',
      link: '体验零售看板',
    },
    dashboard: {
      title: '从毛利率看板到门店缺货调查',
      description: '看板上 48.07% 的毛利率是怎么定义的？Seattle Market 的哪款商品比安全库存少了 12 件？看 DOSI 如何借助语义模型中的指标定义，以及本体中商品、门店和库存之间的关系，回答这两个问题。',
      link: '体验零售看板',
    },
    inventory: {
      title: '这批冰淇淋放在哪台冰柜里？',
      description: 'Seattle Market 有 8 件香草冰淇淋和两台冰柜，其中一台触发了温度告警。DOSI 沿着本体中的关系，查到库存和告警都属于这家门店。要判断这批货是否受影响，店长还需要核对存放记录。',
      link: '查看库存调查报告',
    },
  },
};
