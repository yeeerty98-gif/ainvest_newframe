import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './shell.css';

export interface TopNavigationItem {
  id: string;
  label: string;
  /** Optional text color; items are black by default. */
  color?: CSSProperties['color'];
  disabled?: boolean;
}
export interface TopNavigationProps {
  items: readonly TopNavigationItem[];
  onSelect?: (id: string) => void;
}
/** Stateless navigation presentation; business code handles item clicks. */
export function TopNavigation({items, onSelect}: TopNavigationProps) {
  const navRef = useRef<HTMLElement>(null);
  const [scroll, setScroll] = useState({overflow: false, left: false, right: false});
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => setScroll({overflow: nav.scrollWidth > nav.clientWidth + 1, left: nav.scrollLeft > 0, right: nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 1});
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    Array.from(nav.children).forEach(child => observer.observe(child));
    nav.addEventListener('scroll', update);
    update();
    const onWheel = (event: WheelEvent) => {
      if (nav.scrollWidth <= nav.clientWidth) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const canScroll = delta < 0 ? nav.scrollLeft > 0 : nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 1;
      if (canScroll) { event.preventDefault(); nav.scrollLeft += delta; }
    };
    nav.addEventListener('wheel', onWheel, {passive: false});
    return () => { nav.removeEventListener('wheel', onWheel); nav.removeEventListener('scroll', update); observer.disconnect(); };
  }, [items]);
  return <div className="top-nav-wrap">{scroll.overflow && scroll.left && <button type="button" className="top-nav-arrow top-nav-arrow-left" aria-label="Scroll tabs left" disabled={!scroll.left} onClick={() => navRef.current?.scrollBy({left: -160, behavior: 'smooth'})}><img src={new URL('./assets/nav-chevron-left.svg', import.meta.url).href} width="16" height="16" alt="" /></button>}<nav ref={navRef} className="top-nav" aria-label="Main navigation">{items.map(item =>
    <button type="button" key={item.id} disabled={item.disabled} style={item.color ? {color: item.color} : undefined} onClick={() => onSelect?.(item.id)}>{item.label}</button>
  )}</nav>{scroll.overflow && scroll.right && <button type="button" className="top-nav-arrow top-nav-arrow-right" aria-label="Scroll tabs right" disabled={!scroll.right} onClick={() => navRef.current?.scrollBy({left: 160, behavior: 'smooth'})}><img src={new URL('./assets/nav-chevron-left.svg', import.meta.url).href} width="16" height="16" alt="" /></button>}</div>;
}
