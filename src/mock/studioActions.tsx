import type { StudioMenuAction } from '../StudioActionMenu';
import rename from '../assets/menu-rename.svg';
import remove from '../assets/menu-delete.svg';
import top from '../assets/menu-top.svg';
export const mockStudioActions: readonly StudioMenuAction[] = [
  {id: 'rename', label: 'Rename', icon: <img src={rename} width="16" height="16" alt=""/>},
  {id: 'delete', label: 'Delete', icon: <img src={remove} width="16" height="16" alt=""/>},
  {id: 'move-to-top', label: 'Move to Top', icon: <img src={top} width="16" height="16" alt=""/>},
];
