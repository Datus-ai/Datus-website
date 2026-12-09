import { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Boxes, CheckCheck, Database, Factory, FileInput, FileText, MessageSquare, Monitor, Search, ShieldCheck, Truck } from 'lucide-react';
import SiteLayout from '../../../components/SiteLayout';
import Breadcrumb from '../../../components/Breadcrumb';
import FAQ from '../../../components/FAQ';
import { useHref, useLocale, useT } from '../../../i18n/LocaleContext';
import { HTML_LANG } from '../../../i18n/config';
import { UI } from '../../../i18n/ui';
import { STUDIO_LOGIN_URL } from '../../../config/nav';
import { studioCtaUrl } from '../../../lib/studio-cta';
import { MANUFACTURING_CONTENT } from './content';
import { DELIVERY_ORDERS, deliverySnapshot, deliveryStatus } from './delivery-example.mjs';
import './style.css';

const route = '/solutions/manufacturing-analytics/';
type Basis = 'original' | 'revised';
type ExceptionId = keyof typeof MANUFACTURING_CONTENT.en.orderInsights;
const originalSnapshot = deliverySnapshot();
const outputIcons = [MessageSquare, Monitor, FileText];

function useDateLabel() {
  const locale = useLocale();
  return (value: string) => new Intl.DateTimeFormat(HTML_LANG[locale], { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function ProductHeader({ report = false }: { report?: boolean }) {
  const t = useT(MANUFACTURING_CONTENT);
  return <div className="mfg-product-header"><img src="/brand-mark.svg" alt="Datus" width="20" height="20" /><strong>{report ? t.report : t.workspace}</strong><span>{t.sample}</span></div>;
}

function DeliveryOverview() {
  const t = useT(MANUFACTURING_CONTENT), s = originalSnapshot;
  return <div className="mfg-product mfg-overview">
    <ProductHeader />
    <div className="mfg-overview-body">
      <div className="mfg-period"><span>{t.period}</span><Factory size={17} aria-hidden="true" /></div>
      <dl className="mfg-kpis"><div><dt>{t.onTime}</dt><dd>{Math.round(s.rate * 100)}<span>%</span></dd></div><div><dt>{t.exceptions}</dt><dd>{s.exceptions.length}</dd></div><div><dt>{t.due}</dt><dd>{s.due}</dd></div></dl>
      <p className="mfg-chart-label">{t.byLine}</p>
      <div className="mfg-line-chart">{s.lines.map(row => <div key={row.line}><span>{t.lines[row.line as keyof typeof t.lines]}</span><div className="mfg-bar-track"><i style={{ width: `${100 * row.onTime / row.due}%` }} /></div><b>{row.onTime} / {row.due}</b></div>)}</div>
      <div className="mfg-answer"><MessageSquare size={18} aria-hidden="true" /><p>{t.heroFinding}</p></div>
      <div className="mfg-definition"><ShieldCheck size={14} aria-hidden="true" />{t.definitionTag}</div>
    </div>
  </div>;
}

function OrderEvidence({ selected, onSelect }: { selected: ExceptionId; onSelect: (id: ExceptionId) => void }) {
  const t = useT(MANUFACTURING_CONTENT), date = useDateLabel();
  const order = DELIVERY_ORDERS.find(item => item.id === selected)!;
  const status = deliveryStatus(order);
  return <>
    <div className="mfg-order-picks" role="group" aria-label={t.ordersLabel}>{originalSnapshot.exceptions.map(item => <button type="button" key={item.id} aria-pressed={item.id === selected} onClick={() => onSelect(item.id as ExceptionId)}>{item.id}</button>)}</div>
    <div className="mfg-order-title"><strong>{order.id}</strong><span>{t.lines[order.line as keyof typeof t.lines]}</span><em className="mfg-status">{t.statuses[status as keyof typeof t.statuses]}</em></div>
    <dl className="mfg-dates"><div><dt>{t.original}</dt><dd>{date(order.original)}</dd></div><div><dt>{t.revised}</dt><dd>{order.revised ? date(order.revised) : t.unchanged}</dd></div><div><dt>{t.shipped}</dt><dd>{order.shipped ? date(order.shipped) : t.noShipment}</dd></div></dl>
    <div className="mfg-agent-answer" aria-live="polite"><span>{t.agent}</span><p>{t.orderInsights[selected]}</p></div>
  </>;
}

function WorkflowExamples() {
  const t = useT(MANUFACTURING_CONTENT);
  const [active, setActive] = useState(0), [selected, setSelected] = useState<ExceptionId>('M-1043');
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  return <section className="mfg-section container" id="manufacturing-example" aria-labelledby="mfg-work-title">
    <div className="mfg-heading"><span className="eyebrow">{t.jobsEyebrow}</span><h2 id="mfg-work-title">{t.jobsTitle}</h2><p>{t.jobsLead}</p></div>
    <div className="mfg-work-tabs" role="tablist" aria-label={t.tabsLabel}>{t.jobs.map((item, index) => <button type="button" key={item.title} ref={el => { buttons.current[index] = el; }} id={`mfg-work-tab-${index}`} role="tab" aria-selected={active === index} aria-controls={`mfg-work-panel-${index}`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => {
      let next: number | undefined;
      if (event.key === 'ArrowRight') next = (active + 1) % t.jobs.length;
      if (event.key === 'ArrowLeft') next = (active + t.jobs.length - 1) % t.jobs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = t.jobs.length - 1;
      if (next !== undefined) { event.preventDefault(); setActive(next); buttons.current[next]?.focus(); }
    }}><span>0{index + 1}</span>{item.title}</button>)}</div>
    {t.jobs.map((job, index) => <div className="mfg-work-panel" id={`mfg-work-panel-${index}`} role="tabpanel" aria-labelledby={`mfg-work-tab-${index}`} hidden={active !== index} key={job.title}>
      <div className="mfg-work-copy"><span className="mfg-label">{t.ask}</span><h3>{job.question}</h3><p>{job.body}</p></div>
      <div className="mfg-product"><ProductHeader report={index === 2} /><div className="mfg-work-body">
        {index === 0 && <OrderEvidence selected={selected} onSelect={setSelected} />}
        {index === 1 && <><div className="mfg-order-title"><strong>M-1043</strong><span>{t.evidence}</span><Search size={17} aria-hidden="true" /></div><div className="mfg-records">{[[Boxes, t.receipt, t.receiptId], [Factory, t.workOrder, t.workOrderId], [Truck, t.shipped, t.shipmentId]].map(([Icon, title, value], index) => { const Glyph = Icon as typeof Boxes; return <div key={index}><Glyph size={19} aria-hidden="true" /><div><span>{title as string}</span><strong>{value as string}</strong></div></div>; })}</div><div className="mfg-agent-answer"><span>{t.agent}</span><p>{job.result}</p></div></>}
        {index === 2 && <><div className="mfg-report-head"><span>{t.reportView}</span><strong>{t.period}</strong></div><div className="mfg-report-number">{originalSnapshot.onTime}<span> / {originalSnapshot.due}</span></div><p className="mfg-report-note">{t.onTime}</p><div className="mfg-report-strip" role="img" aria-label={t.reportChartLabel}>{originalSnapshot.orders.map(order => <i key={order.id} className={deliveryStatus(order) === 'onTime' ? 'is-on-time' : ''} />)}</div><p className="mfg-report-breakdown">{t.reportBreakdown}</p><div className="mfg-agent-answer"><span>{t.definitionTag}</span><p>{t.reportNote}</p></div></>}
      </div></div>
    </div>)}
  </section>;
}

function DefinitionComparison() {
  const t = useT(MANUFACTURING_CONTENT), date = useDateLabel();
  const [basis, setBasis] = useState<Basis>('original');
  const snapshot = deliverySnapshot(basis), order = DELIVERY_ORDERS.find(item => item.id === 'M-1043')!;
  return <section className="mfg-band" aria-labelledby="mfg-rule-title"><div className="container mfg-section mfg-rule-layout">
    <div><span className="eyebrow">{t.ruleEyebrow}</span><h2 id="mfg-rule-title">{t.ruleTitle}</h2><p>{t.ruleLead}</p><details className="mfg-scope"><summary>{t.scopeLabel}</summary><p>{t.ruleFootnote}</p></details></div>
    <div className="mfg-rule-card"><div className="mfg-rule-toggle" role="group" aria-label={t.ruleControls}>{(['original', 'revised'] as const).map(key => <button type="button" key={key} aria-pressed={basis === key} onClick={() => setBasis(key)}>{key === 'original' ? t.originalMode : t.revisedMode}</button>)}</div>
      <div className="mfg-rule-results" aria-live="polite"><div><span>{t.ruleRate}</span><strong data-delivery-rate>{Math.round(snapshot.rate * 100)}%</strong></div><div><span>{t.ruleResult}</span><strong data-delivery-count>{snapshot.onTime}<small> / {snapshot.due}</small></strong></div></div>
      <p className="mfg-rule-cohort">{t.ruleCohort}</p><dl className="mfg-rule-dates"><div className={basis === 'original' ? 'is-selected' : ''}><dt>{t.original}</dt><dd>{date(order.original)}</dd></div><div className={basis === 'revised' ? 'is-selected' : ''}><dt>{t.revised}</dt><dd>{date(order.revised!)}</dd></div><div><dt>{t.shipped}</dt><dd>{date(order.shipped!)}</dd></div></dl>
      <p className="mfg-rule-explanation" aria-live="polite">{basis === 'original' ? t.ruleExplainOriginal : t.ruleExplainRevised}</p>
    </div>
  </div></section>;
}

function Architecture() {
  const t = useT(MANUFACTURING_CONTENT), l = useHref();
  return <section className="mfg-section container" aria-labelledby="mfg-architecture-title">
    <div className="mfg-heading"><span className="eyebrow">{t.architectureEyebrow}</span><h2 id="mfg-architecture-title">{t.architectureTitle}</h2><p>{t.architectureLead}</p></div>
    <div className="mfg-architecture">
      <article className="mfg-architecture-before"><h3>{t.before}</h3><div className="mfg-source"><Database size={18} aria-hidden="true" />{t.beforeSource}</div><ArrowDown className="mfg-down" size={19} aria-hidden="true" /><ul>{t.beforeConsumers.map((text, i) => { const Icon = outputIcons[i]; return <li key={text}><Icon size={20} aria-hidden="true" /><span>{text}</span></li>; })}</ul><p>{t.beforeNote}</p></article>
      <article className="mfg-architecture-after"><h3>{t.after}</h3><div className="mfg-source"><Database size={18} aria-hidden="true" />{t.afterSource}</div><ArrowDown className="mfg-down" size={19} aria-hidden="true" /><div className="mfg-shared-model"><span><img src="/brand-mark.svg" width="20" height="20" alt="Datus" />{t.authoring}</span><strong>{t.model}</strong></div><div className="mfg-consumers">{t.consumers.map((text, i) => { const Icon = outputIcons[i]; return <div key={text}><Icon size={19} aria-hidden="true" /><span>{text}</span></div>; })}</div><p>{t.afterNote}</p></article>
    </div><p className="mfg-stack-links">{t.stackText} {t.stackLinks.map(item => <a key={item.href} href={l(item.href)}>{item.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</p>
  </section>;
}

export default function ManufacturingAnalytics() {
  const t = useT(MANUFACTURING_CONTENT), ui = useT(UI), l = useHref(), locale = useLocale();
  const stepIcons = [FileInput, Boxes, CheckCheck, Monitor];
  return <SiteLayout className="manufacturing-page">
    <Breadcrumb currentUrl={route} items={[{ label: ui.nav.home, href: '/' }, { label: ui.nav.solutions, noSchema: true }, { label: t.eyebrow }]} />
    <section className="container mfg-hero" aria-labelledby="mfg-title"><div className="mfg-hero-copy"><span className="eyebrow">{t.eyebrow}</span><h1 id="mfg-title">{t.title}</h1><p className="lead">{t.lead}</p><div className="mfg-actions"><a className="btn btn-primary btn-lg" href={l('/book-a-demo/')}>{ui.common.bookDemo}<ArrowUpRight size={16} aria-hidden="true" /></a><a href="#manufacturing-example">{t.explore}<ArrowDown size={16} aria-hidden="true" /></a></div></div><DeliveryOverview /></section>
    <WorkflowExamples />
    <DefinitionComparison />
    <Architecture />
    <section className="mfg-section container" aria-labelledby="mfg-rollout-title"><div className="mfg-heading"><span className="eyebrow">{t.rolloutEyebrow}</span><h2 id="mfg-rollout-title">{t.rolloutTitle}</h2></div><ol className="mfg-rollout">{t.steps.map((step, i) => { const Icon = stepIcons[i]; return <li key={step.title}><div className="mfg-step-top"><span>0{i + 1}</span><Icon size={28} aria-hidden="true" />{i < 3 && <ArrowRight className="mfg-step-arrow" size={21} aria-hidden="true" />}</div><small>{step.tag}</small><h3>{step.title}</h3><p>{step.body}</p></li>; })}</ol><div className="mfg-rollout-actions"><a className="btn btn-primary" href={l('/book-a-demo/')}>{t.rolloutLink}<ArrowUpRight size={16} aria-hidden="true" /></a><a href={studioCtaUrl(STUDIO_LOGIN_URL, 'manufacturing_analytics_workflow', locale)}>{ui.products.studio}<ArrowUpRight size={15} aria-hidden="true" /></a></div></section>
    <section className="mfg-band"><div className="container mfg-fit mfg-section"><img src="/product/industries/manufacturing.jpg" alt={t.photoAlt} width="1080" height="720" loading="lazy" /><div><h2>{t.fitTitle}</h2><p>{t.fitBody}</p><p>{t.boundary}</p><a href={l('/databases/')}>{ui.products.databases}<ArrowUpRight size={15} aria-hidden="true" /></a></div></div></section>
    <FAQ items={t.faqs} heading={t.faqTitle} currentUrl={route} />
    <section className="container mfg-reading" aria-labelledby="mfg-reading-title"><h2 id="mfg-reading-title">{t.readingTitle}</h2><div>{t.resources.map(item => <a href={l(item.href)} key={item.href}>{item.title}<ArrowUpRight size={16} aria-hidden="true" /></a>)}</div></section>
  </SiteLayout>;
}
