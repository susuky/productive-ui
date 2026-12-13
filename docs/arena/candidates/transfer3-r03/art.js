const icons = {
  plus:'M12 5v14M5 12h14', minus:'M5 12h14', close:'M5 5l14 14M19 5 5 19',
  download:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
  folder:'M2 17V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v2M2 19l2-8h18l-2 8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z',
  done:'M20 12a8 8 0 1 1-3-6M9 11l3 3 9-10',
  down:'m6 9 6 6 6-6', remove:'M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
  undo:'M4 10h10a6 6 0 0 1 0 12h-5M9 5l-5 5 5 5',
  basket:'M2 10h20l-3 10H5L2 10Zm4 0 4-7m8 7-4-7m-5 11 .5 2.5M15 14l-.5 2.5',
  book:'M12 6c-2-2-6-2-10-1v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-4-1-8-1-10 1Zm0 0v14',
  tick:'M5 12l5 5L20 6'
}
function icon(name) {
  return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
}
function drawing(w,h,content) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-hidden="true" fill="none" stroke="#263e31" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+content+'</svg>'
}
function tomato(x,y,scale,angle) {
  return '<image href="./tomato.svg" width="64" height="64" transform="translate('+x+' '+y+') rotate('+angle+' 32 32) scale('+scale+')"/>'
}
const mushroom = `<path fill="#edd19a" d="M-7 2q4 5-1 16c-2 6 15 7 15 0L6 2"/>
<path fill="#bb6e39" d="M-21 2c-3-8 7-19 19-20C12-20 25-5 21 3 18 10-19 10-21 2Z"/>
<path stroke="#ffe9b6" stroke-width="3.6" d="M-8-11 7 0M-7 0 4-13"/>`
const egg = `<path fill="#fffcda" d="M-22 2C-22-9-4-21 11-16 22-12 28 0 18 8 13 14-22 22-22 2Z"/>
<ellipse fill="#ffb327" rx="10" ry="8" cx="1" cy="-2"/><path d="M-4-4q1-3 5-2" stroke="#fff8cc"/>`
const greens = `<path fill="#73a944" d="M0 5C-35-5-21-28-13-22-18-32-4-34 1-20 9-34 19-23 14-10 29-9 13 5 0 5Z"/><path d="M0 5 0-13M0 5-11-11M1 2l10-11"/>`
function place(shape,x,y,angle=0,scale=1) {
  return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+shape+'</g>'
}
function meal(recipe) {
  const names = recipe.ingredients.map(row => row.name).join(' ')
  const soup = /湯|羹|粥|鍋/.test(recipe.title)
  const rice = /飯|米/.test(recipe.title+names)
  const omelet = !rice && !soup && /蛋/.test(recipe.title)
  const shade = soup ? '#f9ad58' : omelet ? '#f9c857' : rice ? '#fff6df' : '#ebc997'
  const glaze = soup ? '#ef5b3a' : omelet ? '#f8d787' : rice ? '#9dcfd5' : '#f5a577'
  let food = ''
  if(rice) food += `<path fill="#fff8dc" d="M17 60C14 52 24 42 31 46c-5-7 7-14 13-9q5-14 16-6 8-10 20-5c3-9 21-9 25 0q15-7 19 5c13-4 26 3 25 10q12-1 13 10C179 57 146 73 99 77S15 71 17 60Z"/><path d="m41 52 3 2m-9 0-2 3m106-11-1 3m11 3-2 2m-22-19-2 2" stroke-width="1.5"/>`
  if(soup) food += '<path stroke="#ffeabd" stroke-width="4" d="M25 68q12-9 26 0t29 0m25-18q13 7 21 4m2 16 21-6"/>'
  if(/雞|肉/.test(names)&&!/雞蛋/.test(names)) food += '<path fill="#de884b" d="M34 60Q45 38 64 40l16 10-18 17Zm41-9q11-26 28-17l18 14-10 15Z"/><path stroke="#9d4b36" d="M51 47l14 9m29-16 16 10"/>'
  if(/菇/.test(names)) food += place(mushroom,58,soup?53:39,-17,0.9)
  if(/豆腐/.test(names)) food += '<path fill="#fff3d5" d="M81 46l16-9 19 6v15l-15 7-20-6ZM30 60l11-7 15 4v11l-12 5-14-5Z"/><path stroke-width="1.6" d="m82 46 18 6 16-9m-16 9v12M31 60l13 4 12-7m-12 7v8"/>'
  if (/蛋/.test(names)) food += place(egg,omelet?95:76,omelet?49:58,7,omelet?1.8:1)
  if(!rice&&!soup&&!omelet) food += tomato(82,16,.9,12)
  food += place(greens,132,soup?57:48,25,1.05)
  return drawing(180,132,`
    <ellipse cx="91" cy="121" rx="47" ry="6" stroke="none" fill="#142f21" opacity=".24"/>
    <path stroke="#fff2cd" stroke-width="3.5" d="M25 28l-5-7m14-1 1-9M156 30l7-7M84 16q-7-5 1-12"/>
    <path fill="#f6e7c3" d="M59 99h62v15c-5 11-56 12-62 2Z"/>
    <path fill="${glaze}" d="M7 56c3 38 35 56 80 57 44 2 78-17 85-57Z"/>
    <ellipse cx="90" cy="56" rx="83" ry="28" fill="#fff4d7"/>
    <ellipse cx="90" cy="58" rx="74" ry="21" fill="${shade}"/>
    ${food}
    <path fill="#527e36" stroke-width="1.6" d="m104 68 10-4 3 4-9 5Zm-63-3 7-4 3 5-7 3Zm43-26 8-6 4 5-8 5Z"/>
    <path stroke="#fff7da" stroke-width="4" d="M25 81q61 35 130 1M42 97l-1 3m17-2-1 7m19-4v7m18-7v7m18-8 1 7m17-10 2 5m11-11 3 4"/>
  `)
}
function groceryArt() {
  const carrot = `<path fill="#f47a2f" d="M2 95-21 8Q-24-9-8-13L10-16Q25-14 23 4L12 96Z"/><path d="M-20 6-9 8m23 8 8-3M-12 33l10 1M1-15q-14-25-3-49M5-14 15-55M-2-14-25-48" stroke-width="4"/><path fill="#469151" d="M1-13Q-46-29-39-49q1-12 18-4-6-12 3-17 11-7 19 11Q12-85 21-68t-5 27q22-9 12 6T1-13Z"/><path d="m1-14-26-29M1-15l11-39M0-18l-9-35"/>`
  const onion = `<path fill="#e4e7a6" d="M-10 88Q-11 38-30-67L-19-71-8-11-11-93H0L6-9 14-84 27-80 11 89Z"/><path d="M-7 20-9-17M3 25 6-10"/><path fill="#558c4a" d="M-22-31-30-67-19-71l8 38ZM-8-33-11-93H0l4 57Zm17-1 5-50 13 4-8 48Z"/>`
  const bag=`<path fill="#dca455" d="m92 167 69-27 183 26-24 145-143 16-65-21Z"/>
    <path fill="#ffdb91" d="m124 165 28-1 20 8 18-7 19 9 16-5 18 3 19-5 21 3 22-7 17 4 22-8-24 152-184 12Z"/>
    <path stroke="#b27e42" d="m137 319 9-30-12-56m188-24-12 53 1 33m-145 7 28 3m118-96-8 24M121 198l1 17"/>
    <path d="M187 195q0 61 58 55t50-62" stroke="#fffae3" stroke-width="10"/>
    <circle cx="187" cy="195" r="6" fill="#8b5336"/><circle cx="295" cy="188" r="6" fill="#8b5336"/>`
  let check=''
  for(let r=0;r<3;r++) for(let i=0;i<18;i++)check+='<rect x="'+(42+i*21)+'" y="'+(289+r*16)+'" width="21" height="16" fill="#d04e32" opacity="'+((i%2+r%2)*.27+.09)+'"/>'
  return drawing(470,380,`
    <circle cx="241" cy="186" r="165" fill="#f8e7b7" stroke="none"/>
    <g stroke="none" transform="rotate(-5 235 305)">${check}</g>
    <path fill="#263e31" opacity=".18" stroke="none" d="M54 334q20 16 235-6t88-26q-327-4-323 32Z"/>
    ${place(onion,144,150,-30,1.33)}
    ${place(carrot,204,101,-18,1.1)}
    ${place(carrot,251,123,16,.94)}
    ${place(greens,313,183,22,3.15)}
    ${place(mushroom,163,160,-26,1.42)}
    ${tomato(213,113,1.32,19)}
    ${bag}
    ${tomato(69,258,1.32,-14)}
    ${place(mushroom,340,310,62,1.4)}
    ${place(mushroom,379,289,-26,.89)}
    <path stroke="#e96138" stroke-width="4" d="m85 187-22 4m14 12-10 6m316-46 18-7m-14 22 23 3M140 71l-8-16m-4 18-13-6"/>
    <path fill="#729e47" d="M338 80q-9-33 23-37-2 25-23 37Zm-10 9q-33-6-28-26 22 1 28 26Z"/>
  `)
}
