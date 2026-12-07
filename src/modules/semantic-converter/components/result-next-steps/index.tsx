import { useId } from 'react';
import { ArrowUpRight, CircleAlert, FileCheck2, RefreshCw } from 'lucide-react';
import { useHref, useT } from '../../../../i18n/LocaleContext';
import { SEMANTIC_CONVERTER_NEXT_STEPS } from '../../../../i18n/ui';
import type { IConversionResult } from '../../contracts';

export function ResultNextSteps({ result, importing, stale, onReview }: {
  result: IConversionResult; importing: boolean; stale: boolean; onReview: () => void;
}) {
  const t = useT(SEMANTIC_CONVERTER_NEXT_STEPS);
  const l = useHref();
  const heading = useId();
  const state = stale ? 'stale' : result.status !== 'blocked' && result.artifacts.length === 0 ? 'empty' : result.status;
  const Icon = stale ? RefreshCw : state === 'success' ? FileCheck2 : CircleAlert;
  const body = stale ? t.staleBody : state === 'empty' ? t.emptyBody : state === 'blocked' ? t.blockedBody : importing ? t.importBody : t.exportBody;
  return <section className="sc-next-steps" aria-labelledby={heading} data-result-state={state}>
    <div className="sc-next-copy">
      <Icon size={24} aria-hidden="true" />
      <div><h2 id={heading}>{t.title[state]}</h2><p>{body}</p></div>
    </div>
    <div className="sc-next-actions">
      {!stale && result.status !== 'success' && result.issues.length > 0 &&
        <button type="button" className="sc-button" onClick={onReview}>{t.diagnostics}</button>}
      <a href={l('/solutions/semantic-layer/')} target="_blank" rel="noopener noreferrer" aria-label={t.workflow + t.newTab}>{t.workflow}<ArrowUpRight size={15} aria-hidden="true" /></a>
      <a className="sc-next-demo" href={l('/book-a-demo/')} target="_blank" rel="noopener noreferrer" aria-label={t.demo + t.newTab}>{t.demo}<ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  </section>;
}
