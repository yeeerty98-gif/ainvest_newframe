import { useEffect, useRef, useState } from 'react';
import type { ToolScene } from '../toolDemo';

export function ModeMenu({label, selected, choices, onSelect}: {
  label: string;
  selected: string;
  choices: readonly ToolScene[];
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!control.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <div ref={control} className="demo-mode-control">
    <button type="button" className="demo-mode-trigger" aria-expanded={open} aria-haspopup="menu"
      onClick={() => setOpen(current => !current)}>模式：{label}</button>
    {open && <div className="demo-mode-menu" role="menu">
      {choices.map(choice => <button type="button" key={choice.id} role="menuitemradio"
        aria-checked={selected === choice.id} onClick={() => { onSelect(choice.id); setOpen(false); }}>
        {choice.label}{selected === choice.id && <span aria-hidden="true">✓</span>}
      </button>)}
    </div>}
  </div>;
}
