import { useContext } from 'react';
import { SidebarContext } from './SidebarContext';
import './shell.css';

export interface DownloadButtonProps {
  expandedImage: string;
  collapsedImage: string;
  label: string;
  onClick?: () => void;
}
/** Displays a caller-provided download image for the current sidebar state. */
export function DownloadButton({expandedImage, collapsedImage, label, onClick}: DownloadButtonProps) {
  const collapsed = useContext(SidebarContext);
  return <button type="button" className={`download-button ${collapsed ? 'download-button-collapsed' : 'download-button-expanded'}`} aria-label={label} onClick={onClick}><img src={collapsed ? collapsedImage : expandedImage} alt="" /></button>;
}
