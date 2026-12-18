import { ArrowRight, ArrowUpRight, Building2, Check, Cloud, SquareTerminal } from "lucide-react";
import SiteLayout from "../../components/SiteLayout";
import Breadcrumb from "../../components/Breadcrumb";
import FAQ from "../../components/FAQ";
import { EnterpriseInquiryDialog } from "../../components/EnterpriseInquiryDialog";
import { useHref, useT } from "../../i18n/LocaleContext";
import { UI } from "../../i18n/ui";
import { pricingFaq } from "./faq";
import { pricingPage, type Tier } from "./content";
import "./pricing.css";

const products = {
  cli: { icon: SquareTerminal, path: "/products/cli/" },
  studio: { icon: Cloud, path: "/products/studio/" },
  enterprise: { icon: Building2, path: "/products/enterprise/" },
};

function Plan({ tier, source }: { tier: Tier; source: string }) {
  const l = useHref();
  const { icon: Icon, path } = products[tier.product];
  const { cta } = tier;
  return (
    <article className="card plan" id={`plan-${tier.product}`} data-product={tier.product}>
      <h2><Icon size={22} aria-hidden="true" />{tier.name}</h2>
      <p className="plan-price"><strong>{tier.price}</strong> {tier.terms}</p>
      {"dialog" in cta ? (
        <EnterpriseInquiryDialog source={source}>
          <button type="button" className="btn plan-quote">{cta.label}<ArrowRight size={16} aria-hidden="true" /></button>
        </EnterpriseInquiryDialog>
      ) : (
        <a className={`btn ${tier.featured ? "btn-primary" : "btn-ghost"}`} href={cta.href}
          target={cta.external ? "_blank" : undefined} rel={cta.external ? "noopener noreferrer" : undefined}>
          {cta.label}
          {cta.external ? <ArrowUpRight size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
        </a>
      )}
      <ul>
        {tier.features.map(feature => (
          <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>
        ))}
      </ul>
      <a className="plan-details" href={l(path)}>{tier.details}<ArrowRight size={15} aria-hidden="true" /></a>
    </article>
  );
}

export default function PricingPage() {
  const t = useT(pricingPage);
  const faqItems = useT(pricingFaq);
  const ui = useT(UI);
  return (
    <SiteLayout className="pricing-page">
      <Breadcrumb
        currentUrl="/pricing/"
        items={[{ label: ui.nav.home, href: "/" }, { label: t.eyebrow }]}
      />
      <section className="section pricing-plans" aria-labelledby="pricing-title">
        <div className="container">
          <h1 id="pricing-title">{t.heading}</h1>
          <p className="pricing-intro">{t.lead}</p>
          <nav className="plan-jumps" aria-labelledby="pricing-title">
            {t.tiers.map(tier => (
              <a key={tier.product} href={`#plan-${tier.product}`}>{tier.name}</a>
            ))}
          </nav>
          <div className="plan-grid">
            {t.tiers.map(tier => <Plan key={tier.product} tier={tier} source={t.inquirySource} />)}
          </div>
          <p className="pricing-note">{t.note}</p>
        </div>
      </section>
      <FAQ items={faqItems} currentUrl="/pricing/" />
    </SiteLayout>
  );
}
