import { localizePath, type Locale } from '../../../i18n/config';
import { EVALUATION_COPY, type EvaluationSettings } from './evaluationCopy';
export const cleanMetric = (value: string) => value.replace(/[^\p{L}\p{N} _./-]/gu,'').trim().slice(0,60);
export function evaluationPlan(settings:EvaluationSettings, locale:Locale) {
 const t=EVALUATION_COPY[locale],metric=cleanMetric(settings.metric)||t.defaultMetric;
 const rows=[t.steps.definition,settings.source==='other'?t.steps.otherExecution:t.steps.execution,t.steps[settings.consumer],t.steps[settings.access],t.steps.change];
 return rows.map(row=>({title:row.title,body:row.body.replaceAll('{metric}',metric).replaceAll('{source}',t.sourceLabels[settings.source])}));
}
export function evaluationMarkdown(settings:EvaluationSettings, locale:Locale) {
 const t=EVALUATION_COPY[locale],rows=evaluationPlan(settings,locale),metric=cleanMetric(settings.metric)||t.defaultMetric;
 return `# ${t.markdownTitle}\n\n${t.markdownStatus}\n\n## ${t.markdownScope}\n\n- ${t.markdownMetric}: ${metric}\n- ${t.markdownSource}: ${t.sourceLabels[settings.source]}\n- ${t.markdownConsumer}: ${t.consumerLabels[settings.consumer]}\n- ${t.markdownAccess}: ${settings.access==='roles'?t.roles:t.team}\n\n`+rows.map((r,i)=>`## ${i+1}. ${r.title}\n\n${r.body}\n\n`+t.evidenceFields.map(f=>`- ${f}`).join('\n')).join('\n\n')+'\n\nhttps://datus.ai'+localizePath('/solutions/semantic-layer/',locale)+'\n';
}
