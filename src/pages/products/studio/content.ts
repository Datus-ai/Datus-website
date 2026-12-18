import type { Locale } from "../../../i18n/config";

interface StudioCopy {
  hero: { title: string; lead: string; sample: string };
  flight: {
    label: string; question: string; choose: string; unit: string; origin: string; destination: string;
    departures: string; arrivals: string; explanation: string; try: string;
  };
  start: {
    label: string; heading: string; open: string; project: string; check: string;
    promptLabel: string; prompt: string; copy: string; copied: string; manual: string;
    launch: string; note: string; ontology: string;
  };
  workspace: {
    label: string; title: string; lead: string; steps: string[]; evidence: string[]; semantic: string;
  };
  team: {
    label: string; title: string; lead: string;
    warehouse: string; access: string; enterprise: string; contact: string;
    start: string; support: string;
  };
}

export const studioPage: Record<Locale, StudioCopy> = {
  en: {
    hero: {
      title: "See how your data agent got the answer",
      lead: "Ask Datus Agent a business question. Datus Studio brings the definitions, SQL and results together in your browser so you can check the answer.",
      sample: "Start with sample data. No warehouse connection needed.",
    },
    flight: {
      label: "Illustrative data",
      question: "What was the average delay at Atlanta (ATL)?",
      choose: "Which flights should count?",
      departures: "Departures", arrivals: "Arrivals", unit: "min",
      origin: "ATL is the origin. Compare actual and scheduled departure times.",
      destination: "ATL is the destination. Compare actual and scheduled arrival times.",
      explanation: "Mean delay", try: "Try this question in Studio",
    },
    start: {
      label: "Sample project", heading: "Try the flight example in Studio",
      open: "Sign in to Studio and look for this project in your demo workspace.",
      project: "Business Ontology on Semantic Models",
      check: "Paste the question into the project chat. Check that the SQL uses the origin for departures and the destination for arrivals.",
      promptLabel: "Question for Datus Agent",
      prompt: "For Atlanta (ATL), compare average departure delay on outbound flights with average arrival delay on inbound flights. Show the flight counts, airport relationships and SQL for each calculation.",
      copy: "Copy question", copied: "Copied", manual: "Select the question above and copy it manually.",
      launch: "Open Studio", note: "The demo uses its own flight data, so your numbers may differ.",
      ontology: "How a business ontology works",
    },
    workspace: {
      label: "Workspace tour", title: "Check a revenue report from definition to result",
      lead: "A report groups order amounts by status. Before you share a number, find out whether it includes cancelled orders.",
      steps: [
        "Read the revenue definition in the project files.",
        "See which business rules the agent used.",
        "Check the grouping and filters in the SQL.",
        "Review completed and cancelled orders separately.",
      ],
      evidence: [
        "The project defines revenue as the sum of order amounts.",
        "The agent refers to business-rules.md when preparing the query.",
        "The query groups by status and includes cancelled orders.",
        "Completed orders total 350. The 100 in cancelled orders appears separately.",
      ],
      semantic: "Explore reusable metrics",
    },
    team: {
      label: "For data teams", title: "Bring a question from your own dashboard",
      lead: "In a demo, walk through a metric your team already uses. Compare the agent’s SQL with a trusted report and discuss who should have access.",
      warehouse: "Supported databases", access: "Data access and security", enterprise: "Private deployment and BYOC", contact: "Discuss deployment",
      start: "Prefer to explore on your own?", support: "Join Slack",
    },
  },
  zh: {
    hero: {
      title: "和 Agent 一起分析数据",
      lead: "在 Datus Studio 里向 Agent 提问。把业务定义、SQL 和分析结果放在一起，直接在浏览器里核对答案是怎么算出来的。",
      sample: "可先用示例数据体验，无需连接自己的数仓。",
    },
    flight: {
      label: "模拟数据",
      question: "亚特兰大机场（ATL）的航班平均延误多久？",
      choose: "选择要统计的航班",
      departures: "出发航班", arrivals: "到达航班", unit: "分钟",
      origin: "ATL 是出发地，比较实际与计划出发时间。",
      destination: "ATL 是目的地，比较实际与计划到达时间。",
      explanation: "平均延误", try: "在 Studio 里试试这个问题",
    },
    start: {
      label: "示例项目", heading: "用航班示例核对两种统计口径",
      open: "登录 Studio，在演示工作空间中找到这个项目。",
      project: "语义模型之上的业务本体",
      check: "将问题粘贴到项目对话框里。查看 Agent 给出的 SQL，确认出发航班按出发地筛选，到达航班按目的地筛选。",
      promptLabel: "向 Datus Agent 提问",
      prompt: "请比较亚特兰大机场（ATL）出发航班的平均出发延误和到达航班的平均到达延误。分别列出航班数、机场与航线的关系，以及计算用的 SQL。",
      copy: "复制问题", copied: "已复制", manual: "请选中上方问题，手动复制。",
      launch: "打开 Studio", note: "示例项目使用另一批航班数据，核对时请关注计算口径。",
      ontology: "了解业务本体的作用",
    },
    workspace: {
      label: "工作空间演示", title: "从指标定义到结果，核对一张营收报表",
      lead: "报表按订单状态汇总金额。分享数据前，先看看营收中有没有包含已取消的订单。",
      steps: [
        "在项目文件里查看营收定义。",
        "确认 Agent 参考了哪些业务规则。",
        "核对 SQL 的分组和筛选条件。",
        "分别查看已完成和已取消的订单金额。",
      ],
      evidence: [
        "项目文件里将营收定义为订单金额之和。",
        "Agent 参考了项目里的 business-rules.md 文件。",
        "查询按订单状态分组，保留了已取消的订单。",
        "已完成订单合计 350，已取消订单的 100 单独列出。",
      ],
      semantic: "了解如何复用指标",
    },
    team: {
      label: "面向数据团队", title: "带着团队常用的报表来聊聊",
      lead: "预约演示时，选一个团队熟悉的指标。我们一起核对 Agent 生成的 SQL 与已有报表的计算口径，讨论哪些人可以查看结果。",
      warehouse: "支持的数据库", access: "数据访问与安全", enterprise: "私有部署与 BYOC", contact: "咨询部署方案",
      start: "想先自己试试？", support: "加入 Slack 社区",
    },
  },
};
