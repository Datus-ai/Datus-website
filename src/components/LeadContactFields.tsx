import { useT } from "../i18n/LocaleContext";
import { UI } from "../i18n/ui";

// Include only fields rendered by this form. Keep the number as entered,
// including any leading zeros and international dialing prefix.
export function readLeadContact(form: HTMLFormElement) {
  const data = new FormData(form);
  if (!data.has("phone")) return {};
  const phone = String(data.get("phone")).trim();
  const wechat = String(data.get("wechat") ?? "").trim();
  return wechat ? { phone, wechat } : { phone };
}

export function LeadContactFields({ prefix, showNotice = true }: { prefix: string; showNotice?: boolean }) {
  const { additionalContact: t, optional } = useT(UI).form;
  if (!t) return null;

  return (
    <div className="lead-contacts">
      <div>
        <label htmlFor={prefix + "-phone"}>{t.phone} <span aria-hidden="true">*</span></label>
        <input
          id={prefix + "-phone"}
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={40}
          pattern="(?=(?:\D*\d){6})\s*\+?[\d\s\(\)（）\-]+"
          title={t.phoneHint}
        />
      </div>
      <div>
        <label htmlFor={prefix + "-wechat"}>{t.wechat}{optional}</label>
        <input id={prefix + "-wechat"} name="wechat" type="text" autoComplete="off" maxLength={64} />
      </div>
      {showNotice && <p>{t.notice}</p>}
    </div>
  );
}
