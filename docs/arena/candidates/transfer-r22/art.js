const icons = {
  undo: 'M8 4 3 9l5 5M4 9h10a6 6 0 1 1 0 12h-4',
  redo: 'M16 4l5 5-5 5m4-5H10a6 6 0 0 0 0 12h4',
  folder: 'M2 18V6a2 2 0 0 1 2-2h5l3 3h7a2 2 0 0 1 2 2v2M2 19l2-8h19l-2 8a1 1 0 0 1-1 1H3Z',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  pencil: 'm4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1 1-6Zm10-10 5 5',
  drag: 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4',
  height: 'M3 2h18M3 22h18M12 6v12M8 10l4-4 4 4M8 14l4 4 4-4',
  check: 'm5 12 4 4L19 6'
};
const icon = name => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const ceramic = piece => ['bowl','plate','cup','vase'].find(name=>piece.name.toLowerCase().includes(name)) || 'other';
const profilePaths = {
  bowl:'M8 20Q50 16 92 20C90 47 73 58 65 60V65H35V60Q10 50 8 20Z',
  plate:'M1 43Q50 41 99 43Q95 52 81 53L73 54V57H27V54Q6 52 1 43Z',
  vase:'M40 3H60C54 36 68 39 67 56Q66 77 60 84H40Q34 77 33 56C32 39 46 36 40 3Z',
  cup:'M17 15Q44 12 72 15L72 24C100 16 102 59 69 61L67 70Q66 76 59 77H30Q23 76 22 70ZM71 32L69 53Q89 48 84 35Q79 28 71 32Z',
  other:'M18 12H82V74H18Z'
};
const profileColors = {
  bowl:['#99421e','#f29c67','#a3452b'],plate:['#897550','#fcf0ca','#bda879'],
  vase:['#245551','#91beb0','#316b68'],cup:['#ad6214','#f5bf55','#b26815'],other:['#635348','#d7c7bd','#795e49']
};
function profile(p,key){
  const name=ceramic(p), colors=profileColors[name], fill='ceramic'+key;
  return '<svg viewBox="0 0 100 88" aria-hidden="true"><defs><linearGradient id="'+fill+'"><stop stop-color="'+colors[0]+'"/><stop offset="0.28" stop-color="'+colors[1]+'"/><stop offset=".88" stop-color="'+colors[2]+'"/><stop offset="1" stop-color="'+colors[0]+'"/></linearGradient></defs><path d="'+profilePaths[name]+'" fill-rule="evenodd" stroke="'+colors[0]+'" stroke-width="1" fill="url(#'+fill+')"/>'+
    ({plate:'<path d="M3 45Q50 49 97 45" fill="none" stroke="#375264" stroke-width="3"/>',
      bowl:'<ellipse cx="50" cy="20" rx="41" ry="3" fill="#8c341b" stroke="#f0a37c"/><path d="M17 41Q51 49 83 41M13 34Q50 42 87 34" fill="none" stroke="#ffe2af" stroke-width="2"/>',
      vase:'<path d="M40 4H60M35 48Q50 53 65 48" fill="none" stroke="#25493f" stroke-width="3"/>',
      cup:'<ellipse cx="44" cy="15" rx="27" ry="3" fill="#825315" stroke="#f4d693"/>'
    }[name]||'')+'</svg>';
}
const paint=Array.from({length:20},(_,i)=>'<g transform="rotate('+(i*18)+' 100 100)"><path d="M99 23Q101 13 113 14Q109 22 99 23M99 23Q96 14 86 16Q91 23 99 23" fill="#34587c"/><circle cx="100" cy="12" r="2.5" fill="#b36338"/></g>').join('');
const border='<svg aria-hidden="true" viewBox="0 0 200 200"><g fill="none" stroke="#35567b"><circle cx="100" cy="100" r="95" stroke-width="3"/><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="74" stroke-width="2"/><circle cx="100" cy="100" r="70"/></g>'+paint+'</svg>';
function pottery(p){
  const type=ceramic(p);
  return '<span aria-hidden="true" class="pot '+type+'">'+(type==='plate'?border:'')+'</span>';
}
