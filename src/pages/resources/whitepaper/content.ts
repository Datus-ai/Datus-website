import type { Locale } from "../../../i18n/config";

type Guide = {
  title: string;
  subject: string;
  intro: string;
  cover: string;
  sample: string;
  sampleAlt: string;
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
  sending: string;
  failed: string;
  wait: string;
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
};

export const GUIDE: Record<Locale, Guide> = {
  en: {
    title: "A buyer’s guide to ",
    subject: "semantic layers for AI agents",
    intro: "Compare four architectures, see how a retail team checks an agent’s answers against its BI reports, and plan a 90-day pilot.",
    cover: "Cover of the Datus field guide to semantic layers for AI agents",
    sample: "Preview the first 2 pages",
    sampleAlt: "Opening page on when to invest in a semantic layer",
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
    sending: "Submitting…",
    failed: "We couldn’t confirm your request. If you’ve requested the guide before, check your inbox. Otherwise, check your details and try again.",
    wait: "Please wait a few minutes before trying again.",
    checkInbox: "Check your inbox",
    verify: "Confirm your email address",
    verifyBody: "Open the confirmation email from Datus and click the link inside. If you’ve already verified this address, you can skip this step.",
    download: "Look for the whitepaper",
    downloadBody: "After confirmation, look for a separate email from Datus with a link to download the PDF.",
    help: "Can’t find the email?",
    missingMail: "Give it a few minutes, then check your spam and promotions folders.",
    changeEmail: "Use a different email",
    subscribe: "Also send me the DatusAI Newsletter. I can unsubscribe anytime.",
    privacyBefore: "I have read and agree to the ",
    privacyLink: "Privacy Statement",
    privacyAfter: ".",
    disabled: "Email delivery is disabled on this preview.",
  },
  zh: {
    title: "面向 Agent 的",
    subject: "语义层选型指南",
    intro: "对比四种语义层架构，通过零售补货案例了解如何核验 Agent 的分析结果，并用 90 天试点评估投入是否值得。",
    cover: "《面向 Agent 的语义层》白皮书封面",
    sample: "试读前 2 页",
    sampleAlt: "白皮书第二页，什么时候值得投入建设语义层？",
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
    sending: "正在提交…",
    failed: "暂时无法确认申请。若之前已申请过，请先查看收件箱。否则请核对填写的信息后重试。",
    wait: "提交过于频繁，请稍等几分钟后重试。",
    checkInbox: "请查收邮件",
    verify: "验证邮箱",
    verifyBody: "打开 Datus 发来的确认邮件，点击邮件中的链接完成验证。已验证过该邮箱的读者可跳过这一步。",
    download: "查收白皮书",
    downloadBody: "验证完成后，请留意 Datus 发来的另一封邮件，点击其中的链接即可下载 PDF。",
    help: "没收到邮件？",
    missingMail: "请稍等几分钟，再检查垃圾邮件和推广邮件文件夹。",
    changeEmail: "更换邮箱重新申请",
    subscribe: "同时订阅 DatusAI Newsletter，接收行业洞察、活动和产品更新，可随时退订。",
    privacyBefore: "我已阅读并同意",
    privacyLink: "《隐私声明》",
    privacyAfter: "。",
    disabled: "当前预览环境未开放邮件发送。",
  },
};
