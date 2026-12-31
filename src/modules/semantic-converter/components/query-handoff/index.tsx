import { useId, useRef, useState } from 'react';
import yaml from 'js-yaml';
import { useT } from '../../../../i18n/LocaleContext';
import type { IArtifact } from '../../contracts';
import { downloadArtifacts } from '../../utils/artifacts';
import { queryHandoffCopy } from './copy';

const chats = { ChatGPT: 'https://chatgpt.com/', Claude: 'https://claude.ai/new' };

function firstMetric(files: IArtifact[]) {
  for (const file of files) {
    try {
      const model = yaml.safeLoad(file.content, { schema: yaml.JSON_SCHEMA });
      const metric = Array.isArray(model?.metrics) && model.metrics.find(
        (item: { name?: string } | null) => typeof item?.name === 'string' && item.name.trim(),
      );
      if (metric) return metric.name;
    } catch {
      // The runtime can inspect a multi-file or manually edited model.
    }
  }
  return '';
}

export function QueryHandoff({ files, importing }: { files: IArtifact[]; importing: boolean }) {
  const t = useT(queryHandoffCopy);
  const [agent, setAgent] = useState<keyof typeof chats>('ChatGPT');
  const [prompt, setPrompt] = useState('');
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  function prepare(client: keyof typeof chats) {
    setAgent(client);
    setNotice('');
    const filename = files.length === 1 ? files[0].path.split('/').pop()! : 'ossie-model.zip';
    setPrompt(t.request(filename, firstMetric(files)));
    dialog.current?.showModal();
  }
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      setNotice(t.manual);
      dialog.current?.querySelector('textarea')?.select();
    }
  }
  return <aside id="run-converted-model" className="sc-query-handoff">
    <h2>{t.title}</h2>
    <p>{!importing ? t.source : files.length ? t.output : t.wait}</p>
    <div className="sc-query-actions">
      {Object.keys(chats).map(client => <button key={client} type="button" className="btn btn-ghost"
        disabled={!files.length} onClick={() => prepare(client as keyof typeof chats)}>{client}</button>)}
      <a href="https://dosi.datus.ai/tutorials/first-metric-query/">{t.guide}</a>
    </div>
    <dialog ref={dialog} aria-labelledby={heading}>
      <h2 id={heading}>{t.titleFor(agent)}</h2>
      <p>{t.instructions}</p>
      <button type="button" className="btn btn-ghost" onClick={() => downloadArtifacts(files, 'ossie-model').catch(() => setNotice(t.failed))}>{t.file}</button>
      <textarea aria-label={t.prompt} value={prompt} readOnly rows={8}/>
      <div className="sc-query-actions">
        <a className="btn btn-primary" href={chats[agent]} target="_blank" rel="noopener noreferrer" onClick={copyPrompt}>{t.open}</a>
        <button type="button" className="btn btn-ghost" onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </dialog>
  </aside>;
}
