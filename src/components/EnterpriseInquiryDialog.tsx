import * as DialogPrimitive from "@radix-ui/react-dialog";
import { CheckCircle2, X } from "lucide-react";
import { motion } from "motion/react";
import React, { useState } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { UI } from "../i18n/ui";
import { trackLeadRequest } from "../lib/demo-tracking";
import { useLeadFormTracking } from "../hooks/useLeadFormTracking";
import { LeadContactFields, readLeadContact } from "./LeadContactFields";
import "./lead-form-surface.css";

type Status = "idle" | "submitting" | "success" | "error";

interface FormState {
  name: string;
  email: string;
  company: string;
  role: string;
  message: string;
}

const initialForm: FormState = {
  name: "",
  email: "",
  company: "",
  role: "",
  message: "",
};

const FORMSPREE_ENDPOINT = (import.meta as { env?: Record<string, string> })
  .env?.VITE_FORMSPREE_ENDPOINT;

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.02em",
  color: "var(--ink-dim)",
  marginBottom: 6,
};

const inputBaseStyle: React.CSSProperties = {
  width: "100%",
  height: 40,
  padding: "0 0.85rem",
  borderRadius: 8,
  background: "var(--panel-solid)",
  border: "1px solid var(--line-strong)",
  color: "var(--ink)",
  fontSize: 14,
  fontWeight: 500,
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
};

const textareaStyle: React.CSSProperties = {
  ...inputBaseStyle,
  height: "auto",
  minHeight: 96,
  padding: "0.65rem 0.85rem",
  resize: "vertical",
  fontFamily: "inherit",
  lineHeight: 1.5,
};

function focusRing(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = "var(--brand-soft)";
  e.currentTarget.style.boxShadow = "0 0 0 3px var(--brand-soft)";
}

function blurRing(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = "var(--line-strong)";
  e.currentTarget.style.boxShadow = "none";
}

export function EnterpriseInquiryDialog({
  children,
  source = "datus.ai homepage — Talk to Enterprise",
}: {
  children: React.ReactNode;
  source?: string;
}) {
  const locale = useLocale();
  const tracking = useLeadFormTracking(locale, "enterprise_inquiry_dialog");
  const t = UI[locale].form;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [form, setForm] = useState<FormState>(initialForm);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function reset() {
    tracking.reset();
    setForm(initialForm);
    setStatus("idle");
    setErrorMsg(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting" || !e.currentTarget.reportValidity()) return;
    tracking.submit();

    setStatus("submitting");
    setErrorMsg(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      ...readLeadContact(e.currentTarget),
      role: form.role.trim(),
      message: form.message.trim(),
      source,
    };

    try {
      if (FORMSPREE_ENDPOINT) {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(text || `Submission failed (${res.status})`);
        }
      } else {
        throw new Error(t.genericError + " contact@datus.ai");
      }
      setStatus("success");
      trackLeadRequest(locale, "enterprise_inquiry_dialog");
    } catch (err) {
      tracking.error();
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : UI[locale].form.genericError,
      );
    }
  }

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          // small delay so the success state doesn't flash during close animation
          setTimeout(reset, 200);
        }
      }}
    >
      <DialogPrimitive.Trigger asChild>{children}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "rgba(2,6,23,0.7)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
          className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 51,
            width: "calc(100% - 2rem)",
            maxWidth: 520,
            maxHeight: "calc(100vh - 2rem)",
            overflowY: "auto",
            background:
              "var(--panel-solid)",
            border: "1px solid var(--brand-soft)",
            borderRadius: 5,
            padding: "1.75rem",
            boxShadow:
              "0 30px 80px -20px var(--brand-soft), 0 20px 50px -20px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
          className="lead-form-surface data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <DialogPrimitive.Close
            aria-label={t.close}
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              width: 32,
              height: 32,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              border: "1px solid var(--line-strong)",
              background: "var(--panel-solid)",
              color: "var(--ink-muted)",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </DialogPrimitive.Close>

          {status === "success" ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                padding: "1rem 0.5rem 0.25rem",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--brand-soft)",
                  border: "1px solid var(--brand-soft)",
                  marginBottom: "1rem",
                }}
              >
                <CheckCircle2 size={28} style={{ color: "var(--brand-bright)" }} />
              </div>
              <DialogPrimitive.Title asChild>
                <h3
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: "var(--ink)",
                    margin: 0,
                  }}
                >
                  {t.thanks}
                </h3>
              </DialogPrimitive.Title>
              <p
                style={{
                  margin: "0.5rem 0 1.5rem",
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: "var(--ink-muted)",
                  maxWidth: 380,
                }}
              >
                {t.dialogThanksBody}
                <a
                  href="mailto:contact@datus.ai"
                  style={{ color: "var(--brand-bright)", textDecoration: "none" }}
                >
                  contact@datus.ai
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  height: 40,
                  padding: "0 1.25rem",
                  borderRadius: 8,
                  background:
                    "var(--brand-soft)",
                  border: "1px solid var(--brand-soft)",
                  color: "var(--ink)",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {t.close}
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} onChangeCapture={tracking.start}>
              <DialogPrimitive.Title asChild>
                <h3
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: "var(--ink)",
                    margin: "0 0 0.4rem",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {t.dialogTitle}
                </h3>
              </DialogPrimitive.Title>
              <p
                style={{
                  margin: "0 0 1.4rem",
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: "var(--ink-muted)",
                }}
              >
                {t.dialogLead}
              </p>

              <div style={{ display: "grid", gap: "1rem" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.85rem",
                  }}
                >
                  <div>
                    <label htmlFor="enterprise-name" style={labelStyle}>
                      {t.fullName.replace(" *", "")} <span style={{ color: "var(--brand-bright)" }}>*</span>
                    </label>
                    <input
                      id="enterprise-name"
                      pattern=".*\S.*"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      onFocus={focusRing}
                      onBlur={blurRing}
                      style={inputBaseStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="enterprise-company" style={labelStyle}>
                      {t.company.replace(" *", "")} <span style={{ color: "var(--brand-bright)" }}>*</span>
                    </label>
                    <input
                      id="enterprise-company"
                      pattern=".*\S.*"
                      type="text"
                      required
                      autoComplete="organization"
                      value={form.company}
                      onChange={(e) => update("company", e.target.value)}
                      onFocus={focusRing}
                      onBlur={blurRing}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.85rem",
                  }}
                >
                  <div>
                    <label htmlFor="enterprise-email" style={labelStyle}>
                      {t.workEmail.replace(" *", "")} <span style={{ color: "var(--brand-bright)" }}>*</span>
                    </label>
                    <input
                      id="enterprise-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      onFocus={focusRing}
                      onBlur={blurRing}
                      style={inputBaseStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="enterprise-role" style={labelStyle}>
                      {t.role}
                    </label>
                    <input
                      id="enterprise-role"
                      type="text"
                      autoComplete="organization-title"
                      value={form.role}
                      onChange={(e) => update("role", e.target.value)}
                      onFocus={focusRing}
                      onBlur={blurRing}
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <LeadContactFields prefix="enterprise" />

                <div>
                  <label htmlFor="enterprise-message" style={labelStyle}>
                    {t.message}
                  </label>
                  <textarea
                    id="enterprise-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    onFocus={focusRing}
                    onBlur={blurRing}
                    placeholder={t.messagePlaceholder}
                    style={textareaStyle}
                  />
                </div>
              </div>

              {status === "error" && errorMsg && (
                <p role="alert"
                  style={{
                    marginTop: "0.85rem",
                    marginBottom: 0,
                    fontSize: 12,
                    color: "#a62532",
                  }}
                >
                  {t.genericError} <a href="mailto:contact@datus.ai">contact@datus.ai</a>
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: "0.75rem",
                  marginTop: "1.5rem",
                }}
              >
                <DialogPrimitive.Close asChild>
                  <button
                    type="button"
                    style={{
                      height: 40,
                      padding: "0 1rem",
                      borderRadius: 8,
                      background: "transparent",
                      border: "1px solid var(--line-strong)",
                      color: "var(--ink-dim)",
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    {t.cancel}
                  </button>
                </DialogPrimitive.Close>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  style={{
                    height: 40,
                    padding: "0 1.25rem",
                    borderRadius: 8,
                    background:
                      status === "submitting"
                        ? "var(--brand-soft)"
                        : "var(--brand-soft)",
                    border: "1px solid var(--brand-soft)",
                    color: "var(--ink)",
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: "-0.005em",
                    cursor: status === "submitting" ? "wait" : "pointer",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.08), 0 4px 16px -8px var(--brand-soft)",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                  }}
                >
                  {status === "submitting" ? t.submitting : t.submit}
                </button>
              </div>
            </form>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export default EnterpriseInquiryDialog;
