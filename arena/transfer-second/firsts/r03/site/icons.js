const symbols = {
 code:'M7 7 2 12l5 5m10-10 5 5-5 5M14 4l-4 16',
 sliders:'M3 7h5m5 0h8M3 17h10m5 0h3M8 4v6h5V4zM13 14v6h5v-6z',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 folder:'M3 5h7l2 2h9v13H3zM3 10h18',
 share:'M9 8l3-4 3 4m-3-4v11M7 10H4v10h16V10h-3',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h5',
 collapse:'M3 4h18v16H3zM9 4v16m7-11-3 3 3 3',
 search:'M18 10.5a7.5 7.5 0 1 0 -15 0 7.5 7.5 0 0 0 15 0ZM16 16l5 5',
 note:'M4 4h16v11l-5 5H4zM14 20v-6h6M8 9h8m-8 4h3',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 fit:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6 6 18',
 enter:'M3 12h14l-5-5m5 5-5 5m9-12v14', leave:'M3 5v14m4-7h14l-5-5m5 5-5 5',
 undo:'M4 10h11a5 5 0 0 1 0 10H9M9 5l-5 5 5 5',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 copy:'M9 9h11v12H9zM15 6V3H4v12h2'
};
for (const el of document.querySelectorAll('[data-icon]')) {
 if(!el.textContent.trim() && el.title) el.setAttribute('aria-label',el.title)
 el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[el.dataset.icon]+'"/></svg>');
}
