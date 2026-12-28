import type { FaqItem } from "../../components/FAQ";
import type { Locale } from "../../i18n/config";

const EN: FaqItem[] = [
  {
    q: "Is Datus really free to use?",
    a: "Yes. You can run the open-source Datus Agent locally for free, or use Cloud Personal in your browser for free during early access. If you connect a paid model or warehouse, check your provider’s rates for the queries you run.",
  },
  {
    q: "What is included in Cloud Personal versus Enterprise?",
    a: "Cloud Personal gives you a hosted workspace to ask questions and explore data on your own. Consider Enterprise when your team needs to share definitions, manage access through SSO, or deploy Datus in your environment. Confirm the specific controls and support you need when requesting a quote.",
  },
  {
    q: "How do I get Enterprise pricing?",
    a: "Choose “Request a quote” on the Enterprise plan. Tell us how many people will use Datus, which warehouse and model you plan to connect, and where you want to run it. Include any access, network, or support requirements that could affect the deployment.",
  },
  {
    q: "Do I need to pay for LLM usage separately?",
    a: "If you use your own model API key, your provider bills usage under your agreement. To estimate costs, try a typical task with your preferred model and check its usage in your provider’s account. Check warehouse charges separately if the task runs queries.",
  },
  {
    q: "Can I cancel or downgrade at any time?",
    a: "The open-source CLI has no subscription to cancel. If you use Cloud Personal, check any connected paid services before you stop using the workspace. For Enterprise, confirm renewal dates, changes to the deployment, and cancellation terms in your agreement with Datus.",
  },
  {
    q: "Does the open-source license allow commercial use?",
    a: "Yes. The Datus Agent repository uses the Apache 2.0 license, which allows commercial use subject to its terms. If you distribute the software or a modified version, review the license and notice requirements in the repository. Enterprise deployment and support are covered separately.",
  },
];

const ZH: FaqItem[] = [
  {
    q: "Datus 可以免费使用吗？",
    a: "可以。你可以在本地免费运行开源的 Datus Agent，也可以在早期体验期间通过浏览器免费使用云端个人版。接入付费的大模型或数仓后，相关费用按服务商的计费规则结算。",
  },
  {
    q: "云端个人版和企业版怎么选？",
    a: "如果你想在浏览器里自己问数、分析数据，可以先用云端个人版。团队需要共享业务定义、通过 SSO 管理访问权限，或在自己的环境中部署 Datus 时，可以考虑企业版。询价时可以一起确认需要哪些权限控制和技术支持。",
  },
  {
    q: "怎么获取企业版报价？",
    a: "选择企业版下的“获取企业版报价”，在表单中说明团队人数、计划接入的数仓和大模型，以及希望部署在哪个环境。如果对访问权限、网络或技术支持有特殊要求，也请一并说明。",
  },
  {
    q: "大模型用量需要单独付费吗？",
    a: "如果使用自己的大模型 API 密钥，费用由模型服务商按约定收取。估算成本时，可以先用选定的模型完成一项典型任务，再到服务商后台查看用量。如果任务还会查询数仓，请单独核对查询费用。",
  },
  {
    q: "能随时取消或降级吗？",
    a: "开源的 Datus CLI 无需订阅。停止使用云端个人版前，建议检查已连接的付费服务是否还在计费。企业版的续约时间、部署方案调整和取消条件以双方签订的协议为准。",
  },
  {
    q: "开源版允许商用吗？",
    a: "可以。Datus Agent 采用 Apache 2.0 许可，遵守许可条款即可商用。分发软件或修改后的版本时，请查看代码仓库中有关许可和声明的要求。企业版的部署和支持服务另行约定。",
  },
];

export const pricingFaq: Record<Locale, FaqItem[]> = { en: EN, zh: ZH };
