import { ArrowRight } from "lucide-react";
import { useHref, useLocale, useT } from "../../i18n/LocaleContext";
import { UI } from "../../i18n/ui";
import { STUDIO_START_URL } from "../../config/nav";
import { studioCtaUrl } from "../../lib/studio-cta";
import { ANALYSIS_COPY } from "./analysis-copy";
import { PROVIDER_DOCS } from "./content";

export default function ModelsClosing({ tag }: { tag: string }) {
  const t = useT(ANALYSIS_COPY), ui = useT(UI), l = useHref(), locale = useLocale();
  return <section className="provider-section provider-closing"><div className="container"><h2>{t.closing}</h2><p>{t.closingLead}</p><div className="provider-actions">
    <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={15}/></a>
    <a className="btn btn-ghost" href={studioCtaUrl(STUDIO_START_URL,tag,locale)}>{ui.common.tryStudio}</a>
  </div><a className="provider-doc" href={PROVIDER_DOCS} target="_blank" rel="noopener noreferrer">{t.setupGuide}<ArrowRight size={14}/></a></div></section>;
}
