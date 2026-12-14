const shapes={
  check:'<path d="m4 12 5 5 11-11"/>',
  saved:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  undo:'<path d="M4 10h10a6 6 0 0 1 0 12" transform="translate(0 -2)"/><path d="m9 3-5 5 5 5"/>',
  redo:'<path d="M20 8H10a6 6 0 0 0 0 12"/><path d="m15 3 5 5-5 5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  reseed:'<path d="M4 10a8 8 0 0 1 14-4l2 3M20 4v5h-5M20 14a8 8 0 0 1-14 4l-2-3M4 20v-5h5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18M8 15h1m3 0h1"/>',
  pool:'<path d="M4 4v16M20 4v16M8 7h8m-8 5h8m-8 5h8M8 5v4m8 1v4m-8 1v4"/>',
  move:'<path d="M3 8h17l-5-5M21 16H4l5 5"/>',
  scratch:'<circle cx="12" cy="12" r="8.5"/><path d="m6 18 12-12"/>',
  edit:'<path d="M5 15 17 3l4 4L9 19l-5 1zM14 6l4 4"/>',
  file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5m-10 4h6m-6 4h4"/>',
  table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M10 9v12"/>',
  folder:'<path d="M2.5 19V5h7l3 3h9v11zM3 11h18"/>',
  lane:'<path d="M3 17h18m-18-5h11M3 7h7M18 8v8m-3-5 3-3 3 3"/>'
}
export const icon=(name,size=20)=>'<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>'
