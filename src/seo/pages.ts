import historicalPages from './pages.json';
import structuredData from './shell-structured-data.json';
import { CONVERTER_PATH, CONVERTER_FLOWS, LEGACY_CONVERTER_PATH } from '../modules/semantic-converter/routes';
import { converterPage } from '../pages/tools/semantic-model-converter/content';
import { flowCopy } from '../pages/tools/semantic-model-converter/flows';

export interface PageEntry {
  path: string;
  entry: string;
  title: string;
  description: string;
  image: string;
  author?: boolean;
  favicon?: string;
  ogType?: string;
  imageDimensions?: boolean;
  lang?: string;
  viewport?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  imageAlt?: string;
  twitter?: boolean;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  consent?: boolean;
  headLinks?: Record<string, string | null>[];
  extraMeta?: Record<string, string>[];
  structuredData?: unknown[];
}

const converterEntry = '/src/pages/tools/semantic-model-converter/main.tsx';
const converterImage = '/og/tools-semantic-model-converter-1200x630.png';

/** Shared Vite inputs and HTML metadata; converter entries reuse their body copy. */
export const PAGE_ENTRIES: PageEntry[] = [
  {
    path: "/solutions/retail-analytics/",
    entry: "/src/pages/solutions/retail-analytics/main.tsx",
    title: "AI Retail Analytics with Shared Business Metrics | Datus",
    description: "Analyze retail customers with reviewed metrics. Explore Northstar customer qualification, inspect margin and returns, and share checked results with Datus.",
    image: "/og/solutions-ai-bi-1200x630.png",
  },
  {path: '/book-a-demo/', entry: '/src/pages/book-a-demo/main.tsx', title: 'Book a Datus Demo | Talk to Our Team', description: 'Book a Datus product demo. Share your data questions, business use case and deployment needs, and our team will follow up to arrange a relevant walkthrough.', image: '/og/solutions-ai-bi-1200x630.png'},
  ...historicalPages.map(page => ({
    ...page,
    structuredData: (structuredData as Record<string, unknown[]>)[page.path],
  })),
  {
    path: CONVERTER_PATH,
    entry: converterEntry,
    title: `${converterPage.en.title} — Datus`,
    description: converterPage.en.lead,
    image: converterImage,
  },
  ...CONVERTER_FLOWS.map(flow => ({
    path: `${CONVERTER_PATH}${flow.slug}/`,
    entry: converterEntry,
    title: `${flowCopy.en[flow.slug].title} — Datus`,
    description: flowCopy.en[flow.slug].description,
    image: converterImage,
  })),
];

export const PAGE_REDIRECTS = [{ path: LEGACY_CONVERTER_PATH, target: CONVERTER_PATH }];
