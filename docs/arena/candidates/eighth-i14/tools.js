'use strict';

// Original counter marks and small, two-ink illustrations of the tools.
const marks = {
  folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2Z M3 10h18',
  undo:'M9 5l-6 6 6 6 M4 11h10q6 0 6 6v2',
  add:'M12 4v16 M4 12h16',
  search:'M16.5 16.5 21 21 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  clock:'M12 6v6l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  check:'M4 12l5 5L20 6',
  arrow:'M4 12h16 M14 6l6 6-6 6',
  close:'M6 6l12 12 M18 6 6 18',
  download:'M12 3v12 M6 9l6 6 6-6 M3 16v4h18v-4',
  upload:'M12 15V3 M6 9l6-6 6 6 M3 16v4h18v-4'
};

function vector(size, name, content) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','0 0 ' + size + ' ' + size);
  svg.setAttribute('class',name);
  svg.innerHTML = content;
  return svg;
}

function icon(name) {
  return vector(24, 'icon', '<path d="' + marks[name] + '"/>');
}

const sketches = {
  drill: '<path class="metal" d="M20 16h10l-1 5h-4l5 14h-9l-4-16zM8 11h9v7H8l-3-2v-3z"/><path class="gold" d="M14 7h18q7 0 7 6v3q0 5-6 5H19l-5-2zM20 34h12l3 3v4H17v-4z"/><path d="M2 14h3M19 7v13M31 11h5M31 15h5M20 38h11M10 11v7"/>',
  sander: '<path class="gold" d="M4 31q0-8 11-12v-3h11l3 5 7 2v8z"/><path class="metal" d="M16 16 9 14q-3-4 2-6h15q6 0 8 7l-4 7-5-3v-3zM36 21h8v6h-8zM4 31h32l2 5H3z"/><path d="M19 24h4M27 24h4M17 12h9M5 39h31"/>',
  finder: '<g transform="rotate(20,24,24)"><path class="gold" d="M15 6h18l2 6-3 29H16l-3-29z"/><path class="metal" d="M18 11h12v9H18zM23 24h2v10h-2z"/><path d="M21 15h6M24 3v3"/></g>',
  level: '<g transform="rotate(-31 24 24)"><path class="gold" d="M2 18h44v12H2z"/><path class="metal" d="M18 21h12v6H18zM5 18v12M43 18v12"/><path d="M22 21v6M26 21v6M11 23v2M37 23v2"/></g>',
  hammer: '<g transform="rotate(33 24 24)"><path class="gold" d="M21 14h6v28h-6z"/><path class="metal" d="M10 8h18q9 0 12 8l-12-1v3H17v-2h-7z"/><path d="M20 22h8M24 28v9M14 8v8"/></g>',
  mallet: '<g transform="rotate(-32 24 24)"><path class="gold" d="M21 14h6v28h-6z"/><path class="metal" d="M9 8h30v12H9z"/><path d="M20 22h8M24 28v9M14 8v12M34 8v12"/></g>',
  socket: '<path class="gold" d="M4 12h40v28H4z"/><path d="M17 12V8h14v4M4 25h40M9 30h17v5H9z"/><path class="metal" d="M9 16h4v5H9zM17 16h4v5h-4zM25 16h5v5h-5zM34 16h5v5h-5zM31 30h7v5h-7z"/>',
  wrench: '<g transform="rotate(35 24 24)"><path class="gold" d="M21 17h6v25h-6z"/><path class="metal" d="M16 8v8h10V4h5v14l-4 4h-8l-5-5V8z"/><path d="M19 17h9M24 28v9M21 23h6"/></g>',
  fork: '<g transform="rotate(37 24 24)"><path class="gold" d="M19 1h10v6l-4 4v18h-2V11l-4-4z"/><path class="metal" d="M15 30q9-7 18 0v2H15z"/><path d="M20 5h8M15 31v13M21 31v13M27 31v13M33 31v13"/></g>',
  rake: '<g transform="rotate(30 24 24)"><path class="gold" d="M22 2h4v24h-4z"/><path d="M23 23 9 39m14-16-7 17m8-17v18m1-18 7 17m-7-17 14 16M13 32q11 3 22 0"/></g>',
  spade: '<g transform="rotate(37 24 24)"><path class="gold" d="M19 1h10v6l-4 4v19h-2V11l-4-4z"/><path class="metal" d="M16 26h16v10l-8 8-8-8z"/><path d="M20 5h8M24 27v10"/></g>',
  wheelbarrow: '<path d="m6 33 6-7h13l10 9h4l-5-12 10-10M14 27l14 9h7"/><path class="gold" d="M4 14h34l-6 13H14z"/><path d="M2 14h36M14 18h19M39 13h6"/><circle class="metal" cx="8" cy="34" r="6"/><circle cx="8" cy="34" r="2"/>',
  ladder:'<path class="metal" d="m28 8 4-1 11 35h-4z"/><path class="gold" d="M15 5h18v5H15zM17 10h4l-11 32H6zM27 10h4L20 42h-4z"/><path d="M19 16h9M16 23h9M14 30h9M11 37h9M26 24h11"/>',
  bench:'<path class="metal" d="m12 21 24 20h5L18 19zM34 20 10 41H5l23-21z"/><path class="gold" d="M4 9h40v6H4zM4 15h40v6H4z"/><path d="M7 25h35M8 12h2M37 12h2M8 18h2M37 18h2"/>',
  reel:'<path d="M15 16V5h18v11M14 31 8 42h32l-6-11"/><circle class="gold" cx="24" cy="24" r="15"/><circle class="metal" cx="24" cy="24" r="10"/><path d="M22 20v2M26 20v2M22 27v2M26 27v2"/>',
  other:'<path class="gold" d="M4 13h40v25H4z"/><path d="M17 13V8h14v5M4 23h40M20 21h8v6h-8z"/>'
};

function drawing(name) {
  const kind = Object.keys(sketches).find(k => name.toLowerCase().includes(k)) || 'other';
  return vector(48, 'sketch', sketches[kind]);
}
