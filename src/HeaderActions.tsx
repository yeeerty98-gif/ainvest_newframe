import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './shell.css';

export interface HeaderAction {
  id: string;
  label: string;
  icon: ReactNode;
  showLabel?: boolean;
  /** Whether to show the tooltip on hover or keyboard focus. Defaults to true. */
  showTooltip?: boolean;
  content: ReactNode;
}
export function LoginButton({onClick}: {onClick?: () => void}) {
  return <button type="button" className="login" onClick={onClick}>Log In</button>;
}
function ActionButton({action, active, onSelect}: {action: HeaderAction; active: boolean; onSelect: (id: string) => void}) {
  const [tip, setTip] = useState<{x: number; y: number; alignRight: boolean; arrowOffset: number} | null>(null);
  const show = (element: HTMLElement) => { if (action.showTooltip === false) return; const rect = element.getBoundingClientRect(); const alignRight = rect.left + rect.width / 2 > window.innerWidth - 104; setTip({x: alignRight ? rect.right : rect.left + rect.width / 2, y: rect.bottom + 6, alignRight, arrowOffset: rect.width / 2}); };
  useEffect(() => { if (!tip) return; const hide = () => setTip(null); window.addEventListener('scroll', hide, true); window.addEventListener('resize', hide); return () => { window.removeEventListener('scroll', hide, true); window.removeEventListener('resize', hide); }; }, [tip]);
  return <><button type="button" className={`header-action${action.showLabel ? ' has-label' : ''}${active ? ' is-active' : ''}`} aria-label={action.label} aria-expanded={active} onMouseEnter={event => show(event.currentTarget)} onMouseLeave={() => setTip(null)} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) show(event.currentTarget); }} onBlur={() => setTip(null)} onClick={() => { setTip(null); onSelect(action.id); }}><span className="header-action-icon">{action.icon}</span>{action.showLabel && <span className="header-action-label">{action.label}</span>}</button>{tip && createPortal(<span role="tooltip" className="header-action-tooltip" style={{left: tip.x, top: tip.y, transform: tip.alignRight ? 'translateX(-100%)' : 'translateX(-50%)'}}><span className="header-tooltip-arrow" style={tip.alignRight ? {right: tip.arrowOffset - 3} : {left: 'calc(50% - 3px)'}}/>{action.label}</span>, document.body)}</>;
}
export function HeaderActions({actions, activeId, onSelect}: {actions: readonly HeaderAction[]; activeId?: string; onSelect: (id: string) => void}) {
  return <div className="header-actions">{actions.map(action => <ActionButton key={action.id} action={action} active={activeId === action.id} onSelect={onSelect}/>)}</div>;
}
