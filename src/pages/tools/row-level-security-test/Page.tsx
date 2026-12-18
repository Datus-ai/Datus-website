import { useState } from "react";
import {
  ArrowDown, ArrowRight, Check, CircleAlert, Database, Download, FileSpreadsheet, FileText,
  LockKeyhole, ShieldCheck, Table2,
} from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import { STUDIO_START_URL } from "../../../config/nav";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { studioCtaUrl } from "../../../lib/studio-cta";
import { TEST_COPY, TEST_PATH } from "./content";
import { cases, paths, roles, type Mode, type Result, type Role, type Surface } from "./example";
import { buildKit } from "./kit";
import { measure } from "./measure";
import "./style.css";

function Scope({ result, label, permitted }: { result: Result; label: string; permitted: string[] }) {
  const t = useT(TEST_COPY);
  return <div className="rls-scope">
    <h3>{label}</h3>
    <strong>{result.rate ?? t.deny}</strong>
    {result.rate ? <>
      <p>{t.customers.replace("{repeats}", String(result.repeats)).replace("{buyers}", String(result.buyers))}</p>
      <div className="rls-stores">
        {result.stores.map(store =>
          <span key={store} className={permitted.includes(store) ? "" : "rls-extra"}>{store}</span>)}
      </div>
      <div className="rls-count">{result.orderIds.length} {t.orders}</div>
    </> : <p>{t.noRows}</p>}
  </div>;
}

function TestMatrix() {
  const t = useT(TEST_COPY);
  const [mode, setMode] = useState<Mode>("mixed");
  const [selected, setSelected] = useState<{ role: Role; path: Surface }>({ role: "store", path: "agent" });
  const { role, path } = selected;
  const results = cases(mode);
  const current = results.find(r => r.role === role && r.path === path)!;
  const { expected, observed, match } = current;
  const reason = match ? (role === "unassigned" ? "blocked" : "scoped")
    : role === "unassigned" ? "missing" : path === "agent" ? "shared" : path === "dashboard" ? "cache" : "snapshot";

  return <div className="rls-workspace">
    <div className="rls-matrix">
      <div className="rls-modes" role="group" aria-label={t.controls}>
        {(["mixed", "scoped"] as const).map(value =>
          <button type="button" key={value} aria-pressed={mode === value} onClick={() => {
            setMode(value);
            measure("scenario");
          }}>{t.modes[value]}</button>)}
      </div>
      <table aria-label={t.controls}>
        <thead><tr><th scope="col">{t.viewer}</th>{paths.map(p =>
          <th scope="col" key={p}>{t.paths[p]}</th>)}</tr></thead>
        <tbody>{roles.map(viewer => <tr key={viewer}>
          <th scope="row">{t.roles[viewer]}</th>
          {results.filter(r => r.role === viewer).map(r => {
            const Icon = !r.match ? CircleAlert : r.expected.rate ? Check : LockKeyhole;
            const status = !r.match ? t.fail : r.expected.rate ? t.match : t.deny;
            const name = [t.roles[viewer], t.paths[r.path], status].join(" · ");
            return <td key={r.path}>
              <button type="button" aria-label={name} title={name} aria-pressed={r === current}
                className={r.match ? "rls-ok" : "rls-warning"}
                onClick={() => {
                  setSelected({ role: viewer, path: r.path });
                  measure("inspect");
                }}>
                <Icon size={19} aria-hidden="true" />
              </button>
            </td>;
          })}
        </tr>)}</tbody>
      </table>
      <div className="rls-legend">
        <span><Check size={15} />{t.match}</span>
        <span><CircleAlert size={15} />{t.fail}</span>
        <span><LockKeyhole size={14} />{t.deny}</span>
      </div>
      <p>{t.hint}</p>
    </div>
    <div className="rls-detail" aria-live="polite" aria-atomic="true">
      <div className="rls-heading">
        <h2>{t.roles[role]} · {t.paths[path]}</h2>
        <span className={match ? "rls-ok" : "rls-warning"}>{match ? t.match : t.fail}</span>
      </div>
      <p>{t.measure}</p>
      <div className="rls-side">
        <Scope result={expected} label={t.expected} permitted={expected.stores} />
        <Scope result={observed} label={t.observed} permitted={expected.stores} />
      </div>
      <div className={match ? "rls-ok rls-explain" : "rls-warning rls-explain"}>
        {match ? <ShieldCheck aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
        <p>{t.explanations[reason]}</p>
      </div>
    </div>
  </div>;
}

const files = [
  { Icon: Table2, name: "orders.csv" },
  { Icon: Database, name: "reference.sql" },
  { Icon: FileSpreadsheet, name: "checks.csv" },
];

function DownloadKit() {
  const t = useT(TEST_COPY).kit;
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");

  async function download() {
    setStatus("busy");
    try {
      const blob = await buildKit(t.docs);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "datus-rls-test-" + locale + ".zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      setStatus("idle");
      measure("download_request");
    } catch {
      setStatus("error");
    }
  }

  return <section className="rls-kit" id="test-kit" aria-labelledby="kit-title">
    <div className="container rls-split">
      <div>
        <span className="eyebrow">{t.eyebrow}</span>
        <h2 id="kit-title">{t.title}</h2>
        <ol>{t.steps.map(([title, detail]) =>
          <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol>
      </div>
      <div className="rls-files">
        {files.map(({ Icon, name }, i) => <div className="rls-file" key={name}>
          <Icon aria-hidden="true" /><div><code>{name}</code><p>{t.files[i]}</p></div>
        </div>)}
        <p>{t.intro}</p>
        <button type="button" className="btn btn-primary" onClick={download} disabled={status === "busy"}>
          <Download size={17} aria-hidden="true" />{status === "busy" ? t.loading : t.download}
        </button>
        {status === "error" && <p role="alert">{t.retry}</p>}
      </div>
    </div>
  </section>;
}

export default function RowSecurityPage() {
  const t = useT(TEST_COPY), ui = useT(UI), locale = useLocale(), l = useHref();
  return <SiteLayout className="rls">
    <Breadcrumb currentUrl={TEST_PATH} items={[
      { label: ui.nav.home, href: "/" },
      { label: ui.footer.security, href: "/security/" },
      { label: t.crumb },
    ]} />
    <section className="container rls-hero" aria-labelledby="rls-title">
      <div className="rls-intro">
        <div>
          <h1 id="rls-title">{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <a className="btn btn-primary" href="#test-kit">{t.kitLink} <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <TestMatrix />
      <p className="rls-disclosure">{t.sample}</p>
    </section>
    <DownloadKit />
    <section className="container rls-split rls-next" aria-labelledby="rls-next-title">
      <div>
        <span className="eyebrow">{t.next.eyebrow}</span>
        <h2 id="rls-next-title">{t.next.title}</h2>
        <p>{t.next.body}</p>
        <div className="rls-actions">
          <a className="btn btn-primary" href={l("/book-a-demo/")}>{t.next.demo} <ArrowRight size={16} aria-hidden="true" /></a>
          <a className="btn btn-ghost" href={studioCtaUrl(STUDIO_START_URL, "rls_test_studio", locale)}>{t.next.studio}</a>
        </div>
      </div>
      <div className="rls-links">
        {[
          { Icon: ShieldCheck, label: t.next.security, url: "/security/#security-controls" },
          { Icon: Table2, label: t.next.embed, url: "/solutions/embedded-analytics/" },
          { Icon: FileText, label: t.next.guide, url: "/blog/row-level-security-ai-analytics/" },
        ].map(({ Icon, label, url }) => <a key={url} href={l(url)}>
          <Icon size={20} aria-hidden="true" />{label}<ArrowRight size={16} aria-hidden="true" />
        </a>)}
      </div>
    </section>
    <FAQ currentUrl={TEST_PATH} items={t.faq} />
  </SiteLayout>;
}
