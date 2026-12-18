import type { Locale } from '../../i18n/config';

type DemoContent = {
  eyebrow: string;
  title: string;
  lead: string;
  benefits: string[];
  next: string;
  steps: string[];
  formTitle: string;
  name: string;
  email: string;
  company: string;
  message: string;
  placeholder: string;
  submit: string;
  sending: string;
  success: string;
  successBody: string;
  error: string;
  emailAlternative: string;
  privacy: string;
  privacyLink: string;
};

export const DEMO_CONTENT: Record<Locale, DemoContent> = {
  en: {
    eyebrow: 'Talk to our team',
    title: 'Book a Datus demo',
    lead: 'See how Datus answers your team’s questions using the metrics you already track.',
    benefits: [
      'Use the same net sales definition in reports and AI answers.',
      'Check the filters and SQL behind an answer.',
      'Discuss your data stack and access policies.',
    ],
    next: 'What happens next',
    steps: [
      'We’ll email you to arrange a time.',
      'We’ll agree on a use case for the demo.',
      'We’ll walk through it together using sample data.',
    ],
    formTitle: 'Request a demo',
    name: 'Full name',
    email: 'Work email',
    company: 'Company',
    message: 'What would you like to see? (optional)',
    placeholder: 'How can we check whether our sales dashboard accounts for refunds?',
    submit: 'Request a demo',
    sending: 'Sending…',
    success: 'Your request has been sent.',
    successBody: 'The Datus team will email you to arrange a time for your demo.',
    error: 'Your request could not be sent. Please try again or email us directly.',
    emailAlternative: 'Prefer email?',
    privacy: 'We’ll use these details to respond to your request.',
    privacyLink: 'Privacy Policy',
  },
  zh: {
    eyebrow: '与团队交流',
    title: '预约 Datus 产品演示',
    lead: '带上团队经常遇到的数据问题，看看 Datus 如何按照你们的业务口径回答。',
    benefits: [
      '让报表和 AI Agent 使用同一套净销售额口径。',
      '查看答案背后的筛选条件和 SQL。',
      '讨论如何接入现有数据系统，沿用团队的权限规则。',
    ],
    next: '提交后如何安排演示？',
    steps: [
      '我们会通过邮件与你约定时间。',
      '一起选定这次演示的业务场景。',
      '在演示中用示例数据走一遍分析流程。',
    ],
    formTitle: '填写预约信息',
    name: '姓名',
    email: '工作邮箱',
    company: '公司',
    message: '你想看哪方面的演示？（选填）',
    placeholder: '如何核对销售看板里的净销售额是否已扣除退款？',
    submit: '提交演示预约',
    sending: '正在发送……',
    success: '预约需求已发送。',
    successBody: 'Datus 团队会通过邮件与你约定演示时间。',
    error: '预约需求未能发送，请重试或直接通过邮箱联系我们。',
    emailAlternative: '也可以直接发邮件',
    privacy: '我们将使用这些信息回复本次咨询。',
    privacyLink: '隐私政策',
  },
};
