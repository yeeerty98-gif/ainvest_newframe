import { useEffect, useRef, useState } from 'react';
import type { Page } from './BrowserTabs';
import './generated-content.css';

export function SaveGeneratedDialog({page, onSave, onClose}: {
  page: Page;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(page.label);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    input.current?.focus();
    input.current?.select();
    return () => { if (element.open) element.close(); };
  }, []);

  return <dialog ref={dialog} className="save-generated-dialog" aria-labelledby="save-generated-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <form onSubmit={event => {
      event.preventDefault();
      const trimmed = name.trim();
      if (!trimmed) { setError('Enter a name.'); input.current?.focus(); return; }
      try { onSave(trimmed); } catch { setError('Unable to save in this browser.'); }
    }}>
      <h2 id="save-generated-title">Save to My Tools</h2>
      <label htmlFor="generated-name">Name</label>
      <input id="generated-name" ref={input} maxLength={120} value={name}
        onChange={event => { setName(event.target.value); setError(''); }} aria-describedby={error ? 'save-error' : undefined}/>
      {error && <p id="save-error" role="alert">{error}</p>}
      <div className="save-generated-actions">
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="submit">Save</button>
      </div>
    </form>
  </dialog>;
}

export function GeneratedPage({page}: {page: Page}) {
  if (!page.content) return null;
  return <article className="generated-page">
    <h1>{page.label}</h1>
    <p className="generated-notice">Aime 看板 · 演示</p>
    {page.content.answer && <p className="generated-prompt">{page.content.answer}</p>}
    {page.content.text && <p className="generated-prompt">{page.content.text}</p>}
    {page.content.files.length > 0 && <ul>{page.content.files.map((file, index) => <li key={index}>{file}</li>)}</ul>}
  </article>;
}
