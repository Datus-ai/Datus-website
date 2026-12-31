import { useId, useMemo, useRef, useState } from 'react';
import yaml from 'js-yaml';
import { useT } from '../../../../i18n/LocaleContext';
import type { IArtifact } from '../../contracts';
import { downloadArtifacts } from '../../utils/artifacts';
import { queryHandoffCopy } from './copy';

const clients = { Codex: { url: 'codex://threads/new', command: 'codex app .' }, 'Claude Code': { url: 'claude://', command: 'claude --desktop' } };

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

export function QueryHandoff({ files }: { files: IArtifact[] }) {
  const t = useT(queryHandoffCopy);
  const [agent, setAgent] = useState<keyof typeof clients>('Codex');
  const prompt = useMemo(() => {
    if (!files.length) return '';
    const filename = files.length === 1 ? files[0].path.split('/').pop()! : 'ossie-model.zip';
    return t.request(filename, firstMetric(files));
  }, [files, t]);
  const isCodex = agent === 'Codex';
  const launchPrompt = prompt || t.setupRequest;
  const desktopUrl = isCodex
    ? `${clients.Codex.url}?prompt=${encodeURIComponent(launchPrompt)}`
    : clients[agent].url;
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  function prepare(client: keyof typeof clients) {
    setAgent(client);
    setNotice('');
    dialog.current?.showModal();
  }
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(launchPrompt);
      setNotice(t.copied);
    } catch {
      setNotice(t.manual);
      dialog.current?.querySelector('textarea')?.select();
    }
  }
  return <aside id="run-converted-model" className="sc-query-handoff">
    <h2>{t.title}</h2>
    <p>{files.length ? t.output : t.wait}</p>
    <div className="sc-query-actions">
      {Object.keys(clients).map(client => <button key={client} type="button" className="btn btn-ghost"
        onClick={() => prepare(client as keyof typeof clients)}>{client}</button>)}
      <a href="https://dosi.datus.ai/lineage/">{t.guide}</a>
    </div>
    <dialog ref={dialog} aria-labelledby={heading}>
      <h2 id={heading}>{t.titleFor(agent)}</h2>
      <p>{files.length ? (isCodex ? t.codexInstructions : t.instructions) : t.pending}</p>
      {files.length > 0 ?
        <button type="button" className="btn btn-ghost" onClick={() => downloadArtifacts(files, 'ossie-model').catch(() => setNotice(t.failed))}>{t.file}</button>
        : <a href="#converter" onClick={() => dialog.current?.close()}>{t.back}</a>}
      {(files.length > 0 || isCodex) && <textarea aria-label={t.prompt} value={launchPrompt} readOnly rows={files.length ? 8 : 4}/>}
      <div className="sc-query-actions">
        {(files.length > 0 || isCodex) && <button type="button" className="btn btn-ghost" onClick={copyPrompt}>{t.copy}</button>}
        <a className="btn btn-primary" href={desktopUrl} onClick={() => setNotice(t.launchHint)}>{t.open}</a>
        <button type="button" className="btn btn-ghost" onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>
      <p>{t.fallback(clients[agent].command)}</p>
      {notice && <p role="status">{notice}</p>}
    </dialog>
  </aside>;
}
