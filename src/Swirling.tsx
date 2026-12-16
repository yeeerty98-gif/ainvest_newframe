import type { ComponentProps } from 'react';
import './shell.css';

export function Swirling(props: ComponentProps<'svg'>) {
  return <svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" role="status" aria-label="Loading" {...props}><circle className="loading-ui-swirling-circle" cx="400" cy="400" r="200" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="50"/></svg>;
}
