import { AimeChatPanel } from './features/aime/AimeChatPanel';
import { useAimeDemo } from './features/aime/useAimeDemo';
import { ToolPage } from './features/ToolPage';
import { useToolScenes } from './features/aime/useToolScenes';
import { ModeMenu } from './features/aime/ModeMenu';
import { GeneratedPage, SaveGeneratedDialog } from './SaveGeneratedDialog';
import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from './AppShell';
import { LaunchScreen } from './LaunchScreen';
import { TooltipManager } from './TooltipManager';
import { AimeChatButton } from './AimeChatButton';
import { DownloadButton } from './DownloadButton';
import { UserProfile, type UserProfileProps } from './UserProfile';
import { RewardsButton } from './RewardsButton';
import { CollapsedSidebar, CollapsedSidebarFooter } from './CollapsedSidebar';
import { SidebarSections, type StudioSectionProps } from './SidebarSections';
import { mockAimeItems, mockAppItems, mockPinnedItems } from './mock/sidebar';
import { BrowserTabs, NewTabPage, useBrowserTabs, type Page } from './BrowserTabs';
import { AppSidebarIcon } from './AppSidebarIcon';
import { PinnedSection, type PinnedItem } from './PinnedSection';
import { MobileNavigation } from './HeaderNavigation';
import type { HeaderAction } from './HeaderActions';
import { mockNavigationItems } from './mock/navigation';
import { mockAimeSubmenu } from './mock/aimeSubmenu';
import './shell.css';

const assets = import.meta.glob<string>('./assets/*', { eager: true, query: '?url', import: 'default' });
const asset = (name: string, extension = 'svg') => assets[`./assets/${name}.${extension}`];
function Icon({name, size = 20}: {name: string; size?: number}) { return <img className="icon" src={asset(name)} width={size} height={size} alt="" />; }
function ChatIcon() { return <><img src={asset('collapsed-imgFrame2147205175')} alt=""/><img src={asset('collapsed-img121','png')} alt=""/></>; }
const download = {expandedImage: asset('download-expanded'), collapsedImage: asset('collapsed-imgGroup1862'), label: 'Download'};
const rightActions: HeaderAction[] = [
 {id: 'recommendations', label: 'Recommendations', icon: <img className="recommendations-icon" src={asset('recommendations')} width={20} height={20} alt=""/>, content: <p>No recommendations yet.</p>},
 {id: 'notifications', label: 'Notifications', icon: <Icon name="img1Z"/>, content: <p>No notifications yet.</p>},
 {id: 'reminders', label: 'Reminders', icon: <span className="reminders-icon"><img src={asset("reminders")} alt=""/></span>, content: <p>No reminders yet.</p>},
];
function Demo() {
 const workspace = useBrowserTabs(mockAppItems.slice(0, 3));
 const scenes = useToolScenes(workspace.active);
 const aimeDemo = useAimeDemo(workspace.add, scenes);
 const {messages} = aimeDemo;
 const [savingPage, setSavingPage] = useState<Page | null>(null);
 function saveGenerated(page: Page, name: string) {
   if (!page.content) return;
   const item: PinnedItem = {id: page.id, label: name, type: 'file', content: page.content};
   const existing = pinnedItems.findIndex(entry => entry.id === item.id);
   const next = [...pinnedItems];
   if (existing >= 0) next[existing] = item;
   else next.unshift(item);
   localStorage.setItem('web-shell-pinned-items', JSON.stringify(next));
   localStorage.setItem('web-shell-pinned-apps-merged', '1');
   setPinnedItems(next);
   workspace.renamePage(item.id, name);
   aimeDemo.renamePage(item.id, name);
   setSavingPage(null);
 }

 const [pinnedItems, setPinnedItems] = useState<PinnedItem[]>(() => {
   const appItems: PinnedItem[] = [...mockAppItems, {id: 'charts', label: 'Charts'}].map(item => ({...item, type: 'app'}));
   try {
     const saved = localStorage.getItem('web-shell-pinned-items');
     if (saved !== null) {
       const parsed: unknown = JSON.parse(saved);
       if (Array.isArray(parsed) && parsed.every(item =>
         item && typeof item.id === 'string' && typeof item.label === 'string' &&
         (item.type === 'file' || item.type === 'app')
       )) {
         if (localStorage.getItem('web-shell-pinned-apps-merged') === '1') {
           if (localStorage.getItem('web-shell-pinned-charts-added') === '1' || parsed.some(item => item.id === 'charts')) return parsed;
           return [...parsed, {id: 'charts', label: 'Charts', type: 'app'}];
         }
         const ids = new Set(parsed.map(item => item.id));
         return [...parsed, ...appItems.filter(item => !ids.has(item.id))];
       }
     }
   } catch { /* Storage may be unavailable. */ }
   return [...mockPinnedItems.map(item => ({...item})), ...appItems];
 });
 useEffect(() => {
   try { localStorage.setItem('web-shell-pinned-items', JSON.stringify(pinnedItems)); localStorage.setItem('web-shell-pinned-apps-merged', '1'); localStorage.setItem('web-shell-pinned-charts-added', '1'); } catch { /* Storage may be unavailable. */ }
 }, [pinnedItems]);
 function movePinned(id: string, index: number) {
   setPinnedItems(current => {
     const from = current.findIndex(item => item.id === id);
     if (from < 0 || from === index) return current;
     const next = [...current];
     const [item] = next.splice(from, 1);
     next.splice(index, 0, item);
     return next;
   });
 }
 function renamePinned(id: string, label: string) {
   setPinnedItems(current => current.map(item => item.id === id ? {...item, label} : item));
   workspace.renamePage(id, label);
   aimeDemo.renamePage(id, label);
 }
 function openTool(item: PinnedItem) {
   workspace.open(item);
 }
 const pinnedSection = <PinnedSection items={pinnedItems} onSelect={openTool}
   onRename={renamePinned} onDelete={id => setPinnedItems(current => current.filter(item => item.id !== id))}
   onMove={movePinned}/>;
 const pinned: StudioSectionProps = {
   title: 'My Tools',
   titleIcon: <AppSidebarIcon id="folder"/>,
   items: pinnedItems.map(item => ({
     ...item, icon: <AppSidebarIcon id={item.type === 'app' && (item.id === 'charts' || mockAppItems.some(app => app.id === item.id)) ? item.id : item.type}/>, showExpandedIcon: true,
   })),
   showCollapsedItemIcons: false,
   collapsedTitleMenu: {sections: [{
     id: 'pinned', title: 'My Tools',
     items: pinnedItems.map(item => ({
       id: item.id, label: item.label,
       icon: <AppSidebarIcon id={item.type === 'app' && (item.id === 'charts' || mockAppItems.some(app => app.id === item.id)) ? item.id : item.type}/>,
       onClick: () => openTool(item),
     })),
   }]},
   onSelect: id => {
     const item = pinnedItems.find(entry => entry.id === id);
     if (item) openTool(item);
   },
 };
 const [chatOpen, setChatOpen] = useState(false);
 const user: UserProfileProps = {loggedIn: true, name: 'JJdumpling', avatar: 'J', plan: 'Free Plan'};
 const [aimeExpanded, setAimeExpanded] = useState(false);
 const aime = {items: mockAimeItems.map(item => ({...item, icon: <Icon name={item.icon}/>, submenu: item.id === 'automation' ? mockAimeSubmenu : undefined})), expanded: aimeExpanded, onExpandedChange: setAimeExpanded};
 return <><AppShell leftPanelTitle={messages.find(message => message.text.trim())?.text.replace(/\s+/g, ' ').trim()} leftPanel={<AimeChatPanel messages={messages} onSubmit={aimeDemo.submit} onOpen={workspace.open}/>} leftPanelOpen={chatOpen} onLeftPanelClose={() => setChatOpen(false)} collapsedFooter={<CollapsedSidebarFooter download={download} user={user}/>} sidebar={({collapsed}) => <>{collapsed ? <CollapsedSidebar chatIcon={<ChatIcon/>} chatActive={chatOpen} pinned={pinned} aime={aime} appsSquare={<button type="button" className="collapsed-action" aria-label="Tools Square" data-tooltip="Tools Square" onClick={() => workspace.add({id: "tools-square", label: "Tools Square"})}><AppSidebarIcon id="app"/></button>} onSelect={id => { if (id === "chat") setChatOpen(value => !value); else if (id === "new-chat") setChatOpen(true); }} items={[
 {id:'chat',label:'Aime',icon:''}, {id:'new-chat',label:'New chat',icon:asset('collapsed-imgFrame2147204266')}, {id:'divider1',label:'',icon:''}, {id:'aime',label:'Aime',icon:''}, {id:'apps-square',label:'Tools Square',icon:''}, {id:'pinned',label:'My Tools',icon:''}
 ]}/> : <><AimeChatButton label="Aime" icon={<ChatIcon/>} active={chatOpen} onClick={() => setChatOpen(value => !value)} onNewChat={() => setChatOpen(true)}/><SidebarSections aime={aime} pinned={pinnedSection} appsSquare={<button type="button" className="sidebar-item apps-square" onClick={() => workspace.add({id: "tools-square", label: "Tools Square"})}><span className="sidebar-item-icon"><AppSidebarIcon id="app"/></span><span>Tools Square</span></button>}/></>}</>} sidebarFooter={<div className="footer-demo"><DownloadButton {...download}/><div className="profile"><UserProfile {...user}/><RewardsButton unread/></div></div>} headerLeft={<BrowserTabs model={workspace}/>} headerSearch={workspace.active?.page?.content && <button type="button" className="save-generated-trigger" aria-label="Save to My Tools" onClick={() => setSavingPage(workspace.active!.page!)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3.5h11l3 3v14H5z M8 3.5v6h8v-6 M8 20.5v-7h8v7"/></svg><span>Save</span></button>} rightActions={rightActions}>
   <div key={workspace.active?.id ?? 'home'} role="tabpanel" id="workspace-page" aria-labelledby={`workspace-tab-${workspace.active?.id ?? 'home'}`}>
     {(!workspace.active?.page || workspace.active.page.id === 'tools-square') && <NewTabPage pages={mockAppItems} onOpen={workspace.open}/>}
     {workspace.active?.page?.content && <GeneratedPage page={workspace.active.page}/>}
     {workspace.active?.page && !workspace.active.page.content && <ToolPage id={workspace.active.page.id} scenario={scenes.sceneId} interaction={scenes.interaction}/>}
   </div>
 </AppShell>
 {savingPage && <SaveGeneratedDialog page={savingPage} onSave={name => saveGenerated(savingPage, name)} onClose={() => setSavingPage(null)}/>}
 <MobileNavigation menu={{items: mockNavigationItems}}/><ModeMenu label={scenes.sceneLabel} selected={scenes.sceneId} choices={scenes.choices} onSelect={scenes.chooseScene}/></>;

}
function App() {
 const [ready, setReady] = useState(false);
 const [revealing, setRevealing] = useState(false);
 const beginReveal = useCallback(() => setRevealing(true), []);
 const finish = useCallback(() => setReady(true), []);
 useEffect(() => { if (!ready) return; const timer = setTimeout(() => setRevealing(false), 1200); return () => clearTimeout(timer); }, [ready]);
 return <>{(revealing || ready) && <div className={revealing ? "startup-reveal" : undefined}><Demo/></div>}{!ready && <LaunchScreen onLeaving={beginReveal} onComplete={finish}/>}</>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><TooltipManager/><App /></React.StrictMode>);
