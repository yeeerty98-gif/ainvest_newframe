import { useContext, type ReactNode } from 'react';
import { SidebarContext } from './SidebarContext';
import { GuestMenu, type AccountMenuActions } from './GuestMenu';
import './shell.css';

export type UserProfileProps =
  | { loggedIn: true; name: string; avatar: ReactNode; plan?: ReactNode; onClick?: () => void; menuActions?: AccountMenuActions }
  | { loggedIn: false; onLogin?: () => void };

/** UI only: authentication and user data are owned by the consumer. */
export function UserProfile(props: UserProfileProps) {
  const collapsed = useContext(SidebarContext);
  if (!props.loggedIn) return <GuestMenu>{collapsed ? <button type="button" className="user-guest-avatar" aria-label="Log in" onClick={props.onLogin}><img src={new URL('./assets/guest-person.svg', import.meta.url).href} alt="" /></button> : <button type="button" className="user-login" onClick={props.onLogin}>LogIn</button>}</GuestMenu>;
  return <GuestMenu loggedIn actions={props.menuActions}><button type="button" className={`user-profile ${collapsed ? 'user-profile-collapsed' : ''}`} onClick={props.onClick} aria-label={collapsed ? props.name : undefined}>
    <span className="user-avatar">{props.avatar}</span>{!collapsed && <span className="user-details"><span className="user-name">{props.name}</span>{props.plan && <span className="user-plan">{props.plan}</span>}</span>}
  </button></GuestMenu>;
}
