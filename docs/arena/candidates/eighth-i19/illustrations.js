'use strict';

const strokes = {
  folder: '<path d="M3 18V5a1 1 0 0 1 1-1h5l2.5 3h8.3A1.2 1.2 0 0 1 21 8.2V10M3 18l2-7h17l-2.3 8H4a1 1 0 0 1-1-1Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  undo: '<path d="m8 4-5 5 5 5M3 9h11.5a5 5 0 1 1 0 10H11"/>',
  play: '<path d="M5 4a1 1 0 0 1 1.6-.9l13.7 8a1 1 0 0 1 0 1.8l-13.7 8A1 1 0 0 1 5 20Z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  edit: '<path d="m4 16 12.8-13a1.7 1.7 0 0 1 2.4 0L21 4.8a1.7 1.7 0 0 1 0 2.4L8 20l-5 1 1-5ZM14 6l4 4"/>',
  tick: '<path d="m4.5 12 5 5L20 6.5"/>',
  saved: '<path d="M6 19a5.5 5.5 0 0 1-.5-10.9 6.5 6.5 0 0 1 12.8 1A5 5 0 0 1 18 19H6Z"/><path d="m9 13 2 2 4-4"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  download: '<path d="M12 3v11m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 9v11"/>',
  arrow: '<path d="M3.5 12h16M13 5l7 7-7 7"/>',
  sheet: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>',
  back: '<path d="m10 5-7 7 7 7M4 12h17"/>',
  pin: '<path d="M4 21V4m0 1c5-5 10 4 16-1v10c-6 5-11-4-16 1"/>',
  note: '<path d="M4 4h16v11l-5 5H4V4Zm10 16v-6h6M8 9h8M8 13h3"/>',
  LX: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5"/>',
  SND: '<path d="M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4"/>',
  FLY: '<path d="M4 6h16M6 3h12M8 10l4-4 4 4M12 6v15m-4-4 4 4 4-4"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (strokes[name] ?? '') + '</svg>';
}

const art = {
  LX: `<defs><linearGradient id="shine" x1=".92" y1=".2" x2=".25" y2=".74">
       <stop stop-color="currentColor" stop-opacity=".48"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path d="M122 53 139 85 36 139 -20 77Z" fill="url(#shine)" stroke="none"/>
    <g stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
      <path opacity=".35" d="M175 0v48m-7-47h14m-12 6h10M175 20l-28-4-7 34"/>
      <g transform="translate(162 57) rotate(-27)">
        <path d="M-34-19h53l9 7v24l-9 7h-53Z" fill="#1e2421"/>
        <path d="M-24-19v38M-18-19v38M19-18v36M-33-16h-6v32h6m-6-32-15-12v14l15 5m0 25-15 12V14l15-5"/>
        <path opacity=".6" d="M7-8v16m5-16v16M-26-11h2m-2 22h2"/>
        <circle cx="-4" r="4.5"/><path d="m-2-4 18-35"/>
      </g>
    </g>
    <path d="m16 74 92-17m8 27-80 42m58-34L6 129" opacity=".25" stroke-dasharray="4 7"/>`,
  SND: `<path d="M4 68h204" opacity=".35" stroke-dasharray="2 4"/>
   <g stroke-width="3" stroke-linecap="round">` + [3,8,4,7,14,23,17,13,26,44,29,34,24,13,20,12,8,17,31,23,8,5,11,22,48,54,33,19,26,16,6,11,19,13,6,2].map((h,i) => '<path d="M'+(1+i*6)+' '+(68-h)+'v'+(h*2)+'" opacity="'+(.2+.8*i/36)+'"/>').join('') + '</g>',
  FLY: `<path d="M28 20h176M28 28h176" opacity=".45"/><g stroke-width="2">
    <path d="M52 21v73m125-73v73M38 94h153v5H38zM46 100v38m137-38v38"/>
    <circle cx="52" cy="24" r="8" fill="#171a1e"/><circle cx="177" cy="24" r="8" fill="#171a1e"/>
    <path d="M115 39v41m-9-32 9-9 9 9m-18 23 9 9 9-9"/>
    <path opacity=".35" d="M71 100v34m19-34v34m23-34v34m25-34v34m19-34v34"/></g>`
};

function drawing(department) {
  return '<svg aria-hidden="true" viewBox="0 0 215 138" fill="none" stroke="currentColor" class="drawing">' + (art[department] || '') + '</svg>';
}
