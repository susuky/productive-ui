// Four miniature wetland landscapes. Each keeps its own sky and horizon on paper.
const reeds = (x,y,s,color) => '<g transform="translate('+x+' '+y+') scale('+s+' '+Math.abs(s)+')" fill="'+color+'">'+
  '<path d="M0 0Q-6-68-29-88Q-17-71-6 0M-5 0Q-27-46-46-48Q-27-35-11 0M2 0Q5-51 31-63Q15-46 8 0M3 0Q9-26 41-30Q19-23 12 0M4 0Q-3-83 17-112Q1-66 9 0"/>'+
  '<path d="M2 0L-10-108M-11 1Q-20-51-41-67" fill="none" stroke="'+color+'" stroke-width="2"/>'+
  '<rect width="8" height="34" rx="4" x="-15" y="-122" transform="rotate(-6 -11 -105)"/>'+
  '<rect width="7" height="26" rx="4" x="-45" y="-84" transform="rotate(-29 -42 -70)"/></g>';

function water(color) {
  return '<path fill="'+color+'" opacity=".62" d="M-3 94h95l-31 2H-3zm115 9h63l-40 2zm151-4h86l-67 2zm-31 25h76l-31 3zm-203-5h97l-74 3zm112 14h89l-20 2h-42zm-74 9h56l-24 2zm198-28h45l-27 2z"/>';
}
function backdrop(sunX, sunY, distant, near, pool, glow) {
  return '<circle cx="'+sunX+'" cy="'+sunY+'" r="41" fill="'+glow+'"/>'+
    '<path fill="'+distant+'" d="M0 43q44 1 74 14t66 8q58-20 96-7t72-1q32-14 55-15v56H0Z"/>'+
    '<path fill="'+near+'" d="M0 65q33-9 67 3t61 6q77-24 136-5T360 56v42H0Z"/>'+
    '<path fill="'+pool+'" d="M0 85h360v70H0z"/>'+water(glow);
}

const beds = backdrop(202,53,'#e3a451','#c4773a','#f4b558','#fff2b4')+
  '<path fill="#7d4628" d="M0 67q45 2 64 13t57 13L0 98m360-28q-19-1-61 15t-54 4l115 9z"/>'+
  '<path d="M117 25q10-2 17 6 4-10 17-14-13 8-16 18-10-8-18-10m40 13q7-1 13 3 2-6 12-8-8 4-11 12-7-6-14-7m87-17q9-2 13 2 4-7 14-9-9 5-13 13-7-5-14-6" fill="#4c3826"/>'+
  reeds(28,143,.8,'#aa5326')+reeds(302,149,.64,'#b76c25')+
  reeds(333,164,-1.3,'#48391f')+reeds(267,177,-.91,'#714227')+
  reeds(82,164,1.25,'#4e3c22')+reeds(6,171,1.16,'#372f1c')+
  '<path fill="#372f1c" d="M0 128q68-1 96 12t84 10L0 160zm360-2q-43 2-66 13t-91 16H360Z"/>';

const pool = backdrop(117,48,'#76b7bb','#428e98','#74bfc2','#fff0b5')+
  reeds(15,158,.76,'#1c655e')+reeds(346,169,-.91,'#1b625e')+
  '<path fill="#293e34" d="M-5 103q58 21 129 18l87-7 61-6-32 7q-52 7-108 13Q44 142-4 121Z"/>'+
  '<path fill="none" stroke="#a04820" stroke-width="4" stroke-linecap="round" d="m167 103-5 17 10-1m10-17 4 14 7-1"/>'+
  '<path fill="#123641" d="m156 90-47 46-9-1 24-33zm0 7-25 36-18 2 23-38z"/>'+
  '<path fill="#ee812d" d="M137 92q21-30 46-44 42-8 34 32-10 42-59 32l-28-8Z"/>'+
  '<path fill="#fff6d5" d="M178 56q7-14 35-9l2 26q-7 0-11-8l-14 17Z"/>'+
  '<path fill="#09485d" d="M102 117q18-36 56-61l18-11-11-4 15-3-15-7 14-1-8-7 18 1-9-6q39-13 55 15l4 11-29 8-23-1-9 30q-16 26-76 36Z"/>'+
  '<path fill="#137f9c" d="M165 63q-24 9-42 38l38-16 20-21q-1-8-16-1Zm13-39q25-13 49 4l-26-2-11 4Z"/>'+
  '<path fill="#50d0d6" d="M108 111q21-40 61-53l3 3q-36 14-64 50Zm77-84 7-4 4 2-7 5Zm12-4 6-2 4 2-7 2Zm-38 54 8-5-2 5-7 3Zm-12 9 7-7 1 4-8 5Z"/>'+
  '<path fill="#fb9436" d="M182 39q21-9 35 0l-13 7-8 6Z"/>'+
  '<circle cx="221" cy="35" r="5.7" fill="#fff6dc"/><circle cx="222" cy="35" r="4.5" fill="#132e32"/><circle cx="223" cy="34" r="1.3" fill="white"/>'+
  '<path fill="#143237" d="m231 36 62 6-62 4Z"/><path fill="#a95230" d="m232 43 48 0-47 5Z"/>';

const bend = backdrop(240,60,'#d78b6c','#a25650','#e79877','#ffedaa')+
  reeds(334,152,-.88,'#764039')+reeds(30,149,.57,'#91453b')+
  '<path fill="#623b2d" d="M28 118q33-34 79-41 39-5 88 8l-5-16q-4-17 12-29a10 10 0 0 1 17-8q32-7 51 20l15 5q8 30-25 41l-3 15q-103 34-229 5Z"/>'+
  '<path fill="#8e5236" d="M38 112q74-48 145-21l-43-5q-56 3-102 26Zm159-49q3-23 29-27 27-2 36 18l-16 8-40-5Z"/>'+
  '<path fill="#e7b783" d="M195 65q26 9 40 0 26-19 50-6 3 23-26 36l-1 16-68 11q29-10 29-29 1-11-24-28Z"/>'+
  '<path fill="#2f2722" d="M266 58q9-9 23 0-4 11-12 10Z"/><circle cx="246" cy="52" r="4.6" fill="#2f2722"/><circle cx="247" cy="51" r="1.4" fill="#fff"/>'+
  '<circle cx="210" cy="40" r="6" fill="#422923"/>'+
  '<path d="m278 67q0 10-16 9m9-5-30-6m31 9-35 4m40-4 28 2m-26-5 24-5" stroke="#392820" stroke-linecap="round" stroke-width="1.5" fill="none"/>'+
  '<path fill="#e79877" d="M0 113h105l17 4 26-4h148l-40 9H0Z"/>'+
  '<path fill="#ffdb9c" d="M110 111h87l-32 3h-36zm113 5h93l-71 3zM16 115h69l-54 4zm55 8h96l-5 3zm211 10h78v2z"/>';

const chorus = backdrop(120,50,'#97b887','#65977e','#77b09a','#fff0b2')+
  reeds(335,148,-.8,'#37614f')+reeds(39,159,.9,'#416853')+
  '<path fill="#205342" d="M108 115a106 21 0 1 1 8 8l45-9Z"/>'+
  '<path fill="#3a7444" d="M118 106Q87 95 112 74q23-18 58 14l43-1q31-41 58-7t-20 26Z"/>'+
  '<path fill="#76a63d" d="M127 101q-6-51 17-54 1-31 28-26l16 12 25 1q10-19 30-9 11 7 9 25 21 18-7 35l-6 14-9 6h-72Z"/>'+
  '<path fill="#fff2a6" d="M139 61q41 5 81 1 29-3 39-10-1 46-53 51-41 5-67-42Z"/>'+
  '<path d="M152 53q63 13 97-6" stroke="#234735" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '<g fill="#263f31"><circle cx="165" cy="39" r="13"/><circle cx="230" cy="39" r="13"/><circle cx="199" cy="49" r="2"/><circle cx="207" cy="49" r="2"/></g>'+
  '<g fill="#fff9da"><circle cx="169" cy="35" r="4"/><circle cx="234" cy="35" r="4"/></g>'+
  '<path fill="#91b543" d="m142 72 20 7 9 25 18 6-11 2-8-2-9 6-10-3-13-4 18-5zm90 1-8 27-15 7 11 1 9-2 7 5 11-4-10-7 10-25z"/>'+
  '<path fill="#2d6951" d="M0 129q30-21 95 6l-26 3 31 7H0Zm298 26q-5-16 62-19v19Z"/>';

export const habitats = [
  ['#f7ca74', beds], ['#a5dfe0', pool], ['#f6b598', bend], ['#c4dc9f', chorus]
].map(([sky, landscape]) => ({
  sky,
  illustration: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 154">'+landscape+'</svg>')
}));
