'use strict';

const strokes = {
  plus:'M12 5v14M5 12h14',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  undo:'M10 5 4 11l6 6M4 11h10c5 0 6 3 6 8',
  redo:'M14 5l6 6-6 6m6-6H10c-5 0-6 3-6 8',
  folder:'M3 19V5h6l3 3h9v11ZM3 11h18',
  check:'m4 12 5 5L20 6',
  remove:'m6 6 12 12m-12 0L18 6',
  next:'m9 6 6 6-6 6',
  down:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',
  up:'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  late:'M12 8v5m0 3v.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'
};

function picture(content, viewBox) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = content; // Static drawing paths only
  return svg;
}

function icon(name) {
  const el = picture('<path d="' + strokes[name] + '"/>','0 0 24 24');
  el.classList.add('icon');
  return el;
}

const rake = '<path class="wood" d="M16 33 50 5l3 4-34 27z"/>';
const shaft = '<path class="wood" d="m23 28 20-17 3 4-21 17z"/><path d="m42 12 1-6 7-4 7 8-6 5h-6z"/><path class="light" d="m46 9 4-3 3 4-4 2z"/>';
const drill = '<path class="ink" d="M27 20h9l1 7h-9l-3 12H15l4-19z"/><path d="m19 21 8 2-3 15h-8zM12 7h25v14H12q-4 0-4-5v-4q0-5 4-5Z"/><path class="silver" d="M37 8h6l6 3v6l-6 3h-6Z"/><path class="ink" d="M33 7h5v14h-5zM44 10h5v8h-5z"/><path fill="none" d="M49 14h10m-46-2h6m-6 4h6"/>';
const level = '<rect x="3" y="17" width="58" height="14" rx="2"/><path class="ink" d="M3 17h5v14H3zm53 0h5v14h-5z"/><circle class="glass" cx="15" cy="24" r="3.5"/><rect class="glass" x="25" y="20" width="15" height="8" rx="1"/><path d="M30 21v6m5-6v6"/>';
const sander = '<path class="ink" d="M36 23h15l7-5v14H34z"/><path d="M11 34v-5l5-4 2-8q0-8 11-8t12 7v7l4 6v5z"/><path class="ink" d="M18 18q0-10 11-10t12 10Z"/><path d="M24 23h7m-7 4h7"/>';
const grip='<path d="M15 32 31 19l5 6-16 13z"/>';
const drawings = {
  'Cordless drill':drill+'<path d="M13 34h15l4 5v4H11v-5z"/><path class="ink" d="M11 40h21v3H11z"/>',
  'Corded drill':drill+'<path fill="none" d="M20 39q-2 7 10 4l19-9m0 0 3 4m-3-4-1-4m3 1 4-2m-2 6 4-2"/>',
  'Detail sander':sander+'<path class="silver" d="m5 37 6-5h34v6H5z"/>',
  'Random orbit sander':sander+'<ellipse class="silver" cx="28" cy="35" rx="22" ry="6"/>',
  'Stud finder':'<g transform="rotate(30 32 24)"><rect x="19" y="4" width="26" height="40" rx="6"/><rect class="glass" x="24" y="10" width="16" height="12" rx="2"/><path d="M28 18v-2m4 2v-5m4 5v-2"/><circle class="ink" cx="32" cy="32" r="5"/></g>',
  'Spirit level, 60 cm':level,
  'Spirit level, 90 cm':level+'<circle class="glass" cx="49" cy="24" r="3.5"/>',
  'Claw hammer':'<path class="wood" d="m14 38 24-27 6 6-24 26z"/><path class="ink" d="m30 22-14 14 6 5 13-14z"/><path class="silver" d="m24 6 13 1 8 5 6 7 3-1 5 5-8 8-5-5 1-3-12-11z"/>',
  'Rubber mallet':'<path class="wood" d="m12 38 25-28 7 6-26 28z"/><path class="ink" d="M26 12 36 2l23 21-10 11z"/><path class="silver" d="m44 30 11-11 4 4-10 11z"/>',
  'Socket set':'<rect x="7" y="8" width="50" height="32" rx="4"/><rect class="ink" x="11" y="12" width="42" height="24" rx="2"/><g class="silver"><circle cx="19" cy="20" r="5"/><circle cx="31" cy="20" r="4"/><circle cx="41" cy="20" r="3"/><path d="M16 29h31v4H16z"/></g>',
  'Adjustable wrench':'<path class="silver" d="M9 35 37 14Q40 2 51 5l-7 7 6 6 8-7q2 14-15 12L15 43Q6 45 9 35Z"/>'+grip+'<circle class="light" cx="14" cy="38" r="2"/>',
  'Pipe wrench':'<path class="wood" d="m9 37 32-26 6 7-32 26z"/>'+grip+'<path class="silver" d="M33 10 42 3l15 17-9 7-4-5 6-4-8-9-5 5z"/>',
  'Garden fork':shaft+'<path class="silver" d="m25 25-5-5L5 32l13-7 2 2L8 39l15-9 2 2-10 12 16-11-3-5z"/>',
  'Leaf rake':rake+'<path class="silver" d="M5 23 23 32l1 12-10-3-8-7z"/><path d="m8 29 14 4M9 34l12 1m-7 4 9-2"/>',
  'Spade':shaft+'<path class="silver" d="M19 20 33 36Q18 47 6 42 4 30 19 20z"/><path class="wood" d="m29 24-9 8-2-3 8-7z"/>',
  'Wheelbarrow':'<path fill="none" d="m15 36 8-12 16 14h5l2-20L58 9"/><path d="M6 14h42L41 29H20Z"/><path class="light" d="M5 12h44v4H5Z"/><circle class="ink" cx="15" cy="35" r="8"/><circle class="silver" cx="15" cy="35" r="3.5"/><path class="wood" d="m50 12 8-6 3 4-9 5z"/>',
  'Step ladder':'<path class="silver" d="M29 8h14l11 34h-5L39 13h-8z"/><path d="M27 5h18L34 43h-5l2-8H18l-2 8h-5L23 5z"/><path class="light" d="M27 10h11l-2 7H25zm-4 12h12l-2 8H20z"/><path class="ink" d="M22 5h23v5H22z"/>',
  'Folding workbench':'<path class="silver" d="m12 13 8-1 30 28h-7zm40 0-8-1-30 28h7z"/><path class="wood" d="M6 9h52v9H6z"/><path d="M13 13h5m28 0h5m-20 0h3"/>',
  'Cable reel':'<path fill="none" d="M23 12V5h18v7m0 16 7 13H14l8-14"/><circle cx="32" cy="24" r="17"/><circle class="ink" cx="32" cy="24" r="12"/><circle class="light" cx="32" cy="24" r="6"/>'
};

function toolArt(entry) {
  const img = picture(drawings[entry.name] || '<path d="M8 16h48v22H8zM22 16V9h20v7m-34 8h48"/><path class="silver" d="M27 21h10v7H27z"/>','0 0 64 48');
  img.classList.add('drawing');
  return img;
}
