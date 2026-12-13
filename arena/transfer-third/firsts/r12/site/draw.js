const paths = {
  plus:'M5 12h14M12 5v14',
  minus:'M5 12h14',
  check:'m4 12 5 5L20 6',
  close:'M6 6l12 12M6 18 18 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  chevron:'m6 9 6 6 6-6',
  folder:'M3 18V5q0-1 1-1h5l3 3h7q1 0 1 1v3M3 19l2-8h17l-2 8q0 1-1 1H4q-1 0-1-1Z',
  upload:'M12 15V3m-5 5 5-5 5 5M4 14v5q0 1 1 1h14q1 0 1-1v-5',
  download:'M12 3v12m-5-5 5 5 5-5M4 14v5q0 1 1 1h14q1 0 1-1v-5',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 14q0 1 1 1h8q1 0 1-1l1-14M10 10v7m4-7v7',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  pan:'M2 9h20M5 9l1 9q0 2 2 2h8q2 0 2-2l1-9M3 6h18M10 6V3h4v3',
  list:'M9 4H5v17h14V4h-4M9 3h6v4H9ZM9 12h6M9 16h4',
  undo:'M9 5 3 11l6 6M3 11h12q6 0 6 6v2',
  file:'M4 3h10l6 6v12H4ZM14 3v6h6M8 13h8M8 17h5',
  basket:'M2 10h20l-3 10H5ZM6 10l4-7m8 7-4-7m-4 11v2m4-2v2',
  saved:'M19 11v7q0 2-2 2H6q-2 0-2-2V7q0-2 2-2h8M9 11l3 3 9-10',
};
function icon(key) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));

const paper = ['#f7e6ca','#e4ebcf','#f7e2d9','#dcebe6'];
const dishes = ['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'];
const shroom = `<path d="M-14-3Q-9-17 5-13q14 5 10 17t-18 9Q-18 10-14-3" fill="#884124"/><path d="M-8-7 8 7M0-10v20M-10 4 9-5" stroke="#f8cf85" stroke-width="2.8" stroke-linecap="round"/>`;
const chicken = `<path d="M-13-10Q4-20 14-6l1 12Q-2 21-15 8Z" fill="#d47a38"/><path d="M-13-10Q0-18 14-6L-4 4Z" fill="#efad54"/><path d="M-8-4 1-11M-4-1 6-8" fill="none" stroke="#ab5322" stroke-width="2.3"/>`;
const tofu = `<path d="M-14-9 5-14l10 10v12L-5 14l-9-10" fill="#ebcb83"/><path d="M-14-9 5-14l10 10-20 6Z" fill="#ffffe6"/><path d="M-5 2v12l20-6V-4Z" fill="#f9e9bb"/>`;
const egg = `<path fill="#fffef2" d="M-38-7q-1-22 23-27 16-15 36-1 22-1 19 21 17 26-8 36 0 17-24 16-21 12-31-6-25-3-15-21-13-11 0-18"/><circle r="23" fill="#ed7917"/><circle r="21" cy="-2" cx="-1" fill="#ffae17"/><path d="M-14-5q1-7 9-9" stroke="#ffe36e" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const omelet = `<path d="M-54 3q-8-19 12-30 6-19 23-18 10-17 34-9 19-2 24 13 16 3 15 22 11 19-2 35-1 12-12 17-4 19-25 19-23 13-33 1-22 1-28-17-18-6-8-33" fill="#e2902e"/><path d="M-42 5q-6-16 7-22-1-16 17-17 8-17 30-12 15-4 20 13 14 5 12 17 12 13 1 26Q41 49 8 40q-27 15-41-9-19-4-9-26" fill="#ffcf4b"/>`;
function plate(type){
  const place=(piece,points)=>points.map(([x,y,r=0,s=1])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${piece}</g>`).join('');
  const rim=['#255f56','#51749d','#ef7948','#277675','#477568'][type];
  let content='';
  if(type===0 || type===1){
    for(let n=1;n<54;n++){
      let a=n*2.39,r=Math.sqrt(n)*7;
      content+=`<ellipse fill="${n%2?'#eacb96':'#fadfa9'}" rx="4.4" ry="2.4" transform="translate(${Math.cos(a)*r} ${Math.sin(a)*r}) rotate(${n*70})"/>`;
    }
    content+=type===0 ?
      place(chicken,[[-24,-23,6],[12,-34,26],[3,-7,16],[34,12,45],[-31,12,-44],[-8,34,10]])+
      place(shroom,[[35,-17,44,.85],[-25,0,-25],[10,19,-38,1.02]]) :
      place(egg,[[1,0,23]]);
  }else if(type===2) {
    content=omelet+place(shroom,[[26,-22,58,.82],[-13,-16,60],[0,24,-20],[29,12,10,.74],[-31,14,-35,.76]]);
  }else if(type===3){
    content=`<circle r="58" fill="#ecb558"/><path d="M-49-6q28-33 36-21t32 9 23 30M-35 22Q-4-1 6 10t28 16M-22 37q28-9 31 7" stroke="#ffe692" stroke-width="7" stroke-linecap="round" fill="none"/>`+
      place(tofu,[[-29,-13,6],[-3,-32,-13],[8,2,25],[35,9,-35],[-14,33,6]])+
      place(shroom,[[29,-23,125,.89],[-31,13,-15],[16,32,48,.8]]);

  }
  const green=`<path d="M-5-3H5v7H-5Z" fill="#328143"/><path d="M-4 3H4" stroke="#89ad41" stroke-width="2.6"/>`;
  content+=place(green,[[-7,-45,20],[-33,33,-32],[7,42,24],[-14,24,-24],[26,-9,29],[20,32,53],[-42,-7,40],[-29,-26,17],[13,-28,-45],[42,20,-40],[-26,-5,-38]]);
  return `<svg viewBox="0 0 170 170" class="plate" aria-hidden="true"><ellipse cx="88" cy="92" rx="74" ry="71" fill="#41401a" opacity=".13"/><g transform="translate(84 83)"><circle r="73" fill="#fffef6"/><circle r="68" fill="none" stroke="${rim}" stroke-width="4.5"/><circle r="61" fill="${type===0?'#faeecb':'#fff7e3'}" stroke="${rim}" stroke-width="1.5"/>${content}</g></svg>`;
}
const plates = [0,1,2,3].map(plate);
function drawing(recipe) {
  const t = dishes.indexOf(recipe.id);
  if(t>=0 && recipe.title===examples[t].title)return plates[t];
  return `<svg viewBox="0 0 60 60" class="plate" aria-hidden="true">
    <circle cx="30" cy="30" r="28" fill="#e3ead8"/>
    <path fill="#fffdf2" stroke="#36634e" stroke-width="2" d="M12 18q9-4 18 0 9-4 18 0v24q-9-4-18 0-9-4-18 0ZM30 18v24"/>
    <path stroke="#9da76a" stroke-width="2.5" stroke-linecap="round" d="M17 24h7m-7 5h8m-8 5h5M36 34h7"/>
    <path fill="#e67540" d="M39 28q-9-1-4-7 4 0 4 5 1-7 6-5-1 6-6 7"/>
  </svg>`;
}
