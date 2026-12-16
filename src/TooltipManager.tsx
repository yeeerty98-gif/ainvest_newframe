import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type Tip = {text: string; left: number; top: number; side: 'right' | 'bottom'};
/** Shared tooltips for compact controls; data-tooltip supplies their text. */
export function TooltipManager() {
 const [tip, setTip] = useState<Tip | null>(null);
 useEffect(() => {
  let current: HTMLElement | null = null;
  const show = (element: HTMLElement) => {
   const text = element.dataset.tooltip;
   if (!text || element.matches(':disabled')) return;
   current = element;
   const rect = element.getBoundingClientRect();
   const side = element.closest('.shell-sidebar') ? 'right' : 'bottom';
   setTip({text, side, left: side === 'right' ? rect.right + 6 : Math.min(rect.left + rect.width / 2, window.innerWidth - 60), top: side === 'right' ? rect.top + rect.height / 2 : rect.bottom + 6});
  };
  const over = (event: MouseEvent) => { const element = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tooltip]') : null; if (element && element !== current) show(element); };
  const out = (event: MouseEvent) => { if (current && event.relatedTarget instanceof Node && current.contains(event.relatedTarget)) return; current = null; setTip(null); };
  const focus = (event: FocusEvent) => { const element = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-tooltip]') : null; if (element?.matches(':focus-visible')) show(element); };
  const hide = () => { current = null; setTip(null); };
  document.addEventListener('mouseover', over); document.addEventListener('mouseout', out); document.addEventListener('focusin', focus); document.addEventListener('focusout', hide); document.addEventListener('click', hide); window.addEventListener('scroll', hide, true); window.addEventListener('resize', hide);
  return () => { document.removeEventListener('mouseover', over); document.removeEventListener('mouseout', out); document.removeEventListener('focusin', focus); document.removeEventListener('focusout', hide); document.removeEventListener('click', hide); window.removeEventListener('scroll', hide, true); window.removeEventListener('resize', hide); };
 }, []);
 return tip ? createPortal(<span role="tooltip" className={`shared-tooltip is-${tip.side}`} style={{left: tip.left, top: tip.top}}>{tip.text}</span>, document.body) : null;
}
