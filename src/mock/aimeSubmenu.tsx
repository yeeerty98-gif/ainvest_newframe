import type { SidebarSubmenuProps } from '../SidebarSubmenu';
import plus from '../assets/imgPlusSize16.svg';
import more from '../assets/ellipsis.svg';
export const mockAimeSubmenu: SidebarSubmenuProps = { sections: [{
  id: 'projects', title: 'Projects', headerIcon: <img src={plus} alt=""/>,
  items: [
    {id: 'aapl', label: 'How about AAPL', actionIcon: <img src={more} alt=""/>},
    {id: 'amzn', label: 'Do you think AMZN will decline?'},
    {id: 'research', label: 'Research and market analysis', actionIcon: <img src={more} alt=""/>},
  ],
}, {id: 'empty', title: 'Recent', items: []}] };
