const paths={
  house:'<path d="M3 11 12 3l9 8M5 10v11h14V10M9 21v-7h6v7"/>',
  map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5ZM9 3v16M15 5v16"/>',
  bag:'<rect x="5" y="7" width="14" height="15" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M5 15h14M9 15v4h6v-4"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>',
  settings:'<path d="M5 3v18M12 3v18M19 3v18M2 8h6M9 16h6M16 8h6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  tools:'<path d="m4 4 4 4-2 2-4-4 1-3Zm4 6 12 11M17 3a5 5 0 0 0-5 7L3 19l2 2 9-9A5 5 0 0 0 21 7l-4 3-3-3Z"/>',
  medical:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 7v10M7 12h10"/>',
  bed:'<path d="M3 18V9M3 15h18v3M3 18h18M7 15v-4h4a3 3 0 0 1 3 3v1M14 12h5a2 2 0 0 1 2 2v1"/>',
  shield:'<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3Z"/>',
  food:'<path d="M3 13h18a9 9 0 0 1-18 0ZM8 6c-2 2 2 2 0 4M12 4c-2 2 2 2 0 4M16 6c-2 2 2 2 0 4"/>',
  water:'<path d="M12 3c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13Z"/>',
  fuel:'<rect x="5" y="6" width="14" height="15" rx="2"/><path d="M9 6V3h6v3M7 10l10 7M17 10 7 17"/>',
  material:'<path d="m3 10 13-6 5 4v7L8 21l-5-4v-7Zm0 0 5 4 13-6M8 14v7"/>',
  store:'<path d="M3 9h18l-2-5H5L3 9Zm1 0v12h16V9M9 21v-7h6v7"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>'
};
export function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]||paths.house}</svg>`;}
