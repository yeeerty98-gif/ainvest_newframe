import { useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SidebarContext } from './SidebarContext';
import './shell.css';

export interface AimeChatButtonProps {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  onNewChat?: () => void;
  active?: boolean;
  showTooltip?: boolean;
}
/** Automatically follows the surrounding AppShell sidebar state. */
export function AimeChatButton({label, icon, onClick, onNewChat, active = false, showTooltip = true}: AimeChatButtonProps) {
  const collapsed = useContext(SidebarContext);
  const [tip, setTip] = useState<{left: number; top: number} | null>(null);
  const showTip = (element: HTMLElement) => { const rect = element.getBoundingClientRect(); setTip({left: rect.right + 6, top: rect.top + rect.height / 2}); };
  if (collapsed) return <button type="button" className={`collapsed-action collapsed-chat${active ? " chat-active" : ""}`} aria-pressed={active} aria-label={label} data-tooltip={showTooltip ? label : undefined} onClick={onClick}><span className="aime-chat-custom-icon">{icon}</span></button>;
  return <div className={`chat-button${active ? " chat-active" : ""}`}>
    <button type="button" className="chat-main" aria-pressed={active} onClick={onClick}><span className="aime-chat-custom-icon">{icon}</span>{label}</button>
    <button type="button" className="chat-new" aria-label="New Chat" onClick={() => { setTip(null); onNewChat?.(); }} onMouseEnter={event => showTip(event.currentTarget)} onMouseLeave={() => setTip(null)} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) showTip(event.currentTarget); }} onBlur={() => setTip(null)}><img src={new URL('./assets/img.svg', import.meta.url).href} width="18" height="18" alt="" /></button>{tip && createPortal(<span className="chat-tooltip" role="tooltip" style={{left: tip.left, top: tip.top}}>New Chat</span>, document.body)}
  </div>;
}
