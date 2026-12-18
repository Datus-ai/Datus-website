import type { IIssue } from '../../contracts';
import { ConverterTips } from '../tips';

export function Diagnostics({ issues, datasetHint }: { issues: IIssue[]; datasetHint?: string }) {
  return (
    <div className="sc-diagnostics">
      {issues.map((issue, index) => {
        const remedy = issue.remedy || (issue.code === 'unknown_dataset' && issue.stage === 'input' ? datasetHint : undefined);
        return (
          <ConverterTips key={`${issue.code}-${index}`} type={issue.severity}>
            <p>{issue.message}</p>
            <code>{issue.location || issue.code}</code>
            {remedy && <p>{remedy}</p>}
          </ConverterTips>
        );
      })}
    </div>
  );
}
