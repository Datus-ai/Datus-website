import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, CheckCircle2, Mail } from 'lucide-react';
import SiteLayout from '../../components/SiteLayout';
import Breadcrumb from '../../components/Breadcrumb';
import { CONTACT_EMAIL } from '../../config/nav';
import { useHref, useLocale, useT } from '../../i18n/LocaleContext';
import { UI } from '../../i18n/ui';
import { useFormspree } from '../../hooks/useFormspree';
import { DEMO_CONTENT } from './content';
import './style.css';
import '../../components/lead-form-surface.css';
import { trackDemoRequest } from '../../lib/demo-tracking';
import { useLeadFormTracking } from '../../hooks/useLeadFormTracking';
import { LeadContactFields, readLeadContact } from '../../components/LeadContactFields';
import DataStackPicker from '../../components/DataStackPicker';
export default function BookDemo(){
 const t=useT(DEMO_CONTENT),ui=useT(UI),l=useHref(),locale=useLocale();
 const {status,error,submit}=useFormspree(t.error);
 const tracking=useLeadFormTracking(locale,'website_demo_form');
 const [form,setForm]=useState({name:'',email:'',company:'',message:''});
 const [stacks,setStacks]=useState<string[]>([]);
 const field=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
 async function send(event: FormEvent<HTMLFormElement>) {
   event.preventDefault();
   if (status === 'submitting' || !event.currentTarget.reportValidity()) return;
   tracking.submit();
   const sent = await submit({
     ...Object.fromEntries(Object.entries(form).map(([k,v]) => [k,v.trim()])),
     ...readLeadContact(event.currentTarget),
     data_stack: stacks.join(', '),
     source: 'datus.ai — Demo request',
     page: l('/book-a-demo/'),
     locale,
   });
   if (sent) trackDemoRequest(locale);
   else tracking.error();
 }
 return <SiteLayout className="demo-page"><Breadcrumb currentUrl="/book-a-demo/" items={[{label:ui.nav.home,href:'/'},{label:ui.common.bookDemo}]}/><section className="container demo-layout"><div className="demo-copy"><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p className="lead">{t.lead}</p><ul>{t.benefits.map(item=><li key={item}><Check size={18} aria-hidden/>{item}</li>)}</ul><div className="demo-next"><h2>{t.next}</h2><ol>{t.steps.map(item=><li key={item}>{item}</li>)}</ol></div></div><div className="demo-form-card lead-form-surface">{status==='success'?<div className="demo-success" role="status"><CheckCircle2 size={42} aria-hidden/><h2>{t.success}</h2><p>{t.successBody}</p></div>:
 <form onSubmit={send} onChangeCapture={tracking.start} aria-labelledby="demo-form-title">
 <h2 id="demo-form-title">{t.formTitle}</h2>
 <label htmlFor="demo-name">{t.name}<span aria-hidden> *</span></label>
 <input id="demo-name" name="name" required pattern=".*\S.*" autoComplete="name" value={form.name} onChange={e=>field('name',e.target.value)}/>
 <label htmlFor="demo-email">{t.email}<span aria-hidden> *</span></label>
 <input id="demo-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={e=>field('email',e.target.value)}/>
 <label htmlFor="demo-company">{t.company}<span aria-hidden> *</span></label>
 <input id="demo-company" name="company" required pattern=".*\S.*" autoComplete="organization" value={form.company} onChange={e=>field('company',e.target.value)}/>
 <LeadContactFields prefix="demo" showNotice={false} />
 <DataStackPicker value={stacks} onChange={value=>{tracking.start();setStacks(value);}} disabled={status==='submitting'}/>
 <label htmlFor="demo-message">{t.message}</label>
 <textarea id="demo-message" name="message" rows={3} placeholder={t.placeholder} value={form.message} onChange={e=>field('message',e.target.value)}/>
 {status==='error'&&<p className="demo-error" role="alert">{error}</p>}
 <button type="submit" className="btn btn-primary btn-lg" disabled={status==='submitting'}>{status==='submitting'?t.sending:t.submit}<ArrowRight size={17} aria-hidden/></button>
 <p className="demo-privacy">{ui.form.additionalContact?.notice ?? t.privacy} <a href={l('/policies/privacy/')}>{t.privacyLink}</a></p>
 </form>}
 <p className="demo-email"><Mail size={17} aria-hidden/>{t.emailAlternative} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></div></section></SiteLayout>;
}
