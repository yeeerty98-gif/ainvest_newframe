import type { ComponentProps } from 'react';
import './shell.css';

export type TerminalProps = ComponentProps<'span'> & { prompt?: string };
export function Terminal({className = '', prompt = '>', ...props}: TerminalProps) {
  return <span role="status" className={`loading-terminal ${className}`} {...props}><span aria-hidden="true">{prompt}</span><span aria-hidden="true" className="loading-terminal-cursor"/><span className="loading-terminal-sr">Loading</span></span>;
}
