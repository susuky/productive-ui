const shapes={
 down:'M6 9l6 6 6-6', up:'M6 15l6-6 6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
 undo:'M9 5L4 10l5 5M5 10h9a5 5 0 0 1 0 10H9',
 redo:'M15 5l5 5-5 5M19 10h-9a5 5 0 0 0 0 10h5',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 import:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 print:'M6 9V3h12v6M6 18H4q-2 0-2-2v-5q0-2 2-2h16q2 0 2 2v5q0 2-2 2h-2M6 14h12v7H6ZM18 12h.2',
 settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0Zm7 10a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0Z',
 more:'M4 12h.1M12 12h.1M20 12h.1', check:'M4 12l5 5L20 6',
 close:'M5 5l14 14M5 19 19 5', copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1',
 delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 zoom:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',fit:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
 alert:'M12 8v5m0 3v.3M10.2 4a2 2 0 0 1 3.6 0l8 14q1 2-1.6 2H3.8Q1 20 2.2 18Z',
 edit:'M15 6l3 3M4 17 17 4q1-1 2 0l1 1q1 1 0 2L7 20l-4 1Z'
};
export const icon=name=>'<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?4:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>';
