import type { Locale } from "../../../i18n/config";

type Guide = {
  title: string;
  subject: string;
  intro: string;
  cover: string;
  sample: string;
  sampleAlt: [string, string, string];
  sampleClose: string;
  sampleNext: string;
  sampleBack: string;
  name: string;
  namePlaceholder: string;
  company: string;
  companyPlaceholder: string;
  email: string;
  placeholder: string;
  send: string;
  instructions: string;
  checkInbox: string;
  verify: string;
  verifyBody: string;
  download: string;
  downloadBody: string;
  help: string;
  missingMail: string;
  changeEmail: string;
  subscribe: string;
  privacyBefore: string;
  privacyLink: string;
  privacyAfter: string;
  disabled: string;
  localDelivery: string;
};

export const GUIDE: Record<Locale, Guide> = {
  en: {
    title: "A buyer’s guide to ",
    subject: "semantic layers for AI agents",
    intro: "Compare four architectures, see how a retail team checks an agent’s answers against its BI reports, and plan a 90-day pilot.",
    cover: "Cover of the Datus field guide to semantic layers for AI agents",
    sample: "Read the first 3 pages",
    sampleAlt: [
      "When does a semantic layer earn its keep?",
      "A declarative model makes the definition visible.",
      "Meaning, calculation and reasoning work together.",
    ],
    sampleClose: "Close preview",
    sampleNext: "Next page",
    sampleBack: "Previous page",
    name: "Full name",
    namePlaceholder: "Your full name",
    company: "Company",
    companyPlaceholder: "Your company",
    email: "Work email",
    placeholder: "you@company.com",
    send: "Get the whitepaper",
    instructions: "Once you verify your email, we’ll send you a link to download the PDF.",
    checkInbox: "Check your inbox",
    verify: "Confirm your email address",
    verifyBody: "Open the confirmation email from Datus and click the link inside.",
    download: "Look for the whitepaper",
    downloadBody: "After confirmation, look for a separate email from Datus with a link to download the PDF.",
    help: "Can’t find the email?",
    missingMail: "Check your spam and promotions folders. If you’ve already confirmed this address, you may not receive another email. Contact us at contact@datus.ai for help.",
    changeEmail: "Use a different email",
    subscribe: "Also send me the DatusAI Newsletter. I can unsubscribe anytime.",
    privacyBefore: "I have read and agree to the ",
    privacyLink: "Privacy Statement",
    privacyAfter: ".",
    localDelivery: "Live test. Use an inbox you control. This form sends a real request.",
    disabled: "Email delivery is disabled on this preview.",
  },
  zh: {
    title: "面向 Agent 的",
    subject: "语义层选型指南",
    intro: "对比四种语义层架构，通过零售补货案例了解如何核验 Agent 的分析结果，并用 90 天试点评估投入是否值得。",
    cover: "《面向 Agent 的语义层》白皮书封面",
    sample: "试读正文前 3 页",
    sampleAlt: [
      "什么时候值得投入建设语义层？",
      "声明式模型，让业务定义看得见。",
      "本体、语义模型与 Agent 各自解决什么问题？",
    ],
    sampleClose: "关闭试读",
    sampleNext: "下一页",
    sampleBack: "上一页",
    name: "姓名",
    namePlaceholder: "请输入姓名",
    company: "公司名称",
    companyPlaceholder: "请输入公司名称",
    email: "工作邮箱",
    placeholder: "you@company.com",
    send: "获取中文版白皮书",
    instructions: "验证邮箱后，我们会通过邮件发送 PDF 下载链接。",
    checkInbox: "请查收邮件",
    verify: "验证邮箱",
    verifyBody: "打开 Datus 发来的确认邮件，点击邮件中的链接完成验证。",
    download: "查收白皮书",
    downloadBody: "验证完成后，请留意 Datus 发来的另一封邮件，点击其中的链接即可下载 PDF。",
    help: "没收到邮件？",
    missingMail: "请先检查垃圾邮件和推广邮件文件夹。已验证过的邮箱可能不会再次收到邮件。如需帮助，请联系 contact@datus.ai。",
    changeEmail: "更换邮箱重新申请",
    subscribe: "同时订阅 DatusAI Newsletter，接收行业洞察、活动和产品更新，可随时退订。",
    privacyBefore: "我已阅读并同意",
    privacyLink: "《隐私声明》",
    privacyAfter: "。",
    localDelivery: "本地测试已开启真实提交，请使用自己的邮箱。",
    disabled: "当前预览环境未开放邮件发送。",
  },
};
