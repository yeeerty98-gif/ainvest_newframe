import type { ToolDemo } from '../toolDemo';
import { ChartsPage } from './ChartsPage';

export default {
  id: 'charts',
  Page: ChartsPage,
  scenes: [{id: 'default', label: '默认'}],
} satisfies ToolDemo;
