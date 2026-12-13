// Kitchen illustrations. Plates repeat at the recipe index and the portion editor.
const icons = {
  folder: '<path d="M3 18V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v2M3 19l2-8h17l-2 8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  undo: '<path d="M4 11h10a6 6 0 0 1 6 6v2M10 5l-6 6 6 6"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  basket: '<path d="M2 10h20l-3 10H5L2 10Zm4 0 4-7m8 7-4-7m-4 11v2m4-2v2"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>'
};
function icon(k) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" focusable="false" aria-hidden="true">'+icons[k]+'</svg>';
}
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=icon(el.dataset.icon);
const kitchen = (() => {
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const at=(shape,x,y,a=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+shape+'</g>';
  const mushroom='<path fill="#d4a661" d="M-9 5h18l-1 22q-5 4-13 0Z"/><path fill="#794127" stroke="#603421" stroke-width="1.5" d="M-30 4C-28-32 26-34 29 3 24 23-26 23-30 4Z"/><path fill="#9c6039" d="M-27 3C-20-25 13-29 24-6 5-10-4 10-27 3Z"/><path fill="#ffe7ae" d="M-18-12-3-7 8-20 4-6 22 0 1-2-9 10-6-3Z"/><path fill="none" stroke="#f3c586" stroke-width="1.7" d="M-22-6q-4 3-3 7m40 8 5-3"/>';
  const tofu='<path fill="#dfb874" d="M-17-10 16-13 18 13-15 19Z"/><path fill="#fff6d6" stroke="#f8e6b7" d="M-17-16H15V12H-17Z"/><path stroke="#f5dca3" stroke-width="2" d="M-10-12h3m-3 6h1M5 7h4"/>';
  const chicken='<path fill="#b95b28" d="M-19-8Q-16-20 7-18L22-4Q21 18 0 19L-17 15Z"/><path fill="#e49044" d="M-19-9C-4-19 11-23 20-1L10 8Q-13 19-19-9Z"/><path stroke="#f7bc6f" stroke-width="3" fill="none" d="m-10-6 13-6M-6 1 8-5"/>';
  const onion='<ellipse fill="#99b744" stroke="#486831" stroke-width="3" rx="7" ry="5"/><ellipse fill="#f2d985" rx="3.4" ry="2"/>';
  const leaf='<path fill="#366439" d="M0 0Q-35-7-20-52-3-36 0 0Z"/><path stroke="#a0b456" stroke-width="2" d="m0 0-17-38"/>';
  const greens=at(leaf,-3,5,-42)+at(leaf,-2,5,17)+at(leaf,-3,5,67);
  const egg='<path d="M-68-4C-65-42-32-65 1-60 40-58 44-29 63-4 81 21 41 60 9 61-43 64-72 43-68-4Z" fill="#fff9df" stroke="#e5a34d" stroke-width="4"/><circle cy="-3" r="33" fill="#dc6c12"/><circle cy="-6" r="31" fill="#ffa915"/><path fill="#ffce3a" d="M-31-7Q-17-50 17-30 15-15-31 2Z"/><path stroke="#fff5cb" stroke-width="5" stroke-linecap="round" fill="none" d="m-20-19 8-6m7-1h1"/>';
  const omelet='<path fill="#d97711" d="M-88 14Q-84-73-26-80 31-97 72-34 108 4 63 54 40 88-23 81-77 66-88 14"/><path fill="#ffcc42" d="M-86 4C-64-100 50-110 81-10 67 47-47 69-86 4Z"/><path fill="#fff197" d="M-81 0Q-52-93 33-63 48-32-2-47-25-28-11-21-48-11-54-31Z"/><path fill="#f6a723" d="M-87-1C-25 62 57 27 82-12Q86 60 10 76-69 75-87-1Z"/><path fill="#ffda55" d="M-85-3Q10 63 82-14 54 33 9 41-36 53-85-3Z"/>';
  function grains(color) {
    return repeat(174,i=>{
      const a=i*2.39996, d=Math.sqrt(i)*6.15;
      return at('<ellipse fill="'+color[i%color.length]+'" rx="7.5" ry="3.25"/>', Math.round(d*Math.cos(a)),Math.round(d*Math.sin(a)),(i*263)%175);
    });
  }
  function make(style) {
    const [rim, stripe, base] = {chicken:['#f8f1da','#335c61','#e8b968'],egg:['#fbf5dc','#bd5232','#f2d99d'],soup:['#603420','#ac4523','#c77832'],omelet:['#e1ead7','#44795e','#f7f5e4'],garden:['#fff8e2','#587153','#f5e8c2']}[style];
    let food='';
    if(style==='chicken'||style==='egg') food+=grains(style==='egg'?['#fff6de','#fffaf2','#f9ecc6']:['#fee1a2','#f8c982','#e5a45d','#ffe9ae']);
    if(style==='chicken') food+=at(chicken,-46,-4,26,1.25)+at(chicken,-4,35,30,1.3)+at(chicken,-50,30,-33,.75)+at(chicken,39,-24,25,1.2)+at(mushroom,-9,-41,-29,1.17)+at(mushroom,40,28,45)+at(greens,-5,17,30,.68);
    if(style==='egg') food+=at(egg,-5,1,-7,1)+at(greens,35,-24,55,.52);
    if(style==='soup') food+=grains(['#e8aa56','#edb356','#da9146','#ebb45e'])+at(tofu,-44,-26,27)+at(tofu,41,30,24)+at(tofu,-4,12,-18,1.2)+at(tofu,26,-44,12,.9)+at(mushroom,40,-10,16,.94)+at(mushroom,-39,39,-50,.87)+at(greens,4,9,-16,.85);
    if(style==='omelet') food+=at(omelet,0,0,-14)+at(mushroom,31,-22,41,.96)+at(mushroom,-24,-24,-11,.8)+at(greens,-10,12,15,.65);
    if(style==='garden') food+=at(greens,-35,-6,-17,1.26)+at(greens,41,6,81,1.11)+at(greens,26,59,87)+at(greens,-5,53,-78)+at('<circle r="23" fill="#de593b"/><path stroke="#ffb84a" stroke-width="4" d="m0 0-6-12m6 12 12-3M0 0l-5 10"/>',-31,24,26)+at(greens,12,27,0,.69);
    food+=repeat(15,i=>at(onion,Math.round(Math.cos(i*2.4)*(43+(i*5)%29)), Math.round(Math.sin(i*2.4)*(44+(i*5)%23)),28*i,.68+(i%4)/11));
    food+=repeat(18,i=>at('<ellipse rx="1.25" ry="3" fill="'+(i%2?'#704525':'#fff7c9')+'"/>', Math.round(60*Math.sin(i*7)),Math.round(48*Math.cos(i*9)),53*i));
    return '<symbol id="dish-'+style+'" viewBox="-116 -116 232 232"><circle r="109" fill="'+rim+'" stroke="#dfd3b5" stroke-width="2"/><circle r="103" fill="none" stroke="'+stripe+'" stroke-width="2.3"/><circle r="95" fill="none" stroke="'+stripe+'" stroke-dasharray="1 9" stroke-linecap="round" stroke-width="6"/><circle r="87" fill="'+base+'" stroke="'+stripe+'" stroke-width="2"/>'+food+'</symbol>';
  }
  document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+['chicken','egg','soup','omelet','garden'].map(make).join('')+'</defs></svg>');
  function plate(r) {
    const t=r.title;
    const style=/湯|羹|鍋|粥/.test(t)?'soup':/煎蛋|烘蛋|蛋餅/.test(t)?'omelet':/蛋/.test(t)?'egg':/雞|飯|肉/.test(t)?'chicken':'garden';
    return '<svg class="plate" viewBox="0 0 232 232" aria-hidden="true" focusable="false"><use href="#dish-'+style+'"/></svg>';
  }
  const board='<svg class="spread" viewBox="0 0 520 370" aria-hidden="true" focusable="false"><defs><pattern id="cloth" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#fff5db"/><path d="M0 4h26M4 0v26" stroke="#c04a2e" stroke-width="7" opacity=".34"/></pattern></defs><g transform="translate(84 41) rotate(9 160 135)"><rect x="19" width="329" height="285" rx="5" fill="url(#cloth)"/><rect x="24" y="5" width="319" height="275" rx="4" fill="none" stroke="#b77657" stroke-dasharray="3 3"/></g><g transform="rotate(-13 212 191)"><rect x="22" y="44" width="388" height="280" rx="57" fill="#ce8c4a"/><rect x="22" y="35" width="388" height="280" rx="57" fill="#efb967"/><rect x="30" y="43" width="372" height="264" rx="50" fill="none" stroke="#cb8740" stroke-width="2"/><path d="M42 147q55-10 121-4T386 138M46 191q74 8 104 0T390 189M68 65q56 8 133-3t143 3M62 286q62 7 151 0T358 279M46 229q96-12 168-4t167-8" fill="none" stroke="#d69a4f" stroke-width="3"/></g>'+at(greens,90,114,-20,1.55)+at(greens,77,122,-51,1.1)+at(mushroom,60,159,-35,1.32)+at(mushroom,100,203,39,1.19)+'<ellipse cx="237" cy="185" rx="140" ry="143" fill="#945526" opacity=".27"/><use href="#dish-chicken" x="84" y="24" width="295" height="295"/><g transform="rotate(18 393 172)"><path fill="#61371e" d="M377 11h11l-4 330h-5ZM398 7h11l-4 330h-5Z"/><path stroke="#ab4a26" stroke-width="10" d="M382 12v91m21-94v91"/><path stroke="#ffda8b" stroke-width="3" d="M377 40h10m11-3h10m-31 10h10m11-3h10m-31 45h10m11-3h9"/></g>'+at(onion,141,324,-9,1.3)+at(onion,168,331,35,.93)+at(greens,422,307,80,1.14)+'</svg>';
  return {plate,board};
})();
