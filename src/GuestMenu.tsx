import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import themeIcon from './assets/theme.svg';
import feedbackIcon from './assets/feedback.svg';
import arrowIcon from './assets/chevron-right.svg';

export interface AccountMenuActions {
 onUsageRemaining?: () => void;
 onPersonalization?: () => void;
 onSettings?: () => void;
 onLogout?: () => void;
}
export function GuestMenu({children, onFeedback, loggedIn = false, actions}: {children: ReactNode; onFeedback?: () => void; loggedIn?: boolean; actions?: AccountMenuActions}) {
 const [anchor, setAnchor] = useState<HTMLElement | null>(null);
 const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
 const timer = useRef<ReturnType<typeof setTimeout>>();
 const menu = useRef<HTMLDivElement>(null);
 const trigger = useRef<HTMLDivElement>(null);
 const clear = () => { if (timer.current) clearTimeout(timer.current); };
 const close = () => { clear(); timer.current = setTimeout(() => setAnchor(null), 180); };
 useEffect(() => { const sync = () => setDark(document.documentElement.dataset.theme === 'dark'); window.addEventListener('app-theme-change', sync); return () => { window.removeEventListener('app-theme-change', sync); clear(); }; }, []);
 useEffect(() => { if (!anchor) return; const key = (event: KeyboardEvent) => { if (event.key === 'Escape') setAnchor(null); }; const outside = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) setAnchor(null); }; window.addEventListener('keydown', key); document.addEventListener('pointerdown', outside); return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside); }; }, [anchor]);
 const rect = anchor?.getBoundingClientRect();
 const setTheme = (value: boolean) => { const theme = value ? 'dark' : 'light'; document.documentElement.dataset.theme = theme; try { localStorage.setItem('web-shell-theme', theme); } catch {} window.dispatchEvent(new Event('app-theme-change')); };
 const action = (label: string, callback?: () => void, showArrow = false) => <button type="button" className="guest-feedback account-menu-action" onClick={() => { setAnchor(null); callback?.(); }}><span>{label}</span>{showArrow && <img src={arrowIcon} alt=""/>}</button>;
 return <div ref={trigger} className="guest-menu-trigger" onClick={e => { if (loggedIn) setAnchor(current => current ? null : e.currentTarget); }} onMouseEnter={e => { if (!loggedIn) { clear(); setAnchor(e.currentTarget); } }} onMouseLeave={() => { if (!loggedIn) close(); }} onFocus={e => { if (!loggedIn) { clear(); setAnchor(e.currentTarget); } }} onBlur={e => { if (!loggedIn && !e.currentTarget.contains(e.relatedTarget) && !menu.current?.contains(e.relatedTarget as Node)) close(); }}>{children}{rect && createPortal(<div ref={menu} className="guest-menu" style={{left: Math.max(4, Math.min(rect.left, window.innerWidth - 276)), bottom: window.innerHeight - rect.top + 6}} onMouseEnter={clear} onMouseLeave={() => { if (!loggedIn) close(); }} onBlur={e => { if (!loggedIn && !e.currentTarget.contains(e.relatedTarget) && !anchor?.contains(e.relatedTarget as Node)) close(); }}>{loggedIn && <><div className="account-menu-actions">{action('Usage remaining', actions?.onUsageRemaining, true)}{action('Personalization', actions?.onPersonalization, true)}{action('Settings', actions?.onSettings, true)}</div><div className="guest-divider"/></>}<div className="guest-appearance"><span className="guest-label"><img src={themeIcon} alt=""/>Appearance</span><div className="theme-switch" role="group" aria-label="Appearance"><button type="button" aria-pressed={!dark} onClick={() => setTheme(false)}>Light</button><button type="button" aria-pressed={dark} onClick={() => setTheme(true)}>Dark</button></div></div><div className="guest-divider"/>{loggedIn ? (actions?.onLogout ? action('Log out', actions.onLogout) : null) : <button type="button" className="guest-feedback" onClick={onFeedback}><span className="guest-label"><img src={feedbackIcon} alt=""/>Feedback</span><img src={arrowIcon} alt=""/></button>}</div>, document.body)}</div>;
}
