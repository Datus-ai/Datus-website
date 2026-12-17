import { ArrowRight, BookOpen, Database, GitBranch, Layers3, Sparkles } from "lucide-react";
import { useHref, useT } from "../../i18n/LocaleContext";
import { MODEL_CONTEXT } from "./business-context";

export default function BusinessContext({ consumer }: { consumer?: string }) {
  const t = useT(MODEL_CONTEXT), l = useHref();
  return <div className="model-context-diagram">
    <div className="model-context-source"><BookOpen size={25}/><h3>{t.source}</h3><p>{t.sourceBody}</p><ArrowRight className="model-context-arrow" size={21}/></div>
    <div className="model-context-definitions">
      <article><Layers3 size={22}/><h3>{t.semantic}</h3><p>{t.semanticBody}</p><small>{t.semanticExample}</small><a href={l("/solutions/semantic-layer/")}>{t.semanticLink}<ArrowRight size={13}/></a></article>
      <article><GitBranch size={22}/><h3>{t.ontology}</h3><p>{t.ontologyBody}</p><small>{t.ontologyExample}</small><a href={l("/solutions/ontology/")}>{t.ontologyLink}<ArrowRight size={13}/></a></article>
    </div>
    <div className="model-context-consumer"><Sparkles size={25}/><h3>{consumer || t.consumer}</h3><p>{t.consumerBody}</p><div className="model-context-execution"><Database size={16}/><span>{t.execution}</span></div><small>{t.review}</small></div>
  </div>;
}
