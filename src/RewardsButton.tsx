import { useContext } from 'react';
import { SidebarContext } from './SidebarContext';
import './shell.css';

export interface RewardsButtonProps {
  unread?: boolean;
  onClick?: () => void;
}
/** Fixed rewards icon with caller-controlled unread state. */
export function RewardsButton({unread = false, onClick}: RewardsButtonProps) {
  const collapsed = useContext(SidebarContext);
  return <button type="button" className={`rewards-button ${collapsed ? 'rewards-button-collapsed' : ''}`} aria-label={unread ? 'Rewards, unread' : 'Rewards'} data-tooltip="Rewards" onClick={onClick}>
    <img src={new URL('./assets/imgGift.svg', import.meta.url).href} width="20" height="20" alt="" />{unread && <span className="rewards-unread" aria-hidden="true"/>}
  </button>;
}
