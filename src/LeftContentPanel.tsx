import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import './shell.css';

export function LeftContentPanel({children, title, onClose, width, onWidthChange, maxWidth, layer}: {children?: ReactNode; title?: string; onClose?: () => void; width: number; onWidthChange: (width: number) => void; maxWidth: number; layer: number}) {
 const panel = useRef<HTMLElement>(null);
 const [y, setY] = useState(0);
 const [dragging, setDragging] = useState(false);
 const clamp = (value: number) => { const available = panel.current?.parentElement?.clientWidth ?? 600; const max = Math.min(600, available, maxWidth); return Math.max(Math.min(340, max), Math.min(value, max)); };
 const updateY = (event: PointerEvent<HTMLDivElement>) => { const rect = event.currentTarget.getBoundingClientRect(); setY(Math.max(0, Math.min(rect.height, event.clientY - rect.top))); };
 return <aside ref={panel} className="shell-left-panel" aria-label="Aime Chat panel" style={{width, zIndex: layer}}>
   <div className="shell-panel-header shell-left-panel-header">{title && <strong className="aime-conversation-title" title={title}>{title}</strong>}<button type="button" aria-label="Close Aime Chat panel" onClick={onClose}><img className="panel-close-icon" src={new URL('./assets/panel-close.svg', import.meta.url).href} width="16" height="16" alt="" /></button></div>
   <div className="shell-panel-body">{children}</div>
   <div className={`panel-resize-handle left-panel-resize${dragging ? ' is-resizing' : ''}`} role="separator" aria-label="Resize left panel" aria-orientation="vertical" aria-valuenow={Math.round(width)} tabIndex={0} style={{'--resize-y': `${y}px`} as CSSProperties} onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); updateY(event); event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); }} onPointerMove={event => { updateY(event); if (event.currentTarget.hasPointerCapture(event.pointerId)) { const left = panel.current?.parentElement?.getBoundingClientRect().left; if (left !== undefined) onWidthChange(clamp(event.clientX - left)); } }} onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setDragging(false); }} onPointerCancel={() => setDragging(false)} onLostPointerCapture={() => setDragging(false)} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); onWidthChange(clamp(width + (event.key === 'ArrowRight' ? 10 : -10))); } }}/>
 </aside>;
}
