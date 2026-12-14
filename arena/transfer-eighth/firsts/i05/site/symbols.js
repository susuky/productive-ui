'use strict';

const symbols = {
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  files:'M2 7a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM3 11h18',
  plus:'M12 5v14M5 12h14', undo:'M8 5l-5 5 5 5M3 10h11a7 7 0 0 1 7 7v2',
  redo:'M16 5l5 5-5 5M21 10H10a7 7 0 0 0-7 7v2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  right:'m9 6 6 6-6 6', person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  remove:'M6 6l12 12M6 18 18 6', tick:'m4 12 5 5L20 6',
  return:'M20 5v6a3 3 0 0 1-3 3H4m5-5-5 5 5 5',
  open:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
  save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'
};
function icon(key) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('class','icon');
  svg.innerHTML='<path d="'+symbols[key]+'"/>';
  return svg;
}
for(const slot of document.querySelectorAll('[data-icon]')) slot.replaceWith(icon(slot.dataset.icon));

// Factory-coloured handles, pale steel and dark rubber, all drawn on the same grid.
const drill=['M15 6h20l4 3v9l-4 2h-9l3 12h5v6H17v-6h4l-4-13h-2z',
  'M9 9h6v9H9zM5 11h4v5H5zM19 32h10M4 13h-2M31 10h5m-5 3h5m-5 3h4',
  'M21 22h5l2 7h-5zM18 36h15v2H18z'];
const sander=['M7 30l5-10 7-3v-5a5 5 0 0 1 5-5h8l4 5-2 6h-6l3 12z',
  'M24 12h7v5h-7zM4 30h30v4H4zM31 24l5-4 5 5-4 5h-6zM13 25h8m-6-3h7',
  'M4 34h30v2H4z'];
const level=['M3 16h38v12H3z','M16 19h12v6H16zM8 19v6m27-6v6M20 20v4m4-4v4','M3 16h3v12H3zM38 16h3v12h-3z'];
const wrench=['M20 16 8 32a3 3 0 0 0 5 5l14-16z',
  'M18 15a10 10 0 0 1 11-10l-5 6 6 5 6-6a10 10 0 0 1-9 13zM11 34l1-1',
  'M17 19l5 4-2 2-5-4z'];
const gardenFork=['M24 18 33 8l3 3-9 10zM31 6l4-4 7 6-4 5z',
  'M10 19l14-1 3 3-1 14M4 26l6-7 16 16-6 6M15 24l-7 7m13-1-7 7M34 6l4 4','M22 19l4 4-3 2-3-3z'];
const ladder=['M18 4h7L11 40H5zm5 0h4l12 36h-5z',
  'M14 15h16M12 21h20M10 28h24M8 34h28M18 8h10',
  'M16 3h13v4H16zM5 37h7v3H5zM33 37h6v3h-6z'];
const drawings = {
  'Cordless drill':drill,
  'Corded drill':[drill[0].split('l3 12')[0]+'l3 12h-8l-4-13h-2z',drill[1]+'M25 32q1 6 8 5t8 3', 'M21 22h5l2 7h-5z'],
  'Detail sander':sander,
  'Random orbit sander':['M9 29l4-10 5-2v-4a9 6 0 1 1 16 0l-4 4 3 12z',
    'M10 29h23l4 5H6zM14 21h12m-12 3h10m6-5 6-4 5 6-8 5z','M5 34h33v3H5z'],
  'Stud finder':['M16 4h12l4 8-2 26H14l-2-26z','M17 11h10v10H17zM22 5v3m0 6v4','M19 26h6v6h-6z'],
  'Spirit level, 60 cm': level,'Spirit level, 90 cm': level,
  'Claw hammer':['M24 13 5 34l5 5 19-23z','M13 7l6-5 14 12 5 9-9-4-4-5-5 1zM12 28l4 4','M12 7l6-6 3 3-5 6z'],
  'Rubber mallet':['M21 13 6 34l5 4 15-22z','M10 29l5 4M22 18l-2 3','M14 10l7-9 18 13-6 10z'],
  'Socket set':['M4 10h36v26H4z','M14 10V6h16v4M8 16h5v6H8zm8 0h5v6h-5zm8 0h5v6h-5zm8 0h4v6h-4zM10 29h23','M9 27h6v4H9z'],
  'Adjustable wrench':wrench,'Pipe wrench':wrench,'Garden fork':gardenFork,
  'Leaf rake':['M23 18 37 3l3 3-14 15z','M7 15l17 3 2 2 1 18M3 18l21 1-20 6m20-6L8 31m16-12L13 36m11-17-5 21m5-21 1 22M10 16l17 17','M21 18l5 5 2-3-4-4z'],
  'Spade':['M33 4l4-2 5 6-3 4-4-1-12 12-3-3L32 8z','M15 17l12 12-10 9-13 1 1-13zM20 23l-6 6M35 5l4 4','M18 21l5 5-3 3-5-5z'],
  'Wheelbarrow':['M5 14l28 1-5 11H13z',
    'M6 12h28l1 3H5zM13 27l19-1 5-16h5M8 32l5-6m17 1 3 8h-6l-3-8M13 19h13',
    'M14 32a6 6 0 1 1-12 0 6 6 0 1 1 12 0M38 9h4v3h-4z'],
  'Step ladder':ladder,'Folding workbench':['M3 8h38v8H3zM8 17h6l17 21h-5zM31 17h6L18 38h-5z','M8 20h29M20 8v8','M7 35h8v3H7zM28 35h8v3h-8z'],
  'Cable reel':['M37 21a15 15 0 1 1-30 0 15 15 0 1 1 30 0',
    'M32 21a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 38h31l-6-6M8 38l5-6','M25 21a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
};
function illustration(name) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 44 44');
  svg.setAttribute('class','tool');
  svg.setAttribute('aria-hidden','true');
  const parts=drawings[name]||['M4 15h36v21H4z','M15 15V9h14v6M5 23h35','M19 20h6v7h-6z'];
  const fills=['#ffca54','#d4ddd6','#26433d'];
  svg.innerHTML=parts.map((d,i)=>'<path d="'+d+'" fill="'+fills[i]+'"/>').join('');
  return svg;
}
