const strokes={
 folder:'M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18',
 down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 share:'M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3',
 undo:'M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v1',
 redo:'m15 5 6 6-6 6m6-6H10a7 7 0 0 0-7 7v1',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',
 check:'m4 12 5 5L20 6', done:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-15 0 3 3 7-7',
 pencil:'m15 5 4 4m-16 12 1-5L17 3a1.8 1.8 0 0 1 2.5 0L21 4.5a1.8 1.8 0 0 1 0 2.5L8 20z',
 more:'M5 12h.01M12 12h.01M19 12h.01',
 duplicate:'M8 8h12v13H8zM4 16H3V3h12v1',
 trash:'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
 fit:'M4 6v12m16-12v12M7 12h10m-3-3 3 3-3 3m-4-6-3 3 3 3',
 warning:'M12 3 1.5 21h21zM12 9v5m0 3h.01'
}
export const icon = key => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='more'?3.7:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+strokes[key]+'"/></svg>'
for(const placeholder of document.querySelectorAll('[data-icon]'))placeholder.outerHTML=icon(placeholder.dataset.icon)
