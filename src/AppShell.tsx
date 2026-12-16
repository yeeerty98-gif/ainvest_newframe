import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import './shell.css';
import { SidebarContext } from './SidebarContext';
import { HeaderActions, type HeaderAction } from './HeaderActions';
import { LeftContentPanel } from './LeftContentPanel';

export interface AppShellProps {
  sidebar: ReactNode | ((state: { collapsed: boolean }) => ReactNode);
  sidebarFooter?: ReactNode;
  collapsedFooter?: ReactNode;
  headerLeft?: ReactNode;
  headerSearch?: ReactNode;
  headerRight?: ReactNode;
  login?: ReactNode;
  tradingShortcuts?: ReactNode;
  rightActions?: readonly HeaderAction[];
  defaultRightActionId?: string;
  leftPanelOpen?: boolean;
  leftPanel?: ReactNode;
  leftPanelTitle?: string;
  onLeftPanelClose?: () => void;
  children?: ReactNode;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}
const SIDEBAR_PREFERENCE_KEY = 'web-shell-sidebar-collapsed';
function readSidebarPreference(): boolean | undefined {
  try { const value = window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY); return value === 'true' ? true : value === 'false' ? false : undefined; } catch { return undefined; }
}
/** Layout shell. Business slots accept arbitrary React elements and own their state. */
export function AppShell({ sidebar, sidebarFooter, collapsedFooter, headerLeft, headerSearch, headerRight, login, tradingShortcuts, rightActions = [], defaultRightActionId, leftPanelOpen = false, leftPanel, leftPanelTitle, onLeftPanelClose, children, collapsed, defaultCollapsed = false, onCollapsedChange }: AppShellProps) {
  const contentRef = useRef<HTMLElement>(null);
  const [panelWidth, setPanelWidth] = useState(() => typeof window !== "undefined" && window.innerWidth < 1280 ? 340 : 350);
  const [leftWidth, setLeftWidth] = useState(() => typeof window !== "undefined" && window.innerWidth < 1280 ? 340 : 420);
  const [contentWidth, setContentWidth] = useState(0);
  const [mobileView, setMobileView] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [frontPanel, setFrontPanel] = useState<'left' | 'right'>('left');
  const previousPanels = useRef({left: false, right: false});
  const [resizeY, setResizeY] = useState(0);
  const [resizing, setResizing] = useState(false);
  const clampPanelWidth = (width: number) => {
    const available = contentRef.current?.clientWidth ?? 520;
    const maximum = Math.min(600, Math.max(0, available - 370 - (leftPanelOpen ? 340 : 0) - 6 * (1 + Number(leftPanelOpen))));
    return Math.max(Math.min(340, maximum), Math.min(width, maximum));
  };
  const resizeRightPanel = (requested: number) => {
    const next = clampPanelWidth(requested);
    const increase = Math.max(0, next - panelWidth);
    if (leftPanelOpen && increase > 0) setLeftWidth(current => Math.max(340, current - increase));
    setPanelWidth(next);
  };
  const resizeLeftPanel = (requested: number) => {
    const available = contentRef.current?.clientWidth ?? 710;
    const maximum = Math.max(340, Math.min(600, available - 370 - (selectedAction ? 340 : 0) - 6 * (1 + Number(Boolean(selectedAction)))));
    const next = Math.max(340, Math.min(requested, maximum));
    const increase = Math.max(0, next - leftWidth);
    if (selectedAction && increase > 0) setPanelWidth(current => Math.max(340, current - increase));
    setLeftWidth(next);
  };
  const updateResizePosition = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setResizeY(Math.max(0, Math.min(rect.height, event.clientY - rect.top)));
  };
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const selectedAction = rightActions.find(action => action.id === activeAction) ?? (activeAction === '__custom' && headerRight ? {id: '__custom', label: 'Tools', content: null} : undefined);
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1279px)').matches);
  const [internal, setInternal] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1279px)').matches ? true : typeof window !== 'undefined' ? (readSidebarPreference() ?? defaultCollapsed) : defaultCollapsed);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1279px)');
    const update = () => { setCompact(media.matches); if (collapsed === undefined) setInternal(media.matches ? true : (readSidebarPreference() ?? defaultCollapsed)); };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [collapsed, defaultCollapsed]);
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)');
    const update = () => { if (collapsed === undefined) setInternal(true); };
    mobile.addEventListener('change', update);
    return () => mobile.removeEventListener('change', update);
  }, [collapsed]);
  const isCollapsed = collapsed ?? internal;
  function toggle() { const next = !isCollapsed; try { window.localStorage.setItem(SIDEBAR_PREFERENCE_KEY, String(next)); } catch { /* Storage may be unavailable. */ } if (collapsed === undefined) setInternal(next); onCollapsedChange?.(next); }
  useLayoutEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    const update = () => { setContentWidth(element.clientWidth); setMobileView(window.innerWidth < 768); };
    const observer = new ResizeObserver(update); observer.observe(element); window.addEventListener('resize', update); update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  useLayoutEffect(() => {
    const rightOpen = Boolean(selectedAction);
    const previous = previousPanels.current;
    const newLeft = leftPanelOpen && !previous.left;
    const newRight = rightOpen && !previous.right;
    previousPanels.current = {left: leftPanelOpen, right: rightOpen};
    const initialWidth = typeof window !== 'undefined' && window.innerWidth < 1280 ? 340 : 420;
    const currentLeftWidth = newLeft ? initialWidth : leftWidth;
    const rightInitialWidth = typeof window !== 'undefined' && window.innerWidth < 1280 ? 340 : 350;
    const currentRightWidth = newRight ? rightInitialWidth : panelWidth;
    if (newLeft) { setFrontPanel('left'); setLeftWidth(initialWidth); }
    if (newRight) { setFrontPanel('right'); setPanelWidth(rightInitialWidth); }
    if (mobileView || !contentWidth) return;
    const required = 370 + (leftPanelOpen ? currentLeftWidth + 6 : 0) + (rightOpen ? currentRightWidth + 6 : 0);
    if (required > contentWidth && !compact && !isCollapsed) {
      if (collapsed === undefined) setInternal(true);
      onCollapsedChange?.(true);
      if (collapsed === undefined) return;
    }
    const minimum = 370 + (leftPanelOpen ? 346 : 0) + (rightOpen ? 346 : 0);
    if (minimum > contentWidth && leftPanelOpen && rightOpen && (newLeft || newRight)) {
      if (newRight) onLeftPanelClose?.(); else setActiveAction(null);
      return;
    }
    let deficit = Math.max(0, required - contentWidth);
    if (rightOpen && deficit > 0) { const reduction = Math.min(deficit, currentRightWidth - 340); if (reduction > 0) { setPanelWidth(currentRightWidth - reduction); deficit -= reduction; } }
    if (leftPanelOpen && deficit > 0) { const reduction = Math.min(deficit, currentLeftWidth - 340); if (reduction > 0) { setLeftWidth(currentLeftWidth - reduction); deficit -= reduction; } }
    if (deficit > 0) { if (rightOpen) setActiveAction(null); else if (leftPanelOpen) onLeftPanelClose?.(); }
  }, [contentWidth, mobileView, leftPanelOpen, selectedAction, panelWidth, leftWidth, compact, isCollapsed, collapsed, onCollapsedChange, onLeftPanelClose]);
  useEffect(() => { if (!compact || isCollapsed) return; const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { if (collapsed === undefined) setInternal(true); onCollapsedChange?.(true); } }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [compact, isCollapsed, collapsed, onCollapsedChange]);
  return <div className={`app-shell ${isCollapsed ? 'is-collapsed' : ''} ${compact ? 'is-compact' : ''}`}>
    {compact && <div className="sidebar-rail-space" aria-hidden="true"/>}
    <SidebarContext.Provider value={isCollapsed}><aside className="shell-sidebar" aria-label="Sidebar" onClick={event => {
      if (!compact || isCollapsed || !(event.target instanceof Element)) return;
      if (event.target.closest('.sidebar-item, .chat-main, .chat-new, .aime-submenu-item')) {
        if (collapsed === undefined) setInternal(true);
        onCollapsedChange?.(true);
      }
    }}>
      <div className="shell-brand">{isCollapsed ? <button className="collapsed-expand" onClick={toggle} data-tooltip="Expand sidebar" aria-label="Expand sidebar" aria-expanded={false}><img className="collapsed-brand-icon ainvest-logo-image" src={new URL("./assets/ainvest-mark.svg", import.meta.url).href} alt="" /><img className="collapsed-expand-icon" src={new URL("./assets/imgSideOperationSize20.svg", import.meta.url).href} width="16" height="16" alt="" /></button> : <div className="shell-brand-row"><div className="shell-logo"><span className="ainvest-brand"><img src={new URL("./assets/ainvest-mark.svg", import.meta.url).href} alt=""/><img src={new URL("./assets/ainvest-wordmark.svg", import.meta.url).href} alt="AInvest"/></span></div><button className="shell-toggle" onClick={toggle} data-tooltip={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!isCollapsed}><img src={new URL("./assets/imgSideOperationSize20.svg", import.meta.url).href} width="16" height="16" alt="" /></button></div>}</div>
      <div className="shell-sidebar-content sidebar-transition-area">
        <div className={`sidebar-content-layer sidebar-expanded-layer ${isCollapsed ? 'sidebar-layer-hidden' : ''}`} {...(isCollapsed ? { inert: '' } : {})} aria-hidden={isCollapsed}><SidebarContext.Provider value={false}>{typeof sidebar === 'function' ? sidebar({ collapsed: false }) : sidebar}</SidebarContext.Provider></div>
        <div className={`sidebar-content-layer sidebar-collapsed-layer ${isCollapsed ? '' : 'sidebar-layer-hidden'}`} {...(!isCollapsed ? { inert: '' } : {})} aria-hidden={!isCollapsed}><SidebarContext.Provider value={true}>{typeof sidebar === 'function' ? sidebar({ collapsed: true }) : null}</SidebarContext.Provider></div>
      </div>
      <div className="sidebar-footer-transition">
        <div className={`sidebar-footer-layer shell-sidebar-footer ${isCollapsed ? 'sidebar-layer-hidden' : ''}`} {...(isCollapsed ? { inert: '' } : {})} aria-hidden={isCollapsed}><SidebarContext.Provider value={false}>{sidebarFooter}</SidebarContext.Provider></div>
        <div className={`sidebar-footer-layer collapsed-footer ${isCollapsed ? '' : 'sidebar-layer-hidden'}`} {...(!isCollapsed ? { inert: '' } : {})} aria-hidden={!isCollapsed}><SidebarContext.Provider value={true}>{collapsedFooter}</SidebarContext.Provider></div>
      </div>
    </aside></SidebarContext.Provider>
    <div className="shell-main" onPointerDown={() => { if (compact && !isCollapsed) { if (collapsed === undefined) setInternal(true); onCollapsedChange?.(true); } }}>
      <main ref={contentRef} className="shell-content">
        {leftPanelOpen && <LeftContentPanel title={leftPanelTitle} onClose={onLeftPanelClose} width={leftWidth} onWidthChange={resizeLeftPanel} maxWidth={Math.max(340, contentWidth - 370 - (selectedAction ? 340 : 0) - 6 * (1 + Number(Boolean(selectedAction))))} layer={mobileView ? (frontPanel === 'left' ? 1301 : 1300) : (frontPanel === 'left' ? 4 : 3)}>{leftPanel}</LeftContentPanel>}
        <div className="shell-content-primary">
          <header className="shell-header">
            <button type="button" className="mobile-menu-toggle" aria-label={isCollapsed ? "Open sidebar" : "Close sidebar"} aria-expanded={!isCollapsed} onPointerDown={event => event.stopPropagation()} onClick={toggle}><img src={new URL("./assets/mobile-menu.svg", import.meta.url).href} width="24" height="24" alt="" /></button>
            <span className="mobile-header-divider" aria-hidden="true"/>
            <div className="shell-header-left">{headerLeft}</div>
            <div className="shell-header-right">{headerSearch}{login}{tradingShortcuts && <div className="trading-shortcuts trading-shortcuts-wide">{tradingShortcuts}</div>}{(headerSearch || login || tradingShortcuts) && (rightActions.length > 0 || headerRight) && <span className="header-divider" aria-hidden="true"/>}<div className="header-desktop-actions"><HeaderActions actions={rightActions} activeId={activeAction ?? undefined} onSelect={id => { setFrontPanel('right'); setActiveAction(current => current === id ? null : id); }}/>{headerRight}</div>{(rightActions.length > 0 || headerRight) && <button type="button" className="mobile-actions-entry" aria-label="Open tools" aria-expanded={Boolean(selectedAction)} onClick={() => { if (selectedAction && frontPanel === 'right') { setActiveAction(null); return; } setFrontPanel('right'); setActiveAction(current => current ?? (rightActions.some(action => action.id === defaultRightActionId) ? defaultRightActionId! : rightActions[0]?.id ?? '__custom'));  }}><span className="mobile-actions-grid"><i/><i/><i/><i/></span></button>}</div>
          </header>
          <div className="shell-content-body">{children}</div>
        </div>
        {selectedAction && <aside className="shell-right-panel" aria-label={selectedAction.label} style={{width: panelWidth, zIndex: mobileView ? (frontPanel === 'right' ? 1301 : 1300) : (frontPanel === 'right' ? 4 : 3)}}><div className={`panel-resize-handle${resizing ? ' is-resizing' : ''}`} role="separator" aria-label="Resize right panel" aria-orientation="vertical" aria-valuenow={Math.round(panelWidth)} tabIndex={0} style={{'--resize-y': `${resizeY}px`} as CSSProperties} onPointerMove={event => { updateResizePosition(event); if (event.currentTarget.hasPointerCapture(event.pointerId)) { const right = contentRef.current?.getBoundingClientRect().right; if (right !== undefined) resizeRightPanel(right - event.clientX); } }} onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); updateResizePosition(event); event.currentTarget.setPointerCapture(event.pointerId); setResizing(true); }} onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setResizing(false); }} onPointerCancel={() => setResizing(false)} onLostPointerCapture={() => setResizing(false)} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); resizeRightPanel(panelWidth + (event.key === 'ArrowLeft' ? 10 : -10)); } }}/><div className="shell-panel-header"><strong className="right-panel-title">{selectedAction.label}</strong><div className="right-panel-mobile-actions"><HeaderActions actions={rightActions} activeId={activeAction ?? undefined} onSelect={id => { setActiveAction(id); setFrontPanel("right"); }}/>{headerRight}</div><button type="button" aria-label="Close panel" onClick={() => setActiveAction(null)}><img className="panel-close-icon" src={new URL('./assets/panel-close.svg', import.meta.url).href} width="16" height="16" alt="" /></button></div><div className="shell-panel-body">{selectedAction.content}</div></aside>}
      </main>
    </div>
  </div>;
}
