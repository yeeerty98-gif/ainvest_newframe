import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SidebarContext } from './SidebarContext';
import './shell.css';

export interface PromotionPopover {
  image: string;
  title: ReactNode;
  button: ReactNode;
  onCardClick?: () => void;
  onTitleClick?: () => void;
}
export interface PromotionButtonProps {
  expandedImage: string;
  collapsedImage: string;
  label: string;
  onClick?: () => void;
  /** Omit to disable the hover popover. */
  popover?: PromotionPopover;
}
/** Displays a caller-provided promotion image for the current sidebar state. */
export function PromotionButton({expandedImage, collapsedImage, label, onClick, popover}: PromotionButtonProps) {
  const collapsed = useContext(SidebarContext);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [popoverHeight, setPopoverHeight] = useState(172);
  useLayoutEffect(() => { if (!anchor || !popoverRef.current) return; const el = popoverRef.current; const update = () => setPopoverHeight(el.offsetHeight); update(); const observer = new ResizeObserver(update); observer.observe(el); return () => observer.disconnect(); }, [anchor, popover]);
  const clear = () => { if (timer.current) clearTimeout(timer.current); };
  const close = () => { clear(); timer.current = setTimeout(() => setAnchor(null), 180); };
  useEffect(() => () => clear(), []);
  useEffect(() => { if (!anchor) return; const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') { setAnchor(null); anchor.focus(); } }; const reposition = () => setAnchor(null); window.addEventListener('keydown', dismiss); window.addEventListener('resize', reposition); return () => { window.removeEventListener('keydown', dismiss); window.removeEventListener('resize', reposition); }; }, [anchor]);
  const rect = anchor?.getBoundingClientRect();
  return <><button type="button" className={`promotion-button ${collapsed ? 'promotion-button-collapsed' : 'promotion-button-expanded'}`} aria-label={label} onClick={onClick} onMouseEnter={event => { if (popover) { clear(); setAnchor(event.currentTarget); } }} onMouseLeave={close} onFocus={event => { if (popover && event.currentTarget.matches(':focus-visible')) { clear(); setAnchor(event.currentTarget); } }} onBlur={event => { if (!popoverRef.current?.contains(event.relatedTarget as Node)) close(); }}><img src={collapsed ? collapsedImage : expandedImage} alt="" /></button>{popover && rect && createPortal(<div ref={popoverRef} className="promotion-popover" onClick={popover.onCardClick} style={{left: Math.max(4, Math.min(rect.right + 8, window.innerWidth - 204)), top: Math.max(4, Math.min(rect.top + rect.height / 2 - popoverHeight / 2, window.innerHeight - popoverHeight - 4))}} onMouseEnter={clear} onMouseLeave={close} onFocus={clear} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}><img className="promotion-popover-image" src={popover.image} alt=""/><div className="promotion-popover-title" onClick={event => { if (popover.onTitleClick) { event.stopPropagation(); popover.onTitleClick(); } }}>{popover.title}</div><div className="promotion-popover-action" onClick={event => event.stopPropagation()}>{popover.button}</div></div>, document.body)}</>;
}
