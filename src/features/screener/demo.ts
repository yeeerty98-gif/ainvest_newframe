import type { ToolDemo } from '../toolDemo';
import { ScreenerPage } from './ScreenerPage';

export default {
  id: 'screener',
  Page: ScreenerPage,
  scenes: [{id: 'default', label: '默认'}],
} satisfies ToolDemo;
