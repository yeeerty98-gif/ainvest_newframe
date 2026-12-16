import type { ToolDemo } from '../toolDemo';
import { WatchlistPage } from './WatchlistPage';

export default {
  id: 'watchlist',
  Page: WatchlistPage,
  scenes: [{id: 'default', label: '默认'}],
} satisfies ToolDemo;
