import { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarClock, Database, FileSpreadsheet, FileText, KeyRound, LockKeyhole, MessageSquare, Monitor, Search, ShieldCheck, Users } from 'lucide-react';
import SiteLayout from '../../../components/SiteLayout';
import Breadcrumb from '../../../components/Breadcrumb';
import FAQ from '../../../components/FAQ';
import { useHref, useLocale, useT } from '../../../i18n/LocaleContext';
import { HTML_LANG } from '../../../i18n/config';
import { UI } from '../../../i18n/ui';
import { FINANCIAL_CONTENT } from './content';
import { SETTLEMENT_CURRENCIES, SETTLEMENT_MERCHANTS, SETTLEMENT_PERIOD, settlementFor, settlementPortfolio } from './settlement-example.mjs';
import './style.css';

const route = '/solutions/financial-services-analytics/';
type Currency = 'USD' | 'EUR';
type Merchant = typeof SETTLEMENT_MERCHANTS[number];
type Snapshot = ReturnType<typeof settlementFor>;
const inputKeys = ['captured', 'refunds', 'disputes', 'fees', 'adjustments'] as const;
const outputIcons = [MessageSquare, Monitor, FileText];

function useMoney(currency: string) {
  const locale = useLocale();
  return (cents: number, signed = false) => new Intl.NumberFormat(HTML_LANG[locale], { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: 0, signDisplay: signed ? 'exceptZero' : 'auto' }).format(cents / 100);
}

function useDateLabel() {
  const locale = useLocale();
  return (value: string) => new Intl.DateTimeFormat(HTML_LANG[locale], { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function finding(snapshot: Snapshot): keyof typeof FINANCIAL_CONTENT.en.findings {
  return snapshot.difference === 0 ? 'balanced' : snapshot.linkedPending === snapshot.difference ? 'pending' : 'unmatched';
}

function ProductHeader({ title }: { title?: string }) {
  const t = useT(FINANCIAL_CONTENT);
  return <div className="fin-product-header"><img src="/brand-mark.svg" alt="Datus" width="20" height="20" /><strong>{title || t.workspace}</strong><span>{t.sample}</span></div>;
}

function BalanceHero({ merchant, onMerchant, currency, onCurrency }: { merchant: Merchant; onMerchant: (id: string) => void; currency: Currency; onCurrency: (currency: Currency) => void }) {
  const t = useT(FINANCIAL_CONTENT), money = useMoney(currency), snapshot = settlementFor(merchant);
  return <div className="fin-product fin-overview"><ProductHeader /><div className="fin-overview-body">
    <div className="fin-filters"><label>{t.currency}<select value={currency} onChange={event => onCurrency(event.target.value as Currency)}>{SETTLEMENT_CURRENCIES.map(code => <option key={code} value={code}>{code}</option>)}</select></label><label>{t.merchant}<select value={merchant.id} aria-label={t.selectMerchant} onChange={event => onMerchant(event.target.value)}>{SETTLEMENT_MERCHANTS.filter(item => item.currency === currency).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
    <dl className="fin-kpis"><div><dt>{t.expected}</dt><dd data-fin-expected>{money(snapshot.expected)}</dd></div><div><dt>{t.paid}</dt><dd data-fin-paid>{money(snapshot.paid)}</dd></div><div><dt>{t.difference}</dt><dd className={snapshot.difference ? 'fin-attention' : ''} data-fin-difference>{money(snapshot.difference)}</dd></div></dl>
    <div className="fin-ledger-title"><span>{t.inputsTitle}</span><span>{t.period}</span></div>
    <dl className="fin-ledger">{inputKeys.map(key => <div key={key}><dt>{t.inputs[key]}</dt><dd>{money(['refunds', 'disputes', 'fees'].includes(key) ? -merchant[key] : merchant[key], true)}</dd></div>)}</dl>
    <div className="fin-overview-answer" aria-live="polite"><Search size={17} aria-hidden="true" /><p>{t.findings[finding(snapshot)]}</p></div><span className="fin-cutoff-label">{t.cutoff}</span>
  </div></div>;
}

function PayoutEvidence({ snapshot }: { snapshot: Snapshot }) {
  const t = useT(FINANCIAL_CONTENT), money = useMoney(snapshot.merchant.currency), date = useDateLabel();
  return <div className="fin-payout-evidence"><div className="fin-evidence-title"><CalendarClock size={15} aria-hidden="true" />{t.evidence}</div>{snapshot.merchant.payouts.map(batch => <div className="fin-payout" key={batch.id}><div><b>{batch.id}</b><span>{date(batch.scheduledFor)}</span></div><strong>{money(batch.amount)}</strong><span className={!batch.settledAt || batch.settledAt > snapshot.cutoff ? 'fin-attention' : ''}>{batch.settledAt && batch.settledAt <= snapshot.cutoff ? t.settledStatus : t.pendingStatus}</span></div>)}</div>;
}

function MerchantComparison({ currency, selected, onSelect }: { currency: Currency; selected: string; onSelect: (id: string) => void }) {
  const t = useT(FINANCIAL_CONTENT), money = useMoney(currency), portfolio = settlementPortfolio(currency);
  return <div className="fin-table-wrap"><table className="fin-merchant-table"><caption>{t.period} · {currency} · {t.cutoff}</caption><thead><tr><th scope="col">{t.merchant}</th><th scope="col">{t.expected}</th><th scope="col">{t.paid}</th><th scope="col">{t.difference}</th></tr></thead><tbody>{portfolio.rows.map(row => <tr key={row.merchant.id}><th scope="row"><button type="button" aria-pressed={selected === row.merchant.id} aria-label={`${t.selectRow}: ${row.merchant.name}`} onClick={() => onSelect(row.merchant.id)}>{row.merchant.name}</button></th><td>{money(row.expected)}</td><td>{money(row.paid)}</td><td className={row.difference ? 'fin-attention' : ''}>{money(row.difference)}</td></tr>)}</tbody></table></div>;
}

function ReviewReport({ currency }: { currency: Currency }) {
  const t = useT(FINANCIAL_CONTENT), money = useMoney(currency), portfolio = settlementPortfolio(currency);
  return <div className="fin-report"><div className="fin-report-heading"><span>{t.reportSubtitle}</span><strong>{currency} · {t.period}</strong></div><dl><div><dt>{t.difference}</dt><dd data-fin-report-difference>{money(portfolio.difference)}</dd></div><div><dt>{t.unexplained}</dt><dd>{money(portfolio.unexplained)}</dd></div></dl><div className="fin-report-rows">{portfolio.rows.map(row => <div key={row.merchant.id}><span>{row.merchant.name}</span><i><b style={{ width: `${portfolio.difference ? Math.max(0, row.difference / portfolio.difference * 100) : 0}%` }} /></i><strong>{money(row.difference)}</strong></div>)}</div><p>{t.reportFoot}</p></div>;
}

function Workflows({ merchant, currency, onSelect }: { merchant: Merchant; currency: Currency; onSelect: (id: string) => void }) {
  const t = useT(FINANCIAL_CONTENT), [active, setActive] = useState(0), tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const snapshot = settlementFor(merchant);
  return <section className="container fin-section" id="payment-example" aria-labelledby="fin-work-title"><div className="fin-heading"><span className="eyebrow">{t.jobsEyebrow}</span><h2 id="fin-work-title">{t.jobsTitle}</h2><p>{t.jobsLead}</p></div>
    <div className="fin-tabs" role="tablist" aria-label={t.tabsLabel}>{t.jobs.map((job, index) => <button ref={element => { tabs.current[index] = element; }} type="button" role="tab" aria-selected={index === active} aria-controls={`fin-panel-${index}`} tabIndex={active === index ? 0 : -1} id={`fin-tab-${index}`} key={job.title} onClick={() => setActive(index)} onKeyDown={event => {
      const next = event.key === 'ArrowRight' ? (active + 1) % 3 : event.key === 'ArrowLeft' ? (active + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : undefined;
      if (next !== undefined) { event.preventDefault(); setActive(next); tabs.current[next]?.focus(); }
    }}><span>0{index + 1}</span>{job.title}</button>)}</div>
    {t.jobs.map((job, index) => <div className="fin-work-panel" id={`fin-panel-${index}`} role="tabpanel" aria-labelledby={`fin-tab-${index}`} hidden={active !== index} key={job.title}>
      <div className="fin-work-copy"><h3>{job.heading}</h3><p>{job.body}</p></div><div className="fin-product"><ProductHeader title={index === 2 ? t.report : t.workspace} /><div className="fin-work-body">
        {index === 0 && <><div className="fin-chat-user"><span>{t.user}</span><p>{t.question.replace('{merchant}', merchant.name)}</p></div><div className="fin-chat-agent" aria-live="polite"><span><img src="/brand-mark.svg" alt="" width="16" height="16" />{t.agent}</span><p>{t.findings[finding(snapshot)]}</p></div><PayoutEvidence snapshot={snapshot} /></>}
        {index === 1 && <MerchantComparison currency={currency} selected={merchant.id} onSelect={onSelect} />}
        {index === 2 && <ReviewReport currency={currency} />}
      </div></div>
    </div>)}
  </section>;
}

function CutoffComparison() {
  const t = useT(FINANCIAL_CONTENT), money = useMoney('USD'), [later, setLater] = useState(false);
  const snapshot = settlementFor(SETTLEMENT_MERCHANTS[0], later ? SETTLEMENT_PERIOD.laterCutoff : SETTLEMENT_PERIOD.cutoff);
  return <section className="fin-band" aria-labelledby="fin-cutoff-title"><div className="container fin-section fin-cutoff-layout"><div><span className="eyebrow">{t.contractEyebrow}</span><h2 id="fin-cutoff-title">{t.contractTitle}</h2><p>{t.contractLead}</p><details className="fin-scope"><summary>{t.scopeLabel}</summary><p>{t.scope}</p></details></div><div className="fin-cutoff-card"><div className="fin-cutoff-controls" role="group" aria-label={t.cutoffControls}><button type="button" aria-pressed={!later} onClick={() => setLater(false)}>{t.earlier}</button><button type="button" aria-pressed={later} onClick={() => setLater(true)}>{t.later}</button></div><span className="fin-fixed-scope">{t.fixedScope}</span><dl className="fin-cutoff-kpis" aria-live="polite"><div><dt>{t.expected}</dt><dd>{money(snapshot.expected)}</dd></div><div><dt>{t.paid}</dt><dd>{money(snapshot.paid)}</dd></div><div><dt>{t.difference}</dt><dd data-fin-cutoff-difference>{money(snapshot.difference)}</dd></div></dl><div className="fin-batch-status"><CalendarClock size={20} aria-hidden="true" /><strong>B-732</strong><span>{later ? t.settledStatus : t.pendingStatus}</span></div><p aria-live="polite">{later ? t.laterExplanation : t.earlierExplanation}</p></div></div></section>;
}

function Architecture() {
  const t = useT(FINANCIAL_CONTENT);
  return <section className="container fin-section" aria-labelledby="fin-architecture-title"><div className="fin-heading"><span className="eyebrow">{t.architectureEyebrow}</span><h2 id="fin-architecture-title">{t.architectureTitle}</h2><p>{t.architectureLead}</p></div><div className="fin-architecture">
    <article><h3>{t.before}</h3><div className="fin-source"><Database size={18} aria-hidden="true" />{t.source}</div><ArrowDown size={18} className="fin-down" aria-hidden="true" /><ul className="fin-separate">{t.beforeOutputs.map((label, index) => { const Glyph = [FileSpreadsheet, Monitor, MessageSquare][index]; return <li key={label}><Glyph size={20} aria-hidden="true" /><span>{label}</span></li>; })}</ul><p>{t.beforeNote}</p></article>
    <article className="fin-shared-architecture"><h3>{t.after}</h3><div className="fin-source"><Database size={18} aria-hidden="true" />{t.source}</div><ArrowDown size={18} className="fin-down" aria-hidden="true" /><div className="fin-model"><span><img src="/brand-mark.svg" alt="Datus" width="19" height="19" />{t.authoring}</span><strong>{t.sharedModel}</strong></div><div className="fin-outputs">{t.outputs.map((label, index) => { const Glyph = outputIcons[index]; return <div key={label}><Glyph size={18} aria-hidden="true" />{label}</div>; })}</div><p>{t.afterNote}</p></article>
  </div></section>;
}

export default function FinancialServicesAnalytics() {
  const t = useT(FINANCIAL_CONTENT), ui = useT(UI), l = useHref();
  const [currency, setCurrency] = useState<Currency>('USD'), [merchantId, setMerchantId] = useState('HBR');
  const merchant = SETTLEMENT_MERCHANTS.find(item => item.id === merchantId)!;
  const changeCurrency = (value: Currency) => { setCurrency(value); setMerchantId(SETTLEMENT_MERCHANTS.find(item => item.currency === value)!.id); };
  const accessIcons = [Users, KeyRound, ShieldCheck];
  return <SiteLayout className="financial-page">
    <Breadcrumb currentUrl={route} items={[{ label: ui.nav.home, href: '/' }, { label: ui.nav.solutions, noSchema: true }, { label: t.eyebrow }]} />
    <section className="container fin-hero" aria-labelledby="fin-title"><div><span className="eyebrow">{t.eyebrow}</span><h1 id="fin-title">{t.title}</h1><p className="lead">{t.lead}</p><div className="fin-actions"><a className="btn btn-primary btn-lg" href={l('/book-a-demo/')}>{ui.common.bookDemo}<ArrowUpRight size={16} aria-hidden="true" /></a><a href="#payment-example">{t.explore}<ArrowDown size={16} aria-hidden="true" /></a></div></div><BalanceHero merchant={merchant} onMerchant={setMerchantId} currency={currency} onCurrency={changeCurrency} /></section>
    <Workflows merchant={merchant} currency={currency} onSelect={setMerchantId} />
    <CutoffComparison />
    <Architecture />
    <section className="fin-band"><div className="container fin-section" aria-labelledby="fin-access-title"><div className="fin-heading"><span className="eyebrow">{t.accessEyebrow}</span><h2 id="fin-access-title">{t.accessTitle}</h2><p>{t.accessLead}</p></div><ol className="fin-access-flow">{t.accessSteps.map((step, index) => { const Glyph = accessIcons[index]; return <li key={step.title}><Glyph size={29} aria-hidden="true" /><h3>{step.title}</h3><p>{step.body}</p>{index < 2 && <ArrowRight size={23} className="fin-access-arrow" aria-hidden="true" />}</li>; })}</ol><div className="fin-access-footer"><p><LockKeyhole size={17} aria-hidden="true" />{t.accessNote}</p><a href={l('/products/enterprise/')}>{t.accessLink}<ArrowUpRight size={15} aria-hidden="true" /></a></div></div></section>
    <section className="container fin-section" aria-labelledby="fin-pilot-title"><div className="fin-pilot-head"><div><span className="eyebrow">{t.pilotEyebrow}</span><h2 id="fin-pilot-title">{t.pilotTitle}</h2><p>{t.pilotLead}</p></div><img src="/product/industries/finance.jpg" alt={t.photoAlt} width="1080" height="720" loading="lazy" /></div><ol className="fin-pilot-steps">{t.pilotSteps.map((step, index) => <li key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol><a className="btn btn-primary" href={l('/book-a-demo/')}>{ui.common.bookDemo}<ArrowUpRight size={16} aria-hidden="true" /></a></section>
    <FAQ items={t.faqs} heading={t.faqTitle} currentUrl={route} />
    <section className="container fin-reading" aria-labelledby="fin-reading-title"><h2 id="fin-reading-title">{t.readingTitle}</h2><div>{t.resources.map(resource => <a key={resource.href} href={l(resource.href)}>{resource.title}<ArrowUpRight size={15} aria-hidden="true" /></a>)}</div></section>
  </SiteLayout>;
}
