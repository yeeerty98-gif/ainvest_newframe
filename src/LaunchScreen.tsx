import { useEffect, useState } from 'react';
import parentMark from './assets/launch-parent-mark.svg';
import parentWordmark from './assets/launch-parent-wordmark.svg';
import './shell.css';
import { Swirling } from './Swirling';

/** Visual startup sequence for the preview. */
export function LaunchScreen({onComplete, onLeaving}: {onComplete: () => void; onLeaving: () => void}) {
 const [leaving, setLeaving] = useState(false);
 useEffect(() => {
  let frame = 0;
  let timer: ReturnType<typeof setTimeout>;
  const start = performance.now();
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1800;
  const tick = (now: number) => {
   const value = duration === 0 ? 100 : Math.min(100, Math.floor((now - start) / duration * 100));
   if (value < 100) frame = requestAnimationFrame(tick);
   else { onLeaving(); setLeaving(true); timer = setTimeout(onComplete, duration === 0 ? 0 : 450); }
  };
  frame = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
 }, [onComplete, onLeaving]);
 return <div className={`launch-screen${leaving ? ' is-leaving' : ''}`}><div className="launch-content"><div className="launch-copyright">Copyright 2026 AInvest Fintech Inc. All rights reserved.</div><div className="launch-center"><div className="launch-ainvest"><img src={parentMark} alt=""/><img src={parentWordmark} alt="AInvest"/></div><div className="launch-terminal"><Swirling className="launch-spinner"/></div></div></div></div>;
}
