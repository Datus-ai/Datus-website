import { Check } from 'lucide-react';
import { useT } from '../i18n/LocaleContext';
import { UI } from '../i18n/ui';
import './data-stack-picker.css';

// Keep vendor values stable in submissions; only the visible Other label is translated.
const DATA_STACKS = [
  'Snowflake', 'Databricks', 'BigQuery', 'Redshift', 'StarRocks', 'ClickHouse',
  'Doris', 'Greenplum', 'PostgreSQL', 'MySQL', 'Hive', 'Spark', 'Trino', 'Other',
];

type Props = { value: string[]; onChange: (value: string[]) => void; disabled?: boolean };
export default function DataStackPicker({ value, onChange, disabled = false }: Props) {
  const t = useT(UI).form;
  return <fieldset className="data-stack-picker" disabled={disabled}>
    <legend>{t.dataStack} <span>{t.optional}</span></legend>
    <div className="data-stack-picker__options">
      {DATA_STACKS.map(stack => {
        const selected = value.includes(stack);
        return <button key={stack} type="button" data-stack={stack} aria-pressed={selected}
          onClick={() => onChange(selected ? value.filter(item => item !== stack) : [...value, stack])}>
          <Check size={14} aria-hidden="true" style={{ opacity: selected ? 1 : 0 }}/>
          {stack === 'Other' ? t.other : stack}
        </button>;
      })}
    </div>
  </fieldset>;
}
