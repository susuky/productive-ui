/* Original ink and flat colour drawings. All labels are live HTML. */
const iconPaths = {
  add:'M5 12h14m-7-7v14', minus:'M5 12h14', close:'M6 6l12 12M6 18 18 6',
  upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
  save:'M12 3v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  open:'M3 19V6a2 2 0 0 1 2-2h5l2 3h6a2 2 0 0 1 2 2v1M3 19l3-8h16l-3 9H4z',
  down:'m6 9 6 6 6-6',arrow:'M4 12h16m-6-6 6 6-6 6',check:'m4 12 5 5L20 6',
  undo:'M3 11h11a7 7 0 0 1 7 7v1M9 5l-6 6 6 6',
  redo:'M21 11H10a7 7 0 0 0-7 7v1M15 5l6 6-6 6',
  book:'M4 18V6a3 3 0 0 1 3-3h12v14H7a2 2 0 0 0 0 4h12v-4M8 7h7M8 10h4',
  basket:'M2 10h20l-3 10H5zM6 10l4-7m8 7-4-7M9 13l.5 4m5-4-.5 4',
  file:'M6 2h8l5 5v15H5V2zm8 1v5h5M9 12h6m-6 4h4'
}
function icon(k) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[k]+'"/></svg>'
}
const stamp = `<svg class="stamp" viewBox="0 0 50 48" aria-hidden="true">
<g fill="none" stroke="#194838" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M15 37q9 5 19 0l-1 5q-9 3-17 0Z" fill="#164634"/>
<path d="M3 20q2 20 21 20t21-20Z" fill="#f0a747"/>
<path d="M6 24q21 5 36 0" stroke="#fff9e8"/>
<path d="M3 20q23 4 42 0M21 16Q18 3 36 2q0 15-15 14Zm-5 0Q6 16 6 7q11-1 10 9Z" fill="#36735a"/>
<path d="M23 14 30 8" stroke="#fff9e8" stroke-width="1.5"/>
<path d="M13 31l5 3" stroke="#97371f"/></g></svg>`

const sunnyEgg = `<path fill="#fffdf2" d="M18 46Q23 33 39 36Q47 27 55 34Q69 39 65 48Q60 56 47 54Q35 65 22 56Q14 53 18 46Z"/>
<ellipse fill="#f0a030" cx="42" cy="45" rx="10" ry="7"/><path stroke="#fff2c3" d="M36 44q1-3 6-3" fill="none"/>`
const shroom = `<g stroke-width="1.4"><path d="M-4 -1l-2 10q6 4 10 0L3-1Z" fill="#fdeaca"/><path fill="#a55936" d="M-11 0Q-11-10 0-10Q10-10 12 0Q11 5 0 4Q-11 4-11 0Z"/><path d="m-4-5 8 5m-8 0 8-6" fill="none" stroke="#fff2d7"/></g>`
const sprinkle = `<path d="m26 35 4 2m5 15 5-2m11-9 5 1m6 10 4-4m8-9 4-1m-32-7 4 2m7 22 3 3m-39-16 4 1" fill="none" stroke="#347350" stroke-width="3.5"/>`
function dish(recipe) {
  const title=recipe.title
  const soup=/湯|羹|鍋|粥|燉/.test(title)
  const flat=/煎|炒|烘|烤|餅/.test(title)&&!soup
  const egg=/蛋|omelet/i.test(title)
  const mushroom=/蕈|菇/.test(title)
  const chicken=/雞肉|雞腿|chicken/i.test(title)
  const rice=/米|飯|rice/i.test(title)
  const stock=soup?'#e7b66c':flat?'#f4b240':rice?'#fff1d3':'#e59b5d'
  const plate=soup?'#387363':flat?'#faf7df':egg?'#628e9c':'#cf6039'
  const rim=flat?'#35745c':'#fffbeb'
  let food=''
  if (rice) for(let i=0;i<24;i++){
    const t=i*2.4,x=50+Math.cos(t)*6.8*Math.sqrt(i),y=43+Math.sin(t)*3*Math.sqrt(i)
    food+='<path stroke="#c9a977" stroke-width="1.3" d="M'+x+' '+y+'l'+(i%2?'-2.4 1':'2.4 1')+'"/>'
  }
  if(soup) food+=`<path d="M20 43q8-8 19-4t26-2t14 6m-53 5q17-4 25 1t18 1" fill="none" stroke="#ffefa2" stroke-width="4"/>
   <path d="M28 39l12-6 10 3v8l-12 6-10-4Zm24 8 9-7 11 4v7l-9 6-11-4Z" fill="#fff6d9"/>
   <path d="m28 39 10 4 12-7m-12 7v6m14-2 11 4 9-7m-9 7v6" fill="none" stroke="#c6aa79"/>`
  if(chicken) food+=`<path d="M22 43q-6-6 3-10l13 3q15 14 0 14Zm27 11q-6-12 4-17l16-1 5 8-12 11Z" fill="#c97842"/><path d="m27 37 9 4m-10 0 11 4m29-5-10 9m14-6-10 9" stroke="#7f492c" fill="none"/>`
  if(flat) food+=`<path d="M15 45q7-16 28-14q13-6 22 2q15 0 21 14q-5 12-20 10l-12 4-27-3Z" fill="#ffcd50"/><path d="M20 46q10 8 27 7t31-11" fill="none" stroke="#d98825" stroke-width="4"/>`
  else if(egg&&!soup) food+=sunnyEgg
  if(!rice&&!chicken&&!mushroom&&!egg&&!soup)food+=`<path fill="#82a55c" d="M51 52q-33 2-26-16q8-10 17-3l7 5q14-18 25-2t-23 16Z"/><circle fill="#d95432" cx="43" cy="38" r="8"/><circle fill="#ffcf5a" cx="62" cy="47" r="7"/>`
  if(mushroom)food+=`<g transform="translate(60 35)rotate(22)scale(.91)">${shroom}</g><g transform="translate(35 45)rotate(-24)scale(.82)">${shroom}</g>`
  return `<svg viewBox="0 0 100 92" aria-hidden="true" class="dish">
   <ellipse cx="50" cy="81" rx="34" ry="6" fill="#193d2a" opacity=".1"/>
   <g fill="none" stroke="#3b3e2e" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">
   <path d="M38 21q-6-4-1-9m12 7q-8-8-1-14m12 15q-3-4 2-8" opacity=".65"/>
   <path d="M34 72v6q15 8 32 0v-6Z" fill="${plate}"/>
   <path d="M7 44Q${flat?'10 74':'12 79'} 50 77Q${flat?'90 74':'88 79'} 93 44Z" fill="${plate}"/>
   <path d="M16 60Q51 81 84 60" stroke="${rim}" stroke-width="2.4"/>
   <ellipse cx="50" cy="44" rx="43" ry="20" fill="#fffae9"/>
   <ellipse cx="50" cy="44" rx="36" ry="15.5" fill="${stock}"/>
   ${food}${sprinkle}</g></svg>`
}
const harvest = `<svg class="harvest" viewBox="0 0 400 330" aria-hidden="true">
<ellipse fill="#d4cec1" opacity=".55" cx="195" cy="296" rx="164" ry="10"/>
<path fill="#e7ebd9" d="M52 217Q4 111 112 63T316 66Q409 192 297 267Q145 310 52 217"/>
<g stroke="#233e31" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">
<g transform="rotate(-17 148 165)"><path fill="#efb263" d="M104 193Q88 41 124 17Q163-5 165 79L163 192Z"/>
<path stroke="#fff0c5" stroke-width="9" d="m118 60 22-14m-26 47 29-19m-28 50 28-18m-28 50 31-20"/>
<path d="m118 55 22-14m-25 47 28-19m-29 50 29-18m-28 50 31-20" stroke="#b7682e" stroke-width="2"/></g>
<g transform="rotate(32 249 129)">
<path fill="#216347" d="M223 104Q150 87 171 26q46 12 52 78ZM232 95Q221-9 263 2q12 44-31 93Z"/>
<path fill="#83a853" d="M239 99Q258 39 298 37q-3 51-59 62ZM217 89Q184 48 208 3q33 11 9 86Z"/>
<path d="m209 49 21 73m-3-19 22-64m-18 60 44-37" stroke="#e7e9ac" stroke-width="2.5"/>
<path fill="#ee7536" d="M180 122Q170 68 229 83q48 9 29 56l-38 106Z"/><path d="m189 111 20-4m26 24 21 1m-59-2 12-1" stroke="#a3411f"/>
</g>
<g fill="#4d8754"><path d="M150 158q-7-64 23-68q-5-36 19-30q32-6 25 46q19 8-14 62Z"/>
<path stroke="#dce7af" d="M185 159q16-45 10-82m-6 58-22-24m26 0 9-14"/></g>
<g transform="translate(303 149) rotate(17) scale(3.15)">${shroom}</g>
<circle cx="104" cy="164" r="44" fill="#d95b39"/>
<path d="m81 126 17 6 1-16 8 12 17-5-9 11 8 7-18-3-13 8 3-11Z" fill="#216347"/>
<path d="M70 162q2-9 9-13" stroke-width="5" stroke="#ffba83"/>
<path fill="#eeb957" d="M62 175h269l-23 100q-4 15-19 15H102q-15 0-19-14Z"/>
<path stroke="#b67539" stroke-width="7" d="M78 206h244M78 237h234M84 268h228"/>
<path stroke="#fff0b3" stroke-width="11" d="M93 191l17 87m8-87 13 87m13-87 7 87m20-87 3 87m21-87v87m24-87-3 87m28-87-7 87m33-87-11 87m37-87-16 87"/>
<path fill="#ffda79" d="M56 169q-6 10 0 20h276q9-6 0-20Z"/>
<path fill="#fcf5df" d="M139 201h106v71H139Z" transform="rotate(-6 192 236)"/>
<g transform="translate(168 211) rotate(-6 24 24)">${stamp.replace('class="stamp"','width="49" height="46"')}</g>
<g transform="translate(64 266)rotate(-20)scale(3.2)">${shroom}</g>
<g transform="translate(312 260)rotate(21)"><ellipse cx="7" cy="8" rx="38" ry="38" fill="#ef993c"/><path d="M-1-28Q-41-23-39-51q36-4 38 23Zm1 0q20-35 43-12Q21-16 0-28Z" fill="#387953"/><path d="M-19 7q2-12 11-16" stroke="#ffe1a0" stroke-width="5"/></g>
<path d="m34 85 10 10m9-27 3 14m295 20-10 11m28 10-14 5M121 302l6 3m13 4 5-3" stroke-width="4"/>
</g></svg>`
