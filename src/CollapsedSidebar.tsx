import type { ReactNode } from 'react';
import './shell.css';
import { AimeChatButton } from './AimeChatButton';
import { PromotionButton, type PromotionButtonProps } from './PromotionButton';
import { DownloadButton, type DownloadButtonProps } from './DownloadButton';
import { UserProfile, type UserProfileProps } from './UserProfile';
import { RewardsButton } from './RewardsButton';
import { CollapsedStudioSection, CollapsedAimeSection, type StudioSectionProps, type AimeSectionProps } from './SidebarSections';
export interface CollapsedAction { id: string; label: string; icon: string; showTooltip?: boolean; }
export function CollapsedSidebar({items, chatIcon, chatActive, studio, aime, pinned, appsSquare, onSelect}: {items: readonly CollapsedAction[]; chatIcon: ReactNode; chatActive?: boolean; studio?: StudioSectionProps; aime: AimeSectionProps; pinned?: StudioSectionProps; appsSquare?: ReactNode; onSelect?: (id: string) => void}) {
  return <nav className="collapsed-nav" aria-label="Sidebar shortcuts">{items.map(item => item.id.startsWith('divider') ? <div className="collapsed-divider" key={item.id}/> : item.id === 'aime' ? <CollapsedAimeSection key={item.id} {...aime}/> : item.id === 'studio' ? (studio ? <CollapsedStudioSection key={item.id} {...studio}/> : null) : item.id === 'apps-square' ? <span key={item.id} className="collapsed-apps-square">{appsSquare}{pinned && pinned.items.length > 0 && <span className="collapsed-divider" aria-hidden="true"/>}</span> : item.id === 'pinned' ? (pinned && pinned.items.length > 0 ? <span key={item.id} className="collapsed-pinned-group"><CollapsedStudioSection {...pinned}/></span> : null) : item.id === 'chat' ? <AimeChatButton key={item.id} label={item.label} icon={chatIcon} showTooltip={item.showTooltip} active={chatActive} onClick={() => onSelect?.(item.id)}/> : <button type="button" key={item.id} data-tooltip={item.showTooltip === false ? undefined : item.label} aria-label={item.label} className="collapsed-action" onClick={() => onSelect?.(item.id)}><img src={item.icon} width="24" height="24" alt=""/></button>)}</nav>;
}
export function CollapsedSidebarFooter({onAction, promotion, download, user}: {onAction?: (id: string) => void; promotion?: PromotionButtonProps; download: DownloadButtonProps; user: UserProfileProps}) {
 return <div className="collapsed-footer-content">{promotion && <PromotionButton {...promotion}/>}{user.loggedIn && <RewardsButton unread onClick={() => onAction?.('rewards')}/>}<DownloadButton {...download}/><UserProfile {...user}/></div>;
}
