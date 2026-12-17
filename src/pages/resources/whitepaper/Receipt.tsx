import { ArrowLeft, MailOpen } from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { GUIDE } from "./content";
import "./style.css";
import "./receipt.css";

export default function Receipt() {
  const t = useT(GUIDE);
  const locale = useLocale();
  const l = useHref();
  return <SiteLayout className="guide-page">
    <section className="container guide-receipt" aria-labelledby="guide-inbox">
      <div className="guide-receipt-copy">
        <MailOpen className="guide-receipt-icon" aria-hidden="true" size={32} strokeWidth={1.65}/>
        <h1 id="guide-inbox">{t.checkInbox}</h1>
        <ol>
          <li><h2>{t.verify}</h2><p>{t.verifyBody}</p></li>
          <li><h2>{t.download}</h2><p>{t.downloadBody}</p></li>
        </ol>
        <div className="guide-receipt-help">
          <p><strong>{t.help}</strong> {t.missingMail}</p>
          <a href={l("/resources/semantic-layer-whitepaper/")}><ArrowLeft size={16} aria-hidden="true"/>{t.changeEmail}</a>
        </div>
      </div>
      <div className="guide-art">
        <div className="guide-rings" aria-hidden="true" />
        <img className="guide-receipt-cover" src={"/whitepaper/cover-" + locale + ".png"}
          width="653" height="924" alt={t.title + t.subject}/>
      </div>
    </section>
  </SiteLayout>;
}
