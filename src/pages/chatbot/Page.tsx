import { ArrowRight, Check, Database, FileCheck2, MessageSquare, Network } from 'lucide-react';
import Breadcrumb from '../../components/Breadcrumb';
import FAQ from '../../components/FAQ';
import SiteLayout from '../../components/SiteLayout';
import { STUDIO_START_URL } from '../../config/nav';
import { useHref, useLocale, useT } from '../../i18n/LocaleContext';
import { UI } from '../../i18n/ui';
import { studioCtaUrl } from '../../lib/studio-cta';
import ExploratoryChatDemo from '../solutions/ai-bi/ExploratoryChatDemo';
import { AI_BI_CONTENT } from '../solutions/ai-bi/content';
import { CHATBOT_CONTENT } from './data';
import './style.css';

const FLOW_ICONS = [MessageSquare, Network, Database, FileCheck2];
export default function ChatbotPage() {
 const t=useT(CHATBOT_CONTENT), ui=useT(UI), scenarios=useT(AI_BI_CONTENT).scenarios;
 const l=useHref(), locale=useLocale();
 const studio=(placement:string)=>studioCtaUrl(STUDIO_START_URL,placement,locale);
 return <SiteLayout className="chatbot-page" staggerSections>
  <Breadcrumb currentUrl="/chatbot/" items={[{label:ui.nav.home,href:'/'},{label:t.eyebrow}]}/>
  <section className="container chatbot-hero" aria-labelledby="chatbot-title">
   <div className="chatbot-hero-copy"><span className="eyebrow">{t.eyebrow}</span><h1 id="chatbot-title">{t.title}</h1><p className="lead">{t.lead}</p>
    <div className="chatbot-actions"><a className="btn btn-primary btn-lg" href={studio('chatbot_hero')}>{ui.common.tryStudio}<ArrowRight size={17}/></a><a className="btn btn-ghost" href={l('/products/enterprise/#contact')}>{ui.footer.contact}</a></div>
    <p className="chatbot-setup-note">{t.note}</p>
   </div>
   <div className="chatbot-preview"><h2>{t.demoTitle}</h2><ExploratoryChatDemo t={scenarios} channel={0}/></div>
  </section>
  <section className="chatbot-band"><div className="container chatbot-section" aria-labelledby="chatbot-jobs-title">
   <div className="section-head"><h2 id="chatbot-jobs-title" className="h2">{t.jobsTitle}</h2><p className="lead">{t.jobsLead}</p></div>
   <p className="chatbot-example-intro">{t.demoLead}</p>
   <div className="chatbot-jobs">{t.jobs.map(job=><article key={job.href}><h3>{job.title}</h3><blockquote>{job.question}</blockquote><p>{job.body}</p><a href={l(job.href)}>{job.link}<ArrowRight size={16}/></a></article>)}</div>
  </div></section>
  <section className="container chatbot-section" aria-labelledby="chatbot-flow-title"><div className="section-head"><h2 id="chatbot-flow-title" className="h2">{t.flowTitle}</h2><p className="lead">{t.flowLead}</p></div>
   <ol className="chatbot-flow">{t.flow.map((step,index)=>{const Icon=FLOW_ICONS[index];return <li key={step.title}><span className="chatbot-flow-icon"><Icon size={28} aria-hidden/></span><span className="chatbot-step-number">0{index+1}</span><h3>{step.title}</h3><p>{step.body}</p>{index<3&&<ArrowRight className="chatbot-flow-arrow" size={22} aria-hidden/>}</li>;})}</ol>
  </section>
  <section className="chatbot-band"><div className="container chatbot-section chatbot-evaluate" aria-labelledby="chatbot-evaluate-title"><div><span className="eyebrow">Datus Agent + DOSI</span><h2 id="chatbot-evaluate-title" className="h2">{t.compareTitle}</h2><p className="lead">{t.compareLead}</p></div><table><thead><tr>{t.compareHeaders.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{t.compareRows.map(row=><tr key={row[0]}><th scope="row"><Check size={16} aria-hidden/>{row[0]}</th><td>{row[1]}</td></tr>)}</tbody></table></div></section>
  <section className="container chatbot-section" aria-labelledby="chatbot-setup-title"><div className="section-head"><h2 id="chatbot-setup-title" className="h2">{t.setupTitle}</h2></div><ol className="chatbot-setup">{t.setup.map((step,i)=><li key={step.title}><span>0{i+1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}</ol>
   <div className="chatbot-resource-links"><a href={l('/databases/')}>{ui.products.databases}<ArrowRight size={15}/></a><a href={l('/products/studio/')}>{ui.products.studio}<ArrowRight size={15}/></a><a href={l('/mcp/')}>MCP<ArrowRight size={15}/></a><a href={l('/pricing/')}>{ui.nav.pricing}<ArrowRight size={15}/></a></div>
  </section>
  <FAQ items={t.faqs} currentUrl="/chatbot/"/>
  <section className="container chatbot-section chatbot-closing"><h2 className="h2">{t.closingTitle}</h2><p className="lead">{t.closingBody}</p><div className="chatbot-actions"><a className="btn btn-primary btn-lg" href={studio('chatbot_closing')}>{ui.common.tryStudio}<ArrowRight size={17}/></a><a className="btn btn-ghost" href={l('/products/enterprise/#contact')}>{ui.footer.contact}</a></div></section>
 </SiteLayout>;
}
