import { useRef, useState } from "react";
import { useT } from "../i18n/LocaleContext";
import { UI, type UiMessages } from "../i18n/ui";

export type FormspreeStatus = "idle" | "submitting" | "success" | "error";
type Failure = keyof NonNullable<UiMessages["form"]["submissionErrors"]>;

const endpoint = (import.meta as { env?: Record<string, string> }).env
  ?.VITE_FORMSPREE_ENDPOINT?.trim();

async function send(payload: Record<string, unknown>): Promise<Failure | null> {
  if (!endpoint) return "unconfigured";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
      redirect: "error",
    });
    if (response.status === 429) return "rateLimit";
    if (response.status === 400 || response.status === 422) return "invalid";
    if (!response.ok) return "unavailable";

    // A challenge or an HTML error page can also return 200. Only count
    // Formspree's JSON acknowledgement. Never display raw receiver messages.
    const data = await response.json().catch(() => null);
    if (data?.error || data?.errors?.length || data?.ok === false) return "rejected";
    if (data?.ok === true || (typeof data?.next === "string" && data.next.trim())) return null;
    return "unconfirmed";
  } catch {
    // The receiver might already have the request. Do not retry automatically.
    return "unconfirmed";
  } finally {
    clearTimeout(timer);
  }
}

export function useFormspree(fallbackMessage?: string) {
  const t = useT(UI).form;
  const [status, setStatus] = useState<FormspreeStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const attempt = useRef(0);

  async function submit(payload: Record<string, unknown>) {
    if (status === "submitting") return;
    const id = ++attempt.current;
    setStatus("submitting");
    setError(null);
    const failure = await send(payload);
    // Closing and reopening the dialog starts a fresh form.
    if (attempt.current === id) {
      setStatus(failure ? "error" : "success");
      setError(failure ? t.submissionErrors?.[failure] ?? fallbackMessage ?? t.genericError : null);
    }
    return !failure;
  }

  function reset() {
    ++attempt.current;
    setStatus("idle");
    setError(null);
  }

  return { status, error, submit, reset };
}
