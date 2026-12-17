import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, X } from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import SiteLayout from "../../../components/SiteLayout";
import { useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { GUIDE } from "./content";
import RequestForm from "./RequestForm";
import "./style.css";

function BookPreview() {
  const locale = useLocale();
  const t = useT(GUIDE);
  const reader = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(1);
  const cover = "/whitepaper/cover-" + locale + ".png";
  const opening = "/whitepaper/opening-" + locale + ".png";

  function open() {
    setPage(1);
    reader.current?.showModal();
  }

  return <div className="guide-art">
    <div className="guide-rings" aria-hidden="true" />
    <button type="button" className="guide-book" onClick={open} aria-label={t.sample} aria-haspopup="dialog">
      <span className="guide-cover"><img src={cover} alt={t.cover} width="653" height="924" /></span>
    </button>
    <button type="button" className="guide-sample" onClick={open} aria-haspopup="dialog">
      <BookOpen size={17} aria-hidden="true" />{t.sample}
    </button>
    <dialog ref={reader} aria-label={t.sample} className="guide-reader"
      onClick={e => { if (e.target === e.currentTarget) reader.current?.close(); }}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") setPage(1);
        if (e.key === "ArrowRight") setPage(2);
      }}>
      <div className="guide-reader-controls">
        <button type="button" aria-label={t.sampleBack} disabled={page === 1} onClick={() => setPage(1)}><ArrowLeft size={18} /></button>
        <span aria-live="polite">{page} / 2</span>
        <button type="button" aria-label={t.sampleNext} disabled={page === 2} onClick={() => setPage(2)}><ArrowRight size={18} /></button>
        <button type="button" aria-label={t.sampleClose} onClick={() => reader.current?.close()}><X size={18} /></button>
      </div>
      <img src={page === 1 ? cover : opening} alt={page === 1 ? t.cover : t.sampleAlt} width="653" height="924" />
    </dialog>
  </div>;
}

export default function Whitepaper() {
  const t = useT(GUIDE);
  const ui = useT(UI);
  return <SiteLayout className="guide-page">
    <Breadcrumb currentUrl="/resources/semantic-layer-whitepaper/" items={[
      { label: ui.nav.home, href: "/" }, { label: ui.footer.resources, noSchema: true }, { label: ui.whitepaper },
    ]} />
    <section className="container guide-hero" aria-labelledby="guide-title">
      <div className="guide-intro">
        <h1 id="guide-title">{t.title}<span>{t.subject}</span></h1>
        <p className="guide-lead">{t.intro}</p>
      </div>
      <BookPreview />
      <RequestForm />
    </section>
  </SiteLayout>;
}
