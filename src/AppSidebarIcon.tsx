const paths: Record<string, string> = {
  folder: 'M2.5 5.5v10.5h15V7H10L8.5 5.5z',
  file: 'M5 2.5h7l3 3v12H5z M12 2.5v3.5h3 M7.5 9h5 M7.5 12h5',
  app: 'M3 3h6v6H3z M11 3h6v6h-6z M3 11h6v6H3z M11 11h6v6h-6z',
  more: 'M4 10h.01 M10 10h.01 M16 10h.01',
  charts: 'M3 3v14h14 M5.5 13l3-3 2.5 2 4.5-6 M13 6h2.5v2.5',
  market: 'M3.5 3.5h13v13h-13z M6 12l3-3 2.5 2.5L15 8 M12 8h3v3',
  watchlist: 'M10 2l2.2 4.5 5 .7-3.6 3.5.85 5L10 13.4l-4.45 2.3.85-5L2.8 7.2l5-.7z',
  news: 'M4 3.5h9v12.7a1.8 1.8 0 0 0 3.6 0V7H13 M4 3.5v12.7A1.8 1.8 0 0 0 5.8 18h9 M6.5 6.5h4 M6.5 9h4 M6.5 11.5h4 M6.5 14h4',
  screener: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z M13.2 6.8l-1.1 4.3-4.3 2.1 1.1-4.3z',
  portfolio: 'M3 5h14v11H3z M3 8h14 M11.5 11h3',
  scanner: 'M3 7V3h4 M13 3h4v4 M17 13v4h-4 M7 17H3v-4 M3 10h14',
  community: 'M12.5 6.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M3 17a6.5 6.5 0 0 1 13 0 M14 4a2.5 2.5 0 0 1 0 5 M15.5 11.5a5.5 5.5 0 0 1 2.5 5',
};

export function AppSidebarIcon({id}: {id: string}) {
  return <svg className="app-sidebar-icon" width="20" height="20" viewBox="0 0 20 20" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[id]}/>
  </svg>;
}
