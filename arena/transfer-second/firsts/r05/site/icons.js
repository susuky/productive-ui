const icons={
code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
download:'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6',
share:'M9 8l5-5 5 5M14 3v11M8 6H4v15h16v-9',
folder:'M3 7V4h7l2 3h9v3M3 7v13h16l3-10H6L3 20',
file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',
play:'M6 4l13 8-13 8z',
search:'M18 10a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0zM16 16l5 5',
note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h4',
fit:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M14 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0z',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',back:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',
close:'M6 6l12 12M18 6L6 18',delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
copy:'M8 8h12v13H8zM4 16V3h12'
};
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[el.dataset.icon]+'"/></svg>'));
