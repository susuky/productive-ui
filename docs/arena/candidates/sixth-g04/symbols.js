const shapes={
  undo:'<path d="m8 4-6 6 6 6M2 10h13a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="m16 4 6 6-6 6m6-6H9a6 6 0 0 0 0 12h3"/>',
  printer:'<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11.5h1"/>',
  folder:'<path d="M2 6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20"/>',
  people:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 4a4 4 0 0 1 0 8m2 3a6 5 0 0 1 4 5"/>',
  saved:'<path d="m4 12 5 5L20 6"/>',
  swap:'<path d="M3 7h18l-5-5M21 17H3l5 5"/>',
  seed:'<path d="M3 10a9 9 0 0 1 15-5l3 3m0-6v6h-6M21 14A9 9 0 0 1 6 19l-3-3m0 6v-6h6"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  edit:'<path d="M4 15 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5"/>',
  tick:'<path d="m9 18 6-6-6-6"/>',
  download:'<path d="M12 2v13m-6-6 6 6 6-6M3 16v5h18v-5"/>',
  upload:'<path d="M12 15V2m-6 6 6-6 6 6M3 16v5h18v-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M10 2h4M12 5V2m7 6 2-2m-9 4v4l3 1"/>',
  lane:'<path d="M2 5h20M2 19h20M2 12h16m0-3v6"/>',
  scratch:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>'
}
export const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+shapes[k]+'</svg>'
