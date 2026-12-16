import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react';
import './shell.css';
import { StudioActionMenu, type StudioMenuAction } from './StudioActionMenu';
import { SidebarSubmenu, type SidebarSubmenuProps } from './SidebarSubmenu';

export interface AimeItem {
  /** Stable identifier provided back to onSelect. */
  id: string;
  label: string;
  icon: ReactNode;
  unread?: boolean;
  submenu?: SidebarSubmenuProps;
  showTooltip?: boolean;
  /** Remains visible when the Aime section is collapsed. */
  exposed?: boolean;
  disabled?: boolean;
}
export interface StudioItem {
  showExpandedIcon?: boolean;
  showMenu?: boolean;
  id: string;
  label: string;
  icon?: ReactNode;
  showTooltip?: boolean;
  disabled?: boolean;
}
export interface AimeSectionProps {
  items: readonly AimeItem[];
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onSelect?: (id: string) => void;
}
export interface StudioSectionProps {
  items: readonly StudioItem[];
  title: ReactNode;
  titleIcon: ReactNode;
  showCollapsedItemIcons?: boolean;
  onTitleClick?: () => void;
  collapsedTitleMenu?: SidebarSubmenuProps;
  collapsedTitleMenuTrigger?: 'hover' | 'click';
  showCollapsedTitleTooltip?: boolean;
  showAdd?: boolean;
  showMore?: boolean;
  menuActions?: readonly StudioMenuAction[];
  onMenuAction?: (itemId: string, actionId: string) => void;
  onSelect?: (id: string) => void;
  onAdd?: () => void;
  onMore?: (id: string) => void;
}

/** Presentation only: the consumer owns navigation. */
export function AimeSection({items, onSelect}: AimeSectionProps) {
  return <nav className="sidebar-aime" aria-label="Aime">
    {items.map(item => <SidebarSubmenu key={item.id} submenu={item.submenu}><button type="button" className="sidebar-item aime-item" disabled={item.disabled} onClick={() => onSelect?.(item.id)}>
      <span className="sidebar-item-icon" aria-hidden="true">{item.icon}</span><span className="sidebar-item-label">{item.label}</span>{item.unread && <span className="sidebar-unread" aria-label="Unread"><img src={new URL('./assets/img1.svg', import.meta.url).href} width="16" height="16" alt="" /></span>}
    </button></SidebarSubmenu>)}
  </nav>;
}

function useStudioScrollbar(items: readonly StudioItem[], enabled = true) {
  const listRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({ height: 0, top: 0, visible: false });
  function updateScrollbar() {
    const el = listRef.current;
    if (!el) return;
    const visible = el.scrollHeight > el.clientHeight;
    const height = visible ? Math.max(24, el.clientHeight * el.clientHeight / el.scrollHeight) : 0;
    const top = visible ? (el.scrollTop / (el.scrollHeight - el.clientHeight)) * (el.clientHeight - height) : 0;
    setMetrics({ height, top, visible });
  }
  useEffect(() => {
    if (!enabled) return;
    const el = listRef.current;
    if (!el) return;
    updateScrollbar();
    const observer = new ResizeObserver(updateScrollbar);
    observer.observe(el);
    Array.from(el.children).forEach(child => observer.observe(child));
    return () => observer.disconnect();
  }, [items, enabled]);
  function dragScrollbar(event: PointerEvent<HTMLDivElement>) {
    const el = listRef.current;
    if (!el) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const startY = event.clientY;
    const startScroll = el.scrollTop;
    const travel = el.clientHeight - metrics.height;
    const move = (e: globalThis.PointerEvent) => { if (travel > 0) el.scrollTop = startScroll + (e.clientY - startY) * (el.scrollHeight - el.clientHeight) / travel; };
    const end = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }
  return {listRef, metrics, updateScrollbar, dragScrollbar};
}

/** Studio entries; add and click behavior are supplied by the consumer. */
export function StudioSection({items, title, showAdd = false, showMore = false, menuActions = [], onMenuAction, onSelect, onAdd, onMore}: StudioSectionProps) {
  const [menu, setMenu] = useState<{id: string; anchor: HTMLElement} | null>(null);
  const {listRef, metrics, updateScrollbar, dragScrollbar} = useStudioScrollbar(items);
  return <section className="sidebar-studio" aria-label={typeof title === 'string' ? title : 'Studio'}>
    <div className="sidebar-section-heading"><span>{title}</span>{showAdd && <button type="button" className="sidebar-add" aria-label="Add app" onClick={onAdd}><img src={new URL('./assets/imgPlusSize16.svg', import.meta.url).href} width="16" height="16" alt="" /></button>}</div>
    <div className="sidebar-studio-scroll"><div ref={listRef} onScroll={updateScrollbar} className="sidebar-studio-items">{items.map(item => <div className={`studio-row${showMore && item.showMenu !== false ? " has-more" : ""}${menu?.id === item.id ? " menu-open" : ""}`} key={item.id}><button type="button" className="sidebar-item studio-item" disabled={item.disabled} onClick={() => onSelect?.(item.id)}>
      {item.showExpandedIcon && <span className="sidebar-item-icon" aria-hidden="true">{item.icon}</span>}
      {item.label}
    </button>{showMore && item.showMenu !== false && <button type="button" className="studio-more" aria-label={`More options for ${item.label}`} disabled={item.disabled} aria-haspopup="menu" aria-expanded={menu?.id === item.id} onClick={event => { const anchor = event.currentTarget; onMore?.(item.id); setMenu(current => current?.id === item.id ? null : {id: item.id, anchor}); }}><img src={new URL('./assets/ellipsis.svg', import.meta.url).href} width="20" height="20" alt="" /></button>}</div>)}</div>{metrics.visible && <div className="sidebar-scrollbar" aria-hidden="true"><div className="sidebar-scrollbar-thumb" style={{ height: metrics.height, transform: `translateY(${metrics.top}px)` }} onPointerDown={dragScrollbar}/></div>}</div>
    {menu && menuActions.length > 0 && <StudioActionMenu anchor={menu.anchor} actions={menuActions} onClose={() => setMenu(null)} onAction={actionId => { onMenuAction?.(menu.id, actionId); setMenu(null); menu.anchor.focus(); }}/>}
  </section>;
}

/** Preserves the design's separation and spacing between both functional areas. */
export function SidebarSections({aime, studio, pinned, appsSquare}: {aime: AimeSectionProps; studio?: StudioSectionProps; pinned?: ReactNode; appsSquare?: ReactNode}) {
  const [internalExpanded, setInternalExpanded] = useState(aime.defaultExpanded ?? true);
  const aimeExpanded = aime.expanded ?? internalExpanded;
  const toggleAime = () => { const next = !aimeExpanded; if (aime.expanded === undefined) setInternalExpanded(next); aime.onExpandedChange?.(next); };
  const exposedItems = aime.items.filter(item => item.exposed);
  const visibleItems = aimeExpanded ? [...exposedItems, ...aime.items.filter(item => !item.exposed)] : exposedItems;
  const hasHiddenItems = aime.items.some(item => !item.exposed);
  return <div className="sidebar-sections"><AimeSection {...aime} items={visibleItems}/>{hasHiddenItems ? <button type="button" className="aime-section-toggle" aria-label={aimeExpanded ? 'Collapse Aime options' : 'Expand Aime options'} aria-expanded={aimeExpanded} onClick={toggleAime}><img className={aimeExpanded ? 'is-expanded' : ''} src={new URL('./assets/aime-chevron.svg', import.meta.url).href} width="12" height="10" alt=""/><span/></button> : <div className="sidebar-section-divider"/>}{appsSquare}{pinned}{studio && <StudioSection {...studio}/>}</div>;
}

/** Collapsed Studio entry: either a title shortcut or individual item shortcuts. */
export function CollapsedStudioSection({title, titleIcon, items, showCollapsedItemIcons = false, onTitleClick, onSelect, collapsedTitleMenu, collapsedTitleMenuTrigger, showCollapsedTitleTooltip}: StudioSectionProps) {
  const {listRef, metrics, updateScrollbar, dragScrollbar} = useStudioScrollbar(items, showCollapsedItemIcons);
  if (showCollapsedItemIcons) return <div className="collapsed-studio-scroll"><div ref={listRef} onScroll={updateScrollbar} className="collapsed-studio-items" aria-label="App shortcuts">{items.filter(item => item.icon != null).map(item => <button type="button" className="collapsed-action" key={item.id} data-tooltip={item.showTooltip === false ? undefined : item.label} aria-label={item.label} disabled={item.disabled} onClick={() => onSelect?.(item.id)}>{item.icon}</button>)}</div>{metrics.visible && <div className="sidebar-scrollbar" aria-hidden="true"><div className="sidebar-scrollbar-thumb" style={{height: metrics.height, transform: `translateY(${metrics.top}px)`}} onPointerDown={dragScrollbar}/></div>}</div>;
  return <SidebarSubmenu submenu={collapsedTitleMenu} trigger={collapsedTitleMenuTrigger}><button type="button" className="collapsed-action" aria-label={typeof title === 'string' ? title : 'Studio'} data-tooltip={(showCollapsedTitleTooltip ?? !(collapsedTitleMenu && (collapsedTitleMenuTrigger ?? 'hover') === 'hover')) ? (typeof title === 'string' ? title : 'Studio') : undefined} onClick={onTitleClick}>{titleIcon}</button></SidebarSubmenu>;
}

/** Compact Aime shortcuts, sharing expansion state with the expanded sidebar. */
export function CollapsedAimeSection({items, expanded = true, onExpandedChange, onSelect}: AimeSectionProps) {
  const exposed = items.filter(item => item.exposed);
  const hidden = items.filter(item => !item.exposed);
  const visible = expanded ? [...exposed, ...hidden] : exposed;
  return <div className="collapsed-aime-section"><div className="collapsed-aime-items">{visible.map(item => <SidebarSubmenu key={item.id} submenu={item.submenu}><button type="button" className="collapsed-action collapsed-aime-item" data-tooltip={(item.showTooltip ?? !item.submenu) ? item.label : undefined} aria-label={item.unread ? `${item.label}, unread` : item.label} disabled={item.disabled} onClick={() => onSelect?.(item.id)}><span>{item.icon}</span>{item.unread && <i aria-hidden="true"/>}</button></SidebarSubmenu>)}</div>{hidden.length > 0 && <button type="button" className="collapsed-aime-toggle" aria-label={expanded ? 'Collapse Aime options' : 'Expand Aime options'} aria-expanded={expanded} onClick={() => onExpandedChange?.(!expanded)}><img className={expanded ? 'is-expanded' : ''} src={new URL('./assets/aime-chevron.svg', import.meta.url).href} width="12" height="10" alt=""/><span/></button>}</div>;
}
