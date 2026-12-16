import type { ReactNode } from 'react';
import './shell.css';

export interface HeaderButtonProps {
  onClick?: () => void;
  disabled?: boolean;
}

export interface SymbolsButtonProps extends HeaderButtonProps {
  label?: ReactNode;
}

/** Opens a consumer-provided search experience; it is not an input. */
export function SymbolsButton({label = 'Symbols...', onClick, disabled}: SymbolsButtonProps) {
  return <button type="button" className="search" aria-label="Search symbols" onClick={onClick} disabled={disabled}>
    <img className="icon search-icon-regular" src={new URL('./assets/imgIconContentSearch.svg', import.meta.url).href} width="18" height="18" alt="" /><img className="icon search-icon-compact" src={new URL('./assets/search-compact.svg', import.meta.url).href} width="24" height="24" alt="" /><span>{label}</span><kbd className="search-shortcut" aria-label="Command K">⌘ K</kbd>
  </button>;
}

function TradingShortcut({label, icon, onClick, disabled}: HeaderButtonProps & {label: string; icon: string}) {
  return <button type="button" className="trading-shortcut" aria-label={label} data-tooltip={label} onClick={onClick} disabled={disabled}><img src={icon} width="20" height="20" alt=""/><span>{label}</span></button>;
}
export function PortfolioButton(props: HeaderButtonProps) {
  return <TradingShortcut {...props} label="Portfolio" icon={new URL('./assets/portfolio.svg', import.meta.url).href}/>;
}
export function TradeButton(props: HeaderButtonProps) {
  return <TradingShortcut {...props} label="Trade" icon={new URL('./assets/trade.svg', import.meta.url).href}/>;
}
