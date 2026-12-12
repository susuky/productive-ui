// Top views sit inside the measured, rectangular footprints.
function ceramic(piece, key) {
  const shape = /plate/i.test(piece.name) ? 'plate' : /cup/i.test(piece.name) ? 'cup'
    : /vase/i.test(piece.name) ? 'vase' : 'bowl';
  const glazes = {
    plate: ['#1c4858', '#4f848a', '#f5ddb0', '#edce92', '#f5e9ce', '#fbefd3'],
    bowl: ['#264b42', '#b2c7a5', '#406b5c', '#507e73', '#8eb19c', '#bed6be'],
    vase: ['#8e4926', '#c3783d', '#efb970', '#ffe1a0', '#db914a', '#87432a'],
    cup: ['#81372a', '#f7c799', '#a3472e', '#d5734f', '#faaf77', '#e28a66']
  };
  const colors = glazes[shape];
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const stops = [100,94,91,85,70,25].map((v,i) =>
    '<stop offset="'+v+'%" stop-color="'+colors[i]+'"/>').reverse().join('');
  const ring = (r,c,w) => '<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
  const relief = shape === 'plate' ?
    repeat(36,i => '<g transform="rotate('+i*10+' 50 50)"><path d="M50 9Q45 12 50 16Q55 12 50 9" fill="'+(i%2?'#42717a':'#235368')+'"/><circle fill="#96502d" cx="50" cy="18" r=".75"/></g>') +
    ring(34, '#345966',.6) + ring(30,'#4e8384',1) + ring(28.4,'#4e8384',.35) + ring(22,'#d1b591',.75)
    : shape === 'vase' ?
      repeat(24,i => '<path transform="rotate('+i*15+' 50 50)" d="M50 7q5 10 0 26" fill="none" stroke="#8c4a27" stroke-width="1.3" opacity=".55"/>') +
      ring(20,'#a75e2b',4) + ring(18,'#ffe2ae',4) + '<circle cx="50" cy="50" r="16" fill="#552c1e"/>'
    : ring(37,'#fff8de',.9) + ring(34,'#fff8de88',.5) + ring(31,'#fff8de66',.5) + ring(25,'#2e28242b',1.3) +
      '<path d="M18 34Q23 22 38 17M66 81Q79 75 83 64" fill="none" stroke="#fff9e1" opacity=".6" stroke-linecap="round" stroke-width="3"/>';
  const handle = shape === 'cup' ? '<path d="M64 38q31-13 30 12T64 62" fill="none" stroke="#97412c" stroke-width="10"/><path d="M64 38q31-13 30 12T64 62" fill="none" stroke="#ec946a" stroke-width="6"/>' : '';
  return '<svg aria-hidden="true" viewBox="0 0 100 100"><defs><radialGradient id="g'+key+'" fx="57%" fy="59%">'+stops+'</radialGradient>'+
    '<linearGradient id="l'+key+'" x2="70%" y2="100%"><stop stop-color="#fff1de" stop-opacity=".3"/><stop offset=".48" stop-color="#fffaea" stop-opacity="0"/><stop offset="1" stop-color="#2c1810" stop-opacity=".26"/></linearGradient></defs>'+
    handle+'<g transform="'+(shape==='cup'?'translate(0 9) scale(.82)':'')+'">'+
    '<circle cx="50" cy="50" r="46" fill="url(#g'+key+')"/>'+relief+
    repeat(85,i => '<circle cx="'+(50+Math.sin(i*39)*Math.sqrt(i)*4.7)+'" cy="'+(50+Math.cos(i*39)*Math.sqrt(i)*4.7)+'" r="'+(.16+i%4*.105)+'" opacity=".32" fill="#664834"/>')+
    '<circle cx="50" cy="50" r="46" fill="url(#l'+key+')"/>'+ring(45.6,colors[0],.7)+ring(43.8,'#fff0c5',.65)+'</g></svg>';
}
