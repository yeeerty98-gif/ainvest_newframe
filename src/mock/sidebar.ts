/** 示例数据；业务接入时可替换为自己的数据源。 */
export const mockAimeItems = [
  { id: 'library', label: 'Library', icon: 'imgIcon1' },
  { id: 'profile', label: 'Profile', icon: 'imgIconContentAccountId' },
  { id: 'history', label: 'History', icon: 'imgIcon3', unread: true, exposed: true },
  { id: 'search-chat', label: 'Search Chat', icon: 'imgIcon2' },
  { id: 'automation', label: 'Automation', icon: 'imgIconContentTimeCircle', unread: true, exposed: true },
] as const;

export const mockAppItems = [
  { id: 'market', label: 'Market' },
  { id: 'watchlist', label: 'Watchlist' },
  { id: 'news', label: 'News' },
  { id: 'screener', label: 'Screener' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'scanner', label: 'Scanner' },
  { id: 'community', label: 'Community' },
] as const;

export const mockPinnedItems = [
  { id: 'pinned-market-brief', label: 'Market Brief', type: 'file' },
  { id: 'pinned-portfolio-review', label: 'Portfolio Review', type: 'file' },
  { id: 'pinned-earnings-tracker', label: 'Earnings Tracker', type: 'app' },
] as const;
