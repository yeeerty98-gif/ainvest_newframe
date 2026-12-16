import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import './browser-tabs.css';

export type GeneratedContent = { text: string; files: string[]; mode: string; answer?: string };
export type Page = { id: string; label: string; content?: GeneratedContent };
type Tab = { id: number; page?: Page };

export function useBrowserTabs(initialPages: readonly Page[]) {
  const nextId = useRef(initialPages.length || 1);
  const [tabs, setTabs] = useState<Tab[]>(() => initialPages.map((page, id) => ({id, page})));
  const [activeId, select] = useState<number | null>(initialPages.length ? 0 : null);
  const active = tabs.find(tab => tab.id === activeId);

  function add(page?: Page) {
    const id = nextId.current++;
    setTabs(previous => [...previous, {id, page}]);
    select(id);
  }

  function open(page: Page) {
    const match = tabs.find(tab => tab.page?.id === page.id);
    if (match) {
      if (active && !active.page) setTabs(tabs.filter(tab => tab !== active));
      select(match.id);
    } else if (active && !active.page) {
      setTabs(tabs.map(tab => tab === active ? {...tab, page} : tab));
    } else {
      add(page);
    }
  }

  function close(id: number) {
    const index = tabs.findIndex(tab => tab.id === id);
    if (id === activeId) select((tabs[index + 1] ?? tabs[index - 1])?.id ?? null);
    setTabs(tabs.filter(tab => tab.id !== id));
  }

  function move(from: number, to: number) {
    const reordered = [...tabs];
    reordered.splice(to, 0, ...reordered.splice(from, 1));
    setTabs(reordered);
  }

  function renamePage(id: string, label: string) {
    setTabs(previous => previous.map(tab =>
      tab.page?.id === id ? {...tab, page: {...tab.page, label}} : tab
    ));
  }

  return {tabs, active, select, open, add, close, move, renamePage};
}

export function PageIcon({page, size = 16}: {page: Page; size?: number}) {
  const paths: Record<string, string> = {
    watchlist: 'M12 3l2.8 5.7 6.3.9-4.5 4.4 1 6.3-5.6-3-5.6 3 1-6.3-4.5-4.4 6.3-.9z',
    news: 'M5 4h16v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h2M6 4v14M10 8h7M10 12h7M10 16h4',
    portfolio: 'M3 7h18v13H3zM9 7V4h6v3M3 12h18M11 12v2h2v-2',
    community: 'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20a8 7 0 0 1 16 0M17 5a3 3 0 0 1 0 6M19 14q3 1 3 5',
    'market': 'M3 19h18M6 6v9m-2-7h4v5H4zM13 3v10m-2-8h4v5h-4zM20 7v9m-2-7h4v5h-4z',
    'scanner': 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8',
    'screener': 'M5 3h10l4 4v5M5 3v18h7M8 8h4M8 12h3M19 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-1 2 3 3',
  };
  return <svg className="tab-page-icon" data-page={page.id} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[page.id] ?? 'M3 4h18v16H3zM3 9h18M8 9v11'}/>
  </svg>;
}

export function BrowserTabs({model}: {model: ReturnType<typeof useBrowserTabs>}) {
  const {tabs, active, select, add, move} = model;
  const home = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const dragging = useRef<{
    pointerId: number;
    tabId: number;
    element: HTMLElement;
    grabOffset: number;
  } | null>(null);
  const focusAfterChange = useRef(false);
  const previousTabCount = useRef(tabs.length);
  const beforeClose = useRef(new Map<Element, number>());

  function close(id: number) {
    // Capture the visible positions before removing a tab clamps the scroll offset.
    const strip = list.current!;
    for (const tab of Array.from(strip.children)) {
      beforeClose.current.set(tab, tab.getBoundingClientRect().left);
    }
    model.close(id);
  }

  useLayoutEffect(() => {
    const strip = list.current!;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const animation of strip.getAnimations({subtree: true})) {
      if (animation.id === 'tab-close-slide') animation.cancel();
    }
    const added = tabs.length > previousTabCount.current;
    previousTabCount.current = tabs.length;
    const button = active ? strip.querySelector<HTMLButtonElement>('[aria-selected="true"]') : home.current;
    const reveal = () => {
      if (active && !dragging.current) button?.parentElement?.scrollIntoView({block: 'nearest', inline: 'nearest'});
    };
    if (focusAfterChange.current) button?.focus({preventScroll: true});
    focusAfterChange.current = false;
    let width = strip.clientWidth;
    if (added && strip.scrollWidth > width && !reduceMotion) {
      strip.scrollTo({left: strip.scrollWidth - width, behavior: 'smooth'});
    } else {
      reveal();
    }
    if (beforeClose.current.size && !reduceMotion) {
      for (const tab of Array.from(strip.children)) {
        const previousLeft = beforeClose.current.get(tab);
        if (previousLeft === undefined) continue;
        const delta = previousLeft - tab.getBoundingClientRect().left;
        if (Math.abs(delta) < 0.5) continue;
        tab.animate(
          [{translate: `${delta}px`}, {translate: '0px'}],
          {id: 'tab-close-slide', duration: 200, easing: 'ease-out'}
        );
      }
    }
    beforeClose.current.clear();
    // Ignore the initial observation so it doesn't interrupt the new tab scroll.
    const observer = new ResizeObserver(() => {
      if (strip.clientWidth === width) return;
      width = strip.clientWidth;
      reveal();
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, [tabs, active]);

  function handleKey(event: KeyboardEvent, index: number) {
    const ids = [null, ...tabs.map(tab => tab.id)];
    const count = ids.length;
    const destinations: Record<string, number> = {
      ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count,
      Home: 0, End: count - 1,
    };
    const id = ids[index];
    const destination = destinations[event.key];
    if (event.key === 'Delete' && id !== null) {
      close(id);
    } else if (typeof destination === 'number' && destination !== index) {
      select(ids[destination]);
    } else {
      return;
    }
    event.preventDefault();
    focusAfterChange.current = true;
  }

  function reorder(event: PointerEvent<HTMLDivElement>) {
    const drag = dragging.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const strip = event.currentTarget;
    const from = tabs.findIndex(tab => tab.id === drag.tabId);
    if (from < 0) return;
    // Layout positions exclude the translation used to follow the pointer.
    const slotLeft = (index: number) => (strip.children[index] as HTMLElement).offsetLeft;
    const draggedLeft = event.clientX - strip.getBoundingClientRect().left + strip.scrollLeft - drag.grabOffset;
    const halfway = (a: number, b: number) => (slotLeft(a) + slotLeft(b)) / 2;
    let to = from;
    if (draggedLeft > slotLeft(from)) {
      while (to + 1 < tabs.length && draggedLeft > halfway(to, to + 1)) to++;
    } else {
      while (to > 0 && draggedLeft < halfway(to, to - 1)) to--;
    }

    if (from !== to) {
      const positions = new Map<Element, number>();
      for (const element of Array.from(strip.children)) {
        if (element !== drag.element) positions.set(element, element.getBoundingClientRect().left);
      }
      flushSync(() => move(from, to));
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const [element, previousLeft] of positions) {
          for (const animation of element.getAnimations()) {
            if (animation.id === 'tab-reorder-slide') animation.cancel();
          }
          const distance = previousLeft - element.getBoundingClientRect().left;
          if (Math.abs(distance) < 0.5) continue;
          element.animate([{translate: `${distance}px`}, {translate: '0px'}], {
            id: 'tab-reorder-slide', duration: 160, easing: 'ease-out',
          });
        }
      }
    }
    drag.element.style.transform = `translateX(${draggedLeft - slotLeft(to)}px)`;
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragging.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragging.current = null;
    drag.element.style.removeProperty('transform');
    drag.element.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }

  return <div className="browser-tabs">
    <div className="browser-tab-group" role="tablist" aria-label="Workspace tabs">
      <button ref={home} type="button" className="browser-tab-home" role="tab"
        id="workspace-tab-home" aria-label="Home" title="Home" aria-controls="workspace-page"
        aria-selected={!active} tabIndex={active ? -1 : 0}
        onClick={() => select(null)} onKeyDown={event => handleKey(event, 0)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5M5.5 9v11.5h13V9M10 20.5v-6h4v6"/>
        </svg>
      </button>
      <div ref={list} className="browser-tab-list" role="presentation"
        onPointerMove={reorder} onPointerUp={stopDrag} onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
        onWheel={event => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.currentTarget.scrollLeft += event.deltaY;
        }}>
        {tabs.map((tab, index) => {
          const label = tab.page?.label ?? 'New Tab';
          return <div key={tab.id} className="browser-tab" data-active={tab === active} role="presentation"
            onAuxClick={event => { if (event.button === 1) close(tab.id); }}>
            <button className="browser-tab-select" type="button" role="tab" title={label}
              onPointerDown={event => {
                if (event.button !== 0 || !event.isPrimary || event.pointerType === 'touch') return;
                const element = event.currentTarget.parentElement!;
                dragging.current = {
                  pointerId: event.pointerId,
                  tabId: tab.id,
                  element,
                  grabOffset: event.clientX - element.getBoundingClientRect().left,
                };
                // The strip stays mounted even when the tab moves to another slot.
                list.current!.setPointerCapture(event.pointerId);
                select(tab.id);
              }}
              id={`workspace-tab-${tab.id}`} aria-controls="workspace-page" aria-selected={tab === active}
              tabIndex={tab === active ? 0 : -1} onClick={() => select(tab.id)} onKeyDown={event => handleKey(event, index + 1)}>
              <span>{label}</span>
            </button>
            <button type="button" className="browser-tab-close" tabIndex={-1} aria-label={`Close ${label}`} onClick={() => close(tab.id)}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
            </button>
          </div>;
        })}
      </div>
    </div>
    <button type="button" className="browser-tab-add" aria-label="New tab" title="New tab" onClick={() => add()}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9h11M9 3.5v11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    </button>
  </div>;
}

export function NewTabPage({pages, onOpen}: {pages: readonly Page[]; onOpen: (page: Page) => void}) {
  return <div className="new-tab-page">
    <h2>Apps</h2>
    <div>{pages.map(page => <button type="button" key={page.id} onClick={() => onOpen(page)}>
      <PageIcon page={page}/>{page.label}
    </button>)}</div>
  </div>;
}
