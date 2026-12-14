'use strict';

const paths = {
  calendar: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18M7 15h2',
  files: 'M2 18.5V6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
  undo: 'M9 4 3 10l6 6M3 10h11q7 0 7 6v3',
  plus: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M5 19 19 5',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  down: 'M6 9l6 6 6-6',
  right: 'M4 12h16m-6-6 6 6-6 6',
  person: 'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1q0-5 8-5t8 5v1',
  check: 'm4 12 5 5L20 6',
  return: 'M20 5v5q0 4-4 4H4m5-5-5 5 5 5',
  download: 'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
  upload: 'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',
  sheet: 'M3 4h18v16H3ZM3 9h18M3 14h18M10 9v11',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  drill: 'M3 4h11v7H3zM14 5l4 1v3l-4 1M18 7.5h4M6 11l-1 7h5l1-7m-7 7v3h7v-3ZM6 7h3',
  sander: 'M3 15h18v4H3zM6 15v-4l3-6h8v4h-5l-1 2h8l1 4M7 11H3V8h4',
  fork: 'M8 3h8v1a4 4 0 0 1-8 0ZM12 8v7M6 21v-6h12v6m-8 0v-6m4 0v6',
  barrow: 'M2 4h3l4 12h8M6 7h16l-4 6H8M9 16l-1 4h4l1-4m9 2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  ladder: 'M3 21 9 3h7l5 18M16 3l-6 18M8 7h7M6.5 12h6.4M5 17h6',
  level: 'M2 8h20v8H2ZM6 8v8m12-8v8m-4-4a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  finder: 'M7 4h10v8l-2 2v7H9v-7l-2-2ZM10 8h4m-2 8v1',
  hammer: 'M10 9v12h4V9M4 5l6-2h10v7h-4l-1-1H9L4 11z',
  wrench: 'M14 5a5 5 0 0 0-1 5L3 19l2 2 10-9a5 5 0 0 0 6-6l-3 3-3-3 3-3a5 5 0 0 0-4 2Z',
  spade: 'M9 3h6v1q0 3-3 3T9 4ZM12 7v6m-5 0h10v2q0 4-5 6-5-2-5-6Z',
  case: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18m-14-1v3m10-3v3'
};

function symbol(key) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('glyph');
  path.setAttribute('d', paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(i => i.replaceWith(symbol(i.dataset.icon)));

function toolIcon(name) {
  const pattern = name.toLowerCase().match(/drill|sander|fork|barrow|ladder|level|finder|hammer|wrench|spade|rake|mallet/);
  const key = pattern ? pattern[0] : 'case';
  const icon = symbol(key === 'rake' ? 'fork' : key === 'mallet' ? 'hammer' : key);
  icon.classList.add('toolIcon');
  return icon;
}
