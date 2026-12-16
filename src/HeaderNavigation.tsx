import { useState } from 'react';
import { createPortal } from 'react-dom';
import { SymbolsButton, type SymbolsButtonProps } from './HeaderButtons';
import { TopNavigation, type TopNavigationProps } from './TopNavigation';

export interface HeaderNavigationProps {
  showMenu?: boolean;
  showSymbols?: boolean;
  onMobileAime?: () => void;
  symbols?: SymbolsButtonProps;
  menu: TopNavigationProps;
}
/** Header left area; display switches are independent of click handlers. */
export function HeaderNavigation({showMenu = true, showSymbols = true, onMobileAime, symbols, menu}: HeaderNavigationProps) {
  return <><div className="header-navigation-center">{showSymbols && <SymbolsButton {...symbols}/>}{showMenu && <div className="desktop-top-navigation"><TopNavigation {...menu}/></div>}</div>{showMenu && <MobileNavigation menu={menu} onMobileAime={onMobileAime}/>}</>;
}

export function MobileNavigation({menu, onMobileAime}: Pick<HeaderNavigationProps, 'menu' | 'onMobileAime'>) {
  const [expanded, setExpanded] = useState(false);
  const [mobileActive, setMobileActive] = useState('aime');
  return createPortal(<div className="mobile-bottom-navigation"><button className={`mobile-aime-entry${mobileActive === 'aime' ? ' is-active' : ''}`} aria-label="Aime Chat" aria-pressed={mobileActive === 'aime'} onClick={() => { setMobileActive('aime'); onMobileAime?.(); }}><img src={new URL('./assets/collapsed-imgFrame2147205175.svg', import.meta.url).href} alt=""/><img src={new URL('./assets/collapsed-img121.png', import.meta.url).href} alt=""/></button><div className="mobile-nav-pill"><nav className="mobile-nav-tabs" aria-label="Main navigation">{menu.items.filter(item => item.id !== 'aime' && item.id !== 'more').map(item => <button key={item.id} className={mobileActive === item.id ? 'is-active' : undefined} aria-pressed={mobileActive === item.id} disabled={item.disabled} onClick={event => {setMobileActive(item.id); event.currentTarget.scrollIntoView({behavior: 'smooth', block: 'nearest', inline: 'center'}); menu.onSelect?.(item.id);}}>{item.label}</button>)}</nav><span className="mobile-nav-divider"/><button className="mobile-nav-expand" aria-label={expanded ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><img src={new URL('./assets/aime-chevron.svg', import.meta.url).href} alt=""/></button></div>{expanded && <nav className="mobile-nav-menu" aria-label="All navigation">{menu.items.filter(item => item.id !== 'aime' && item.id !== 'more').map(item => <button key={item.id} className={mobileActive === item.id ? 'is-active' : undefined} aria-pressed={mobileActive === item.id} disabled={item.disabled} onClick={() => {setMobileActive(item.id); menu.onSelect?.(item.id); setExpanded(false);}}>{item.label}</button>)}</nav>}</div>, document.body);
}
