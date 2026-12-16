import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { AppSidebarIcon } from './AppSidebarIcon';
import { StudioActionMenu } from './StudioActionMenu';
import { mockStudioActions } from './mock/studioActions';
import { mockAppItems } from './mock/sidebar';
import './pinned.css';
import type { GeneratedContent } from './BrowserTabs';

export type PinnedItem = { id: string; label: string; type: 'file' | 'app'; content?: GeneratedContent };

export function PinnedSection({items, onSelect, onRename, onDelete, onMove}: {
  items: readonly PinnedItem[];
  onSelect: (item: PinnedItem) => void;
  onRename: (id: string, label: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, index: number) => void;
}) {
  const [menu, setMenu] = useState<{id: string; anchor: HTMLElement} | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: string; pointer: number; x: number; y: number; grabOffset: number;
    element: HTMLElement; active: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (editing) { input.current?.focus(); input.current?.select(); }
  }, [editing]);

  function finishRename() {
    if (editing && draft.trim()) onRename(editing, draft.trim());
    setEditing(null);
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    if (!current.active) {
      if (Math.hypot(event.clientX - current.x, event.clientY - current.y) < 5) return;
      current.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = 'true';
      current.element.dataset.dragging = 'true';
    }
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-pinned-id]'));
    const from = rows.findIndex(row => row.dataset.pinnedId === current.id);
    if (from < 0) return;
    const container = event.currentTarget;
    const rect = container.getBoundingClientRect();
    if (event.clientY < rect.top + 20) container.scrollTop -= 12;
    if (event.clientY > rect.bottom - 20) container.scrollTop += 12;
    const draggedTop = event.clientY - rect.top + container.scrollTop - current.grabOffset;
    const halfway = (a: number, b: number) => (rows[a].offsetTop + rows[b].offsetTop) / 2;
    let target = from;
    if (draggedTop > rows[from].offsetTop) {
      while (target < rows.length - 1 && draggedTop > halfway(target, target + 1)) target++;
    } else {
      while (target > 0 && draggedTop < halfway(target, target - 1)) target--;
    }
    if (target !== from) {
      const positions = new Map(rows.filter(row => row !== current.element).map(row => [row, row.getBoundingClientRect().top]));
      flushSync(() => onMove(current.id, target));
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const [row, previousTop] of positions) {
          for (const animation of row.getAnimations()) {
            if (animation.id === 'pinned-reorder-slide') animation.cancel();
          }
          const distance = previousTop - row.getBoundingClientRect().top;
          if (Math.abs(distance) >= .5) row.animate(
            [{translate: `0 ${distance}px`}, {translate: '0 0'}],
            {id: 'pinned-reorder-slide', duration: 160, easing: 'ease-out'},
          );
        }
      }
    }
    current.element.style.transform = `translateY(${draggedTop - current.element.offsetTop}px)`;
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || drag.current.pointer !== event.pointerId) return;
    if (drag.current.active) {
      drag.current.element.style.removeProperty('transform');
      delete drag.current.element.dataset.dragging;
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  if (!items.length) return null;
  return <section className="pinned-section" aria-label="My Tools">
    <div className="sidebar-section-heading"><span>My Tools</span></div>
    <div className="pinned-list" ref={list} onPointerMove={pointerMove} onPointerUp={stopDrag}
      onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}>
      {items.map(item => <div className={`studio-row pinned-row${menu?.id === item.id ? ' menu-open' : ''}`} key={item.id} data-pinned-id={item.id}>
        {editing === item.id ? <div className="pinned-rename">
          <span className="sidebar-item-icon"><AppSidebarIcon id={item.type === 'app' && (item.id === 'charts' || mockAppItems.some(app => app.id === item.id)) ? item.id : item.type}/></span>
          <input ref={input} aria-label="Rename pinned item" value={draft} maxLength={120}
            onChange={event => setDraft(event.target.value)} onBlur={finishRename}
            onKeyDown={event => {
              if (event.key === 'Enter') { event.preventDefault(); finishRename(); }
              if (event.key === 'Escape') { event.preventDefault(); setEditing(null); }
            }}/>
        </div> : <button type="button" className="sidebar-item studio-item pinned-item"
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            const element = event.currentTarget.parentElement!;
            drag.current = {
              id: item.id, pointer: event.pointerId, x: event.clientX, y: event.clientY,
              grabOffset: event.clientY - element.getBoundingClientRect().top, element, active: false,
            };
          }}
          onClick={() => { if (!suppressClick.current) onSelect(item); }}>
          <span className="sidebar-item-icon"><AppSidebarIcon id={item.type === 'app' && (item.id === 'charts' || mockAppItems.some(app => app.id === item.id)) ? item.id : item.type}/></span><span className="pinned-label">{item.label}</span>
        </button>}
        {editing !== item.id && <button type="button" className="studio-more" aria-label={`More options for ${item.label}`}
          aria-haspopup="menu" aria-expanded={menu?.id === item.id}
          onClick={event => setMenu({id: item.id, anchor: event.currentTarget})}>
          <img src={new URL('./assets/ellipsis.svg', import.meta.url).href} width="20" height="20" alt=""/>
        </button>}
      </div>)}
    </div>
    {menu && <StudioActionMenu anchor={menu.anchor} actions={mockStudioActions} onClose={() => setMenu(null)} onAction={action => {
      const item = items.find(entry => entry.id === menu.id);
      if (!item) return;
      setMenu(null);
      if (action === 'rename') { setDraft(item.label); setEditing(item.id); }
      if (action === 'delete') onDelete(item.id);
      if (action === 'move-to-top') onMove(item.id, 0);
    }}/>}
  </section>;
}
