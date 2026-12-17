import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { CONTACT_EMAIL } from "../config/nav";
import { useFormspree } from "../hooks/useFormspree";
import { useLeadFormTracking } from "../hooks/useLeadFormTracking";
import { useLocale } from "../i18n/LocaleContext";
import { UI } from "../i18n/ui";
import { trackLeadRequest } from "../lib/demo-tracking";
import { LeadContactFields, readLeadContact } from "./LeadContactFields";
import DataStackPicker from "./DataStackPicker";
import "./lead-form-surface.css";

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 600,
  letterSpacing: "0.02em",
  color: "var(--ink-dim)",
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 42,
  padding: "0 12px",
  borderRadius: 8,
  background: "var(--panel-solid)",
  border: "1px solid var(--line-strong)",
  color: "var(--ink)",
  fontSize: 14,
};

export default function EnterpriseForm() {
  const locale = useLocale();
  const tracking = useLeadFormTracking(locale, "enterprise_page_form");
  const t = UI[locale].form;
  const { status, error, submit } = useFormspree();
  const [form, setForm] = useState({ name: "", email: "", company: "", problem: "" });
  const [stacks, setStacks] = useState<string[]>([]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || !e.currentTarget.reportValidity()) return;
    tracking.submit();
    const sent = await submit({
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      ...readLeadContact(e.currentTarget),
      data_stack: stacks.join(", "),
      problem: form.problem.trim(),
      source: "datus.ai — Enterprise page form",
    });
    if (sent) trackLeadRequest(locale, "enterprise_page_form");
    else tracking.error();
  }

  if (status === "success") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "20px 0" }}>
        <CheckCircle2 size={40} style={{ color: "var(--term-green)", marginBottom: 14 }} />
        <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{t.thanks}</h3>
        <p className="muted" style={{ marginTop: 8, maxWidth: 420 }}>
          {t.thanksBody}
          <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "var(--brand-bright)" }}>{CONTACT_EMAIL}</a>
          {t.thanksBodyEmailSuffix}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onChangeCapture={tracking.start} style={{ marginTop: 26, display: "grid", gap: 16, maxWidth: 560 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div>
          <label style={labelStyle} htmlFor="ent-name">{t.fullName}</label>
          <input id="ent-name" style={inputStyle} required pattern=".*\S.*" autoComplete="name"
            value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ent-company">{t.company}</label>
          <input id="ent-company" style={inputStyle} required pattern=".*\S.*" autoComplete="organization"
            value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="ent-email">{t.workEmail}</label>
        <input id="ent-email" type="email" style={inputStyle} required autoComplete="email"
          value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
      </div>

      <LeadContactFields prefix="ent" />
      <DataStackPicker value={stacks} onChange={value => { tracking.start(); setStacks(value); }} disabled={status === "submitting"} />

      <div>
        <label style={labelStyle} htmlFor="ent-problem">{t.problem}</label>
        <textarea id="ent-problem" rows={3}
          style={{ ...inputStyle, height: "auto", padding: "10px 12px", resize: "vertical", fontFamily: "inherit" }}
          value={form.problem} onChange={(e) => setForm((f) => ({ ...f, problem: e.target.value }))} />
      </div>

      {status === "error" && error && (
        <p role="alert" style={{ color: "#a62532", fontSize: 13, margin: 0 }}>{t.genericError} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      )}

      <div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={status === "submitting"}>
          {status === "submitting" ? t.submitting : t.submit}
        </button>
      </div>
    </form>
  );
}
