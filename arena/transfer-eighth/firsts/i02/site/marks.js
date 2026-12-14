'use strict';

const symbols = {
  folder: 'M3 6a1 1 0 0 1 1-1h6l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M3 10h18',
  undo: 'm9 5-5 5 5 5 M5 10h10a6 6 0 0 1 6 6v3',
  plus: 'M12 4v16 M4 12h16',
  check: 'm4 12 5 5L20 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  remove: 'M6 6l12 12M6 18 18 6',
  down: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  up: 'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  calendar:'M3 6h18v15H3zM3 10h18M7 3v5M17 3v5'
};
const drawings = {
  'Cordless drill': 'M4 5h10l3 2v6l-3 2H6L3 13V7zM17 8h4v4h-4M21 10h5M7 15l-2 8h6l1-8M5 22h8l1 3H4zM6 8h4M6 11h3',
  'Corded drill': 'M4 5h10l3 2v6l-3 2H6L3 13V7zM17 8h4v4h-4M21 10h5M7 15l-2 7h5l2-7M7 22c0 4 7 4 10 1M6 9h4',
  'Detail sander': 'M4 19h14l8 4H3zM5 19v-6l4-3h9l2 3v7M9 10V6h8l1 4M9 14h5M5 14H2v3h3',
  'Random orbit sander': 'M5 17h18v3H5zM3 20h22v3H3zM8 17l1-7h10l1 7M7 10V7l3-3h8l3 3v3zM11 13h5',
  'Stud finder': 'M7 4h14v7l-2 3v10H9V14l-2-3zM11 7h6v4h-6zM13 17h2v2h-2zM14 2v2',
  'Spirit level': 'M3 10h22v8H3zM11 10v5h6v-5M7 13v2M21 13v2',
  'Claw hammer': 'M8 4h7l5 3 3 4-7-2h-4l-3 1-4-1V4zM12 10v14h4V10',
  'Rubber mallet': 'M5 4h18v8H5zM12 12v12h4V12M9 4v8M19 4v8',
  'Socket set':'M3 8h22v15H3zM10 8V5h8v3M7 12v3M11 12v3M15 12v3M19 12v3M7 19h13',
  'Adjustable wrench':'M17 4a6 6 0 0 0-5 8L3 21l4 4 9-9a6 6 0 0 0 8-7l-5 4-4-4 4-5zM7 21l1-1',
  'Pipe wrench':'M5 22 17 10l4 4L9 26zM14 12l-5-5 7-5 8 8-3 4-5-6-3 3M12 15l3 3',
  'Garden fork':'M10 3h8v3l-4 4-4-4zM14 10v15M8 25v-9h12v9M11 16v9M17 16v9',
  'Leaf rake':'M14 3v9M4 17l10-5 10 5v6M4 17v6M8 16v7M12 14v9M16 14v9M20 16v7M4 18h20',
  'Spade':'M10 3h8v3l-4 4-4-4zM14 10v6M8 16h12v5l-6 5-6-5z',
  'Wheelbarrow':'M3 8h17l-2 8H7zM18 16l5-10h3M7 16v1M10 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0M13 16l3 7 3-7',
  'Step ladder':'M4 25 11 4h6l7 21M17 4l-6 21M9 10h6M7 16h6M5 22h6M12 4l1 6M16 9l-1 7',
  'Folding workbench':'M3 7h22v5H3zM8 12l12 12M20 12 8 24M5 24h6M17 24h6M12 7V4h4v3',
  'Cable reel':'M24 13a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M7 21l-2 4h18l-2-4M13 13h2'
};
function mark(name, tool = false) {
  const d = tool ? drawings[name.split(',')[0]] : symbols[name];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', tool ? '0 0 28 28' : '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', d || 'M14 3 24 9v11l-10 6-10-6V9z');
  svg.append(path);
  return svg;
}
for (const target of document.querySelectorAll('[data-icon]')) target.append(mark(target.dataset.icon));
