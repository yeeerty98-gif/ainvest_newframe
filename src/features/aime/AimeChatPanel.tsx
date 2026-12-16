import { useLayoutEffect, useRef, useState } from 'react';
import attach from '../../assets/aime-attach.svg';
import fast from '../../assets/aime-fast.svg';
import down from '../../assets/aime-down.svg';
import send from '../../assets/aime-send.svg';
import type { Page } from '../../BrowserTabs';
import './aime-chat.css';

export type Message = {
  text: string;
  files: string[];
  mode: string;
  id: string;
  answer?: string;
  answerStartedAt?: number;
  stage?: number;
  page?: Page;
  workflow?: string;
};

const thinkingStages = ['正在理解你的问题', '正在整理相关信息', '正在准备回答'];
export const ANSWER_CHARACTER_INTERVAL = 32;
export const ANSWER_FADE_DURATION = 240;

function AnimatedAnswer({text, startedAt}: {text: string; startedAt: number}) {
  const elapsed = Math.max(0, Date.now() - startedAt);
  return <p className="aime-answer-text" aria-label={text}>
    {Array.from(text).map((character, index) => <span key={index} aria-hidden="true"
      style={{animationDelay: `${index * ANSWER_CHARACTER_INTERVAL - elapsed}ms`}}>{character}</span>)}
  </p>;
}

export function AimeChatPanel({messages, onSubmit, onOpen}: {
  messages: Message[];
  onSubmit: (message: Pick<Message, 'text' | 'files' | 'mode'>) => void;
  onOpen: (page: Page) => void;
}) {
  const [text, setText] = useState('');
  const [mode, setMode] = useState('Fast');
  const [files, setFiles] = useState<File[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const canSend = Boolean(text.trim() || files.length);

  useLayoutEffect(() => {
    const log = history.current!;
    log.scrollTop = log.scrollHeight;
  }, [messages]);

  function submit() {
    if (!canSend) return;
    onSubmit({text: text.trim(), files: files.map(file => file.name), mode});
    setText('');
    setFiles([]);
    input.current?.focus();
  }

  return <>
    <div className="aime-messages" role="log" aria-label="Aime messages" ref={history}>
      {messages.map(message => (
        <div className="aime-exchange" key={message.id}>
          <div className="aime-message" title={message.mode}>
            {message.files.map((file, j) => <div key={j}>{file}</div>)}
            {message.text}
          </div>
          {!message.workflow && <div className="aime-answer">
            {!message.answer && <div className="aime-thinking" role="status" aria-label={thinkingStages[message.stage ?? 0]}>
              <div className="aime-thinking-track" aria-hidden="true"
                style={{transform: `translateY(-${(message.stage ?? 0) * 100 / thinkingStages.length}%)`}}>
                {thinkingStages.map(stage => <span key={stage} className="aime-thinking-stage">{stage}</span>)}
              </div>
            </div>}
            {message.answer && <AnimatedAnswer text={message.answer} startedAt={message.answerStartedAt ?? 0}/>}
            {message.page && <button type="button" className="aime-dashboard-link" onClick={() => onOpen(message.page!)}>
              <span className="aime-dashboard-icon" aria-hidden="true">▦</span>
              <span><strong>{message.page.label}</strong><small>打开看板</small></span>
              <span className="aime-dashboard-arrow" aria-hidden="true">›</span>
            </button>}
          </div>}
        </div>
      ))}
    </div>
    <form className="aime-composer" onSubmit={event => { event.preventDefault(); submit(); }}>
      {files.length > 0 && <div className="aime-attachments">
        {files.map((file, i) => (
          <button key={i} type="button" aria-label={`Remove ${file.name}`}
            onClick={() => setFiles(files.filter((_, index) => index !== i))}>
            <span>{file.name}</span> ×
          </button>
        ))}
      </div>}
      <textarea ref={input} rows={1} value={text} aria-label="Message Aime" placeholder="Write a message..."
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            submit();
          }
        }}/>
      <div className="aime-composer-tools">
        <input ref={picker} hidden type="file" multiple onChange={event => {
          setFiles([...files, ...Array.from(event.target.files ?? [])]);
          event.target.value = '';
        }}/>
        <button className="aime-attach" type="button" aria-label="Add attachment" onClick={() => picker.current?.click()}>
          <img src={attach} alt=""/>
        </button>
        <label className="aime-mode">
          <img src={fast} alt=""/>{mode}<img src={down} alt=""/>
          <select aria-label="Response mode" value={mode} onChange={event => setMode(event.target.value)}>
            <option>Fast</option>
            <option>Thinking</option>
          </select>
        </label>
        <button className="aime-send" disabled={!canSend} type="submit" aria-label="Send message">
          <img src={send} alt=""/>
        </button>
      </div>
    </form>
  </>;
}
