// Original line glyphs for the circulation desk, including a shared symbol for each tool type.
const symbols = {
  folder:'M3 7V4h7l2 3h9v12H3zM3 10h18',
  undo:'M4 9h10a6 6 0 0 1 0 12H9M9 4 4 9l5 5',
  plus:'M12 5v14M5 12h14',
  calendar:'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
  check:'m4 12 5 5L20 6',
  remove:'M6 6l12 12M6 18 18 6',
  right:'m10 6 6 6-6 6',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21v-2a8 6 0 0 1 16 0v2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  upload:'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
  table:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',
  drill:'M3 4h11v7H3zM14 5h4v5h-4m4-2.5h4M6 11 5 18h4l1-7m-6 7h7v3H4zM6 7h2',
  sander:'M3 17h18v4H3zM5 17V9h14v8M8 9V6l2-2h7l2 2v3m-9 3.5h4',
  finder:'M6 4h12v10l-2 2v5H8v-5l-2-2zM9 7h6v4H9zM12 15v2',
  level:'M2 8h20v8H2zM8 8v8m8-8v8M11 12h2M5 12h0m14 0h0',
  hammer:'M14 3h3l5 5-3 3-3-3-3 3-3-3zM10 8 3 15l-1 5 5-1 7-7',
  mallet:'m12 2 10 10-4 4L8 6zM13 11 4 20l-2-2 9-9',
  socket:'M3 6h18v14H3zM8 6V3h8v3M3 13h18M7 11v4m10-4v4',
  wrench:'M20 8a5 5 0 0 1-6.6 4.8L6 20.2A2 2 0 1 1 3.2 17.4l7.4-7.4A5 5 0 0 1 17 3.4L14 6.5 16.5 9 20 5.5z',
  fork:'M12 20V9m-6-6v6l6 4 6-4V3M12 3v5m-2 12h4',
  rake:'M3 4h18M4 4v4m4-4v4m8-4v4m4-4v4m-8-4v17',
  spade:'M9 3h6v2l-3 3-3-3zM12 8v5M6 13h12v4l-6 5-6-5z',
  wheelbarrow:'M2 8h15l-3 6H6zM14 14l5-9h3M10 14l3 5h2M8 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z',
  ladder:'M7 3 4 21M16 3l-3 18M16 3l4 18M7 6h9m-10 4h9M5 14h9m-9 4h9',
  workbench:'M2 5h20v4H2zM6 9l-2 11m14-11 2 11M5 15h14',
  reel:'M21 11a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM16 11a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM6 18l-2 3h16l-2-3',
  tool:'M3 7h18v13H3zM8 7V4h8v3M3 13h18m-13-1v3m8-3v3'
};

function icon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', symbols[kind]);
  svg.append(path);
  return svg;
}
function toolIcon(entry) {
  const kind = entry.name.toLowerCase().match(/drill|sander|finder|level|hammer|mallet|socket|wrench|fork|rake|spade|wheelbarrow|ladder|workbench|reel/);
  const holder = document.createElement('span');
  holder.className = 'illustration';
  holder.append(icon(kind ? kind[0] : 'tool'));
  return holder;
}
document.querySelectorAll('[data-icon]').forEach(el => el.replaceWith(icon(el.dataset.icon)));
