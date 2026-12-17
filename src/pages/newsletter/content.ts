import type { Locale } from '../../i18n/config';

type NewsletterContent = {
  eyebrow: string;
  title: string;
  lead: string;
  formTitle: string;
  confirmation: string;
  topicsTitle: string;
  topics: { title: string; body: string }[];
  reading: string;
};

export const NEWSLETTER_CONTENT: Record<Locale, NewsletterContent> = {
  en: {
    eyebrow: 'The DatusAI Newsletter',
    title: 'Explore the business context behind better AI analytics.',
    lead: 'Industry perspectives and practical examples on context layers, semantic models and ontology—alongside upcoming events and the latest Datus product updates.',
    formTitle: 'Join the newsletter',
    confirmation: 'We’ll send you a confirmation email. Click the link in that email to complete your subscription.',
    topicsTitle: 'What you’ll find inside',
    topics: [
      { title: 'Industry insights', body: 'Ideas and practical examples on turning business knowledge into shared context that AI agents can understand and use.' },
      { title: 'Events and community', body: 'Upcoming talks, meetups and opportunities to exchange ideas with practitioners.' },
      { title: 'Datus product updates', body: 'New capabilities and examples of how teams can put them to work.' },
    ],
    reading: 'Explore the Datus blog ↗',
  },
  zh: {
    eyebrow: 'DatusAI Newsletter',
    title: '了解业务上下文，让 AI 更好地理解业务。',
    lead: '了解上下文层、语义模型与本体的行业趋势和实践案例，获取活动资讯和 Datus 产品更新。',
    formTitle: '订阅 DatusAI 邮件',
    confirmation: '提交后请查看确认邮件，点击邮件中的链接即可完成订阅。',
    topicsTitle: '你将收到哪些内容',
    topics: [
      { title: '行业洞察', body: '关注如何将业务知识转化为 Agent 可理解、可复用的共享上下文，分享观点与实践案例。' },
      { title: '活动与社区', body: '了解即将举办的分享、线下交流和社区活动，与从业者交流经验。' },
      { title: 'Datus 产品更新', body: '了解新能力，以及如何将它们用于实际的数据工作。' },
    ],
    reading: '阅读 Datus 博客 ↗',
  },
};

type ReceiptCopy = { title: string; body: string; note: string; action: string };
export const EMAIL_RECEIPTS: Record<Locale, Record<'submitted' | 'confirmed', ReceiptCopy>> = {
  en: {
    submitted: {
      title: 'Check your inbox',
      body: 'Open the confirmation email from Datus and click the link to verify your email address.',
      note: 'If you don’t see it within a few minutes, check your spam and promotions folders.',
      action: 'How to get your whitepaper',
    },
    confirmed: {
      title: 'Thanks for confirming your email',
      body: 'If you requested the whitepaper, look for a separate email with your PDF download link.',
      note: 'If you subscribed to the DatusAI Newsletter, you’ll receive our next issue by email.',
      action: 'Explore the Datus blog',
    },
  },
  zh: {
    submitted: {
      title: '请查收确认邮件',
      body: '请打开 Datus 发来的确认邮件，点击邮件中的链接验证邮箱。',
      note: '如果几分钟后仍未收到，请检查垃圾邮件和推广邮件文件夹。',
      action: '查看白皮书领取步骤',
    },
    confirmed: {
      title: '邮箱验证完成',
      body: '如果你申请了白皮书，请留意另一封邮件，邮件中附有 PDF 下载链接。',
      note: '如果你订阅了 DatusAI Newsletter，我们会将下一期内容发送到你的邮箱。',
      action: '阅读 Datus 博客',
    },
  },
};
