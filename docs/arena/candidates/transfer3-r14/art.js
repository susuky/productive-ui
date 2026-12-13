const paths = {
  folder:'M3 19V5h6l2 3h10v4M3 19h16l3-8H6Z',
  down:'m6 9 6 6 6-6',right:'m9 5 7 7-7 7',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
  book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
  close:'M6 6l12 12M18 6 6 18', plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  undo:'M4 10h10a6 6 0 0 1 0 12h-3M4 10l6-6M4 10l6 6',
  check:'M4 12l5 5L20 6',basket:'M2 10h20l-3 10H5ZM6 10l4-7m8 7-4-7M9 13v4m6-4v4',
  saved:'M7 3H4v17h16V3h-3M7 2h10v4H7ZM8 13l3 3 5-6',
  switch:'M4 8h16l-4-4M20 16H4l4 4'
};
const svg = (box, art) => '<svg viewBox="'+box+'" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>';
function icon(name) {
  if (name==='logo') return svg('0 0 48 48','<path d="M17 13c3-3-4-5 1-9m8 8c6-4-4-6 2-10m6 11q-2-3 1-5" stroke="#c5522e" stroke-width="3"/><path fill="#19523d" d="M6 25H2v-4h5q4-4 14-4v-3h6v3q10 0 14 4h5v4h-4l-2 12q-1 5-7 6H16q-6-1-8-6Z"/><path stroke="#fff4ce" stroke-width="2" d="M10 24q12 1 28 0M13 29l1 6"/>')
  return svg('0 0 24 24','<path fill="none" stroke="currentColor" stroke-width="1.8" d="'+paths[name]+'"/>')
}
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));

/* Draw a dish from the ingredients and the recipe name. */
const ink='#443825';
const mushroom = '<path fill="#ffe3a5" d="M-10-4l4 29q10 6 15-2L7-6"/><path fill="#b76032" d="M-34 2C-37-20-20-34 1-34S36-19 34 2Q30 10 18 7 4 3-11 8-33 13-34 2Z"/><path fill="#fff1be" stroke="none" d="M1-22l18-1-13 6 10 10L1-13-17-5l12-11-14-9 16 4 4-9Z"/><path d="M-28-7q2-7 7-10M-1 10l1 8" stroke-width="2.8"/>';
const egg = '<path fill="#fffae3" d="M-36 0Q-17-32 17-29 47-26 41 4 37 30-8 28-47 25-36 0"/><ellipse rx="21" ry="18" cx="3" cy="0" fill="#ffb622"/><path stroke="#fff4a2" stroke-width="5" d="M-8-9q6-5 14-3"/>';
const leaf = '<path fill="#82a944" d="M1 4Q-29-5-19-53 12-41 1 4"/><path stroke="#365d35" stroke-width="3" d="M1 5l-14-40"/>';
const soup = '<path fill="#ffebbf" d="M-30-7l33-14 31 14v26L2 32l-32-14Z"/><path d="M-30-7 2 7 34-7M2 7v25"/>';
function dish(kind, big=false){
  const rice=kind==='rice', omelet=kind==='omelet', broth=kind==='soup';
  const color=broth?'#c15a37':omelet?'#de8126':'#237062';
  const light=broth?'#ffab66':omelet?'#ffcd57':'#72ad8d';
  let s='<ellipse cx="200" cy="275" rx="144" ry="15" fill="#c8bd92" opacity=".38"/>';
  if(big) s+='<path fill="#efe4c1" d="M33 217C3 152 45 86 122 61 181 43 268 48 306 69 376 108 394 177 362 221 331 264 253 269 211 255S61 280 33 217Z"/><g stroke="#c9743a" stroke-width="5"><path d="m50 66 10 12m4-27 4 17m-30 1 10 6M353 164l18-9m-12 24 13-2"/></g><g stroke="#a79b68" stroke-width="2.7" fill="none"><path d="M153 62C178 42 136 43 159 20M181 52q12-9 1-20M205 39q13-10 5-21"/></g>';
  s+='<g stroke="'+ink+'" stroke-width="'+(big?3.6:5.5)+'">';
  if (big) s+='<g transform="translate(280 130) rotate(36)"><rect x="-8" y="-127" height="149" width="16" rx="8" fill="#d7944f"/><ellipse cy="2" rx="34" ry="47" fill="#e1a25b"/><ellipse cy="3" rx="25" ry="36" fill="#bc743b"/><path d="M-13-10q-3 12 3 21" stroke="#f1b86c"/></g>';
  s+='<path fill="'+color+'" d="M148 240v26q48 21 104 0v-26"/><ellipse cx="200" cy="155" rx="143" ry="64" fill="#fff2cd"/><ellipse cx="200" cy="154" rx="133" ry="54" fill="'+(broth?'#dc883b':omelet?'#f0ae1f':'#f9d591')+'"/>';
  if (!broth) s+='<path fill="'+(omelet?'#ffc226':'#ffefc8')+'" d="M72 145q-1-16 15-24-4-23 19-26 10-17 31-14 7-16 27-11 14-12 30-6 12-9 30-1 23-3 31 16 15-2 24 14 15-1 23 10 19 2 21 25 14 9 3 28-7 44-126 50-133-6-128-61Z"/>';
  function item(art,x,y,r,scale=1){return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+scale+')">'+art+'</g>'}
  s+=item(leaf,117,127,-29,1.4)+item(leaf,117,126,3,1.45)+item(leaf,118,126,40,1.24);
  if(broth) s+=item(soup,121,147,0,.85)+item(soup,236,122,-14,.96);
  if (!omelet) s+=item(mushroom,157,broth?120:92,15,1.09);
  if (omelet||rice||big) s+=item(egg,omelet?179:249,omelet?118:110,-22,omelet?1.5:1.17);
  if(!rice||big) s+=item(mushroom,286,152,32,.86);
  if(rice) s+=item(mushroom,131,156,-21,.78);
  if(big||rice) s+='<g stroke="#874424" fill="#d08340"><path d="M156 174q-6-28 12-34 16-13 32-5l18 18-4 30Z"/><path d="M190 188q29-52 61-21l2 21Z"/><path stroke="#f9ba62" d="M173 147l10-4m33 31 14-6"/></g>';
  for (let [x,y,a] of [[188,114,55],[104,143,-20],[230,147,-12],[146,173,24],[170,158,58],[252,175,18],[203,182,-15],[283,115,-30],[211,86,-16]]) s+=item('<ellipse rx="10" ry="6" stroke="#376136" stroke-width="4" fill="#c9dc7a"/>',x,y,a,.85);
  s+='<path fill="'+color+'" d="M57 153C60 291 335 305 343 153Q324 208 200 208 83 208 57 153Z"/><path fill="'+light+'" d="M56 151C69 213 317 220 344 151l-3 20C315 233 80 230 59 171Z"/><path d="M116 228q42 44 140 24" stroke="'+light+'" stroke-width="6"/><path d="m120 209 4 15m14-11 4 15m15-11 3 15m16-13 1 16m18-14 1 15m19-15-1 14m20-15-3 13m20-16-4 13m21-17-5 14m22-18-7 13" stroke="#f8eab2" stroke-width="5"/>';
  if(big) s+=item(mushroom,87,245,-43,.93)+item(leaf,299,269,81,.98)+item(leaf,299,269,111,.81)+'<g stroke="#39572f" fill="#cce18f"><ellipse cx="126" cy="276" rx="11" ry="6"/><ellipse cx="278" cy="282" rx="8" ry="5"/></g>';
  return svg(big?'0 0 400 308':'41 39 318 254', s+'</g>');
}
function plate(recipe){
  const type=/湯|羹/.test(recipe.title)?'soup':/飯|粥/.test(recipe.title)?'rice':/蛋/.test(recipe.title)?'omelet':'mixed';
  return '<span class="plate">'+dish(type)+'</span>';
}
document.getElementById('illustration').innerHTML=dish('mixed',true);
