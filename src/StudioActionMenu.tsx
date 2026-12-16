import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface StudioMenuAction { id: string; label: string; icon: ReactNode; disabled?: boolean }
export function StudioActionMenu({anchor, actions, onAction, onClose}: {anchor: HTMLElement; actions: readonly StudioMenuAction[]; onAction: (id: string) => void; onClose: () => void}) {
  const ref = useRef<HTMLDivElement>(null);
  const [menuWidth, setMenuWidth] = useState(120);
  const bounds = anchor.getBoundingClientRect();
  const height = Math.min(300, actions.length * 30 + 8, window.innerHeight - 8);
  const left = Math.max(4, Math.min(bounds.right + 4, window.innerWidth - menuWidth - 4));
  const top = Math.max(4, Math.min(bounds.top, window.innerHeight - height - 4));
  useLayoutEffect(() => { if (ref.current) setMenuWidth(ref.current.offsetWidth); }, [actions]);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    const outside = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node) && !anchor.contains(event.target as Node)) onClose(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { onClose(); anchor.focus(); } };
    const scroll = (event: Event) => { if (event.target instanceof Node && ref.current?.contains(event.target)) return; onClose(); };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', key); window.addEventListener('scroll', scroll, true); window.addEventListener('resize', scroll);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll, true); window.removeEventListener('resize', scroll); };
  }, [anchor, onClose]);
  return createPortal(<div ref={ref} className="studio-action-menu" role="menu" onMouseLeave={onClose} style={{left, top}}>{actions.map(action => <button type="button" role="menuitem" key={action.id} disabled={action.disabled} onClick={() => onAction(action.id)}><span className="studio-action-icon">{action.icon}</span><span>{action.label}</span></button>)}</div>, document.body);
}
