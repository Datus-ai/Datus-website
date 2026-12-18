import { useRef, useState } from 'react';
import { Braces, Download, Sparkles, X } from 'lucide-react';
import { useT } from '../../i18n/LocaleContext';
import SolutionClickHint from '../solutions/semantic-layer/SolutionClickHint';
import { exampleSql, lucas, percent, premier, usd } from './sample';
import { sampleCopy } from './sampleCopy';
import './sample.css';

const daniel = premier.find(customer => customer.full_name === 'Daniel Brooks')!;

export default function ChatSample() {
  const t = useT(sampleCopy);
  const [question, setQuestion] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const message = useRef<HTMLParagraphElement>(null);
  function ask(index: number) {
    setQuestion(index);
    // On narrow screens the follow-up controls can be a screen below the question.
    message.current?.scrollIntoView({ block: 'nearest' });
  }

  const columns = question === 2 ? t.comparison : t.columns;
  const customers = question === 1 ? [lucas, daniel] : premier;
  const rows = question === 2 ? [
    [t.orderBasis, `${lucas.returned_orders} / ${lucas.orders}`, percent(lucas.returned_orders / lucas.orders), t.no],
    [t.unitBasis, `${lucas.returned_units} / ${lucas.delivered_units}`, percent(lucas.returned_units / lucas.delivered_units), t.yes],
  ] : customers.map(c => [
    c.full_name, usd(c.margin!), c.orders, percent(c.returned_orders / c.orders),
  ]);

  return (
    <div className="sample-chat">
      <div className="sample-chat__bar">
        <span><Sparkles size={17} aria-hidden="true" />Datus Agent</span>
        <small>{t.source}</small>
      </div>
      <div className="sample-chat__body">
        <div aria-live="polite" aria-atomic="true">
          <p ref={message} className="sample-chat__question">{t.questions[question]}</p>
          <p className="sample-chat__reply">{t.answers[question]}</p>
          <table aria-label={t.questions[question]}>
            <thead>
              <tr>{columns.map(col => <th scope="col" key={col}>{col}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map(([name, ...values]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {values.map((value, i) => <td key={columns[i + 1]}>{value}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sample-chat__rule">
          <span>{t.rule}</span>
          <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
            <Braces size={15} aria-hidden="true" />{t.sql}
          </button>
        </div>
      </div>
      <div className="sample-chat__prompts" role="group" aria-label={t.ask}>
        {t.prompts.map((prompt, i) => (
          <button key={prompt} type="button" aria-pressed={question === i} onClick={() => ask(i)}>
            {prompt}
            {question + 1 === i && <SolutionClickHint />}
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="sample-chat__sql" aria-labelledby="sample-sql-title">
        <div className="sample-chat__bar">
          <strong id="sample-sql-title">Northstar · DuckDB SQL</strong>
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p>{t.explain}</p>
        <a className="btn btn-primary btn-sm" download="northstar-premier.sql"
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(exampleSql)}`}>
          <Download size={16} aria-hidden="true" />{t.download}
        </a>
        <pre dir="ltr"><code>{exampleSql}</code></pre>
      </dialog>
    </div>
  );
}
