function iconSVG(name, size=20) {
  const shapes = {
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    upload:'<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    folder:'<path d="M3 18V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1M3 19l3-8h16l-3 9H4Z"/>',
    check:'<path d="m5 12 4.5 4.5L19 7"/>',
    saved:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    minus:'<path d="M5 12h14"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    close:'<path d="M6 6l12 12m0-12L6 18"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    prev:'<path d="m15 5-7 7 7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    undo:'<path d="M4 10h10a5 5 0 1 1 0 10h-3M9 5l-5 5 5 5"/>',
    basket:'<path d="M2 10h20l-2 9a2 2 0 0 1-2 1.5H6A2 2 0 0 1 4 19ZM5 10l5-7m9 7-5-7m-6 11 .5 3m3.5-3v3m4-3-.5 3"/>',
    book:'<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM4 19a2 2 0 0 1 2-2h13M9 7h6M9 11h4"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 14h10l1-14m-8 5v5m4-5v5"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${shapes[name]}</svg>`;
}

function dishArt(recipe) {
  const title=recipe.title;
  const soup=/湯|羹|粥/.test(title);
  const egg=/蛋|歐姆/.test(title)&&!soup;
  const mush=/菇|菌/.test(title);
  const meat=/雞肉|雞腿|肉|排|鴨/.test(title);
  const bowl=soup?'#a33826':egg?'#207067':'#225b61';
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const mushroom=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">
    <path fill="#f9e3b2" d="M-4 0h9l2 17q-5 5-14 1Z"/>
    <ellipse fill="#a7562c" cy="-4" rx="21" ry="14"/>
    <path fill="#673e2b" stroke="none" d="M-20-5Q0 11 20-8Q15 14-10 7Q-20 3-20-5"/>
    <path fill="#ffdfa9" stroke="none" d="M-13-11-2-8 2-16 3-9 13-12 5-6 10-1 0-4-8 0-6-5Z"/>
  </g>`;
  const chicken=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">
    <path d="M-18 6Q-20-8-7-10L13-9 20-1 16 10-8 14Z" fill="#c9612d"/>
    <path d="M-18 4Q-19-9-8-10L14-10 19-4 10 3-9 8Z" fill="#f5a14c"/>
    <path d="M-10-4-4-6M0 1l9-5" stroke="#ffe6ac" stroke-width="3"/>
  </g>`;
  const greens=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">
    <path fill="#61944b" d="M0 0Q-30 0-29-20Q-38-47-16-34Q3-35 0 0"/>
    <path fill="#95af49" d="M0 0Q14-7 19-24Q18-42 7-33Q-13-20 0 0"/>
    <path d="M1 3-21-27M-11-13l-1-10M0 0l10-23M4-10l7-4" stroke="#f6efa7"/>
  </g>`;
  const rice=many(56,i=>{
    const t=i*2.4,x=Math.round(110+Math.sqrt(i)*11*Math.cos(t)),y=Math.round(90+Math.sqrt(i)*4.15*Math.sin(t));
    return `<path d="M${x-3} ${y}q3 4 8 0" fill="none" stroke="${i%2?'#dfb56c':'#fffdeb'}" stroke-width="${i%2?2:4}" transform="rotate(${i%9*21} ${x} ${y})"/>`;
  });
  const onion = many(16,i=>{
    const t=i*2.3,x=Math.round(110+Math.sqrt(i)*17*Math.cos(t)),y=Math.round(89+Math.sqrt(i)*6*Math.sin(t));
    return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.8" fill="#d1dc72" stroke="${i%4?'#438240':'#286045'}" stroke-width="2.7" transform="rotate(${i%5*37} ${x} ${y})"/>`
  });
  const toppings = soup ? `<g fill="#faf1d5" stroke="#c48242">
    ${many(6,i=>`<path transform="translate(${49+i*20} ${i%2?70:88}) rotate(${i%2?19:-12})" d="M0 0l23-2 7 9-5 11-25-1Z"/>`)}
    <path stroke="#ffe5a1" fill="none" stroke-width="7" d="M44 92q20-8 30 5t30-5 26 4 36-1m-70-25q10 8 30 4"/>
    </g>${mushroom(72,76,-22)}${mushroom(151,96,20)}${greens(133,80,27)}`
    : egg ? `<path fill="#f0ac23" stroke="#9b521b" d="M43 94Q42 82 55 73T81 64Q104 51 131 60T167 75Q184 90 164 99Q152 116 125 112Q83 125 58 109Q42 106 43 94"/>
    <path fill="${mush?'#ffcf49':'#fff6d8'}" stroke="none" d="M52 92Q47 77 74 72Q86 55 110 65Q135 52 148 70Q170 71 165 89Q166 103 142 105Q118 118 99 106Q67 113 52 92Z"/>
    ${mush?mushroom(78,81,-20)+mushroom(116,93,24)+mushroom(149,77,7):'<ellipse cx="107" cy="82" rx="24" ry="20" fill="#fb981c" stroke="#d96e14"/><path d="M94 80q1-9 12-10" fill="none" stroke="#fff5aa" stroke-width="5"/>'}${greens(154,84,25)}`
    : `${greens(71,85,-32)}${greens(94,75,8)}${meat?chicken(72,95,18)+chicken(110,74,-18)+chicken(113,101,-7)+chicken(150,92,4):greens(130,95,46)}${mush?mushroom(81,84,8)+mushroom(143,73,19):''}`;
  return `<svg viewBox="0 0 220 180" fill="none" class="dishArt" aria-hidden="true" stroke="#373d2e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">
    <ellipse cx="109" cy="157" rx="78" ry="11" fill="#152d28" opacity=".19" stroke="none"/>
    <path d="M71 131l6 26q32 13 66 0l6-26" fill="${bowl}"/>
    <path d="M16 88q10 65 94 65t94-65" fill="#f7eac6"/>
    <path d="M26 112q82 47 168 0M34 123q76 43 151 0" stroke="${bowl}" stroke-width="4.2"/>
    <path d="M42 128q65 38 134 1q-60 26-134-1Z" fill="${bowl}" stroke="none"/>
    <ellipse cx="110" cy="88" rx="95" ry="39" fill="#fff8df"/>
    <ellipse cx="110" cy="88" rx="87" ry="32" fill="${soup?'#cc7e3f':'#ffefbd'}" stroke="${bowl}" stroke-width="2.8"/>
    <path d="M137 74 192 10M148 76l58-57" stroke="#553c29" stroke-width="7"/>
    <path d="M137 74 192 10M148 76l58-57" stroke="#da8041" stroke-width="3.7"/>
    ${soup?'':rice}${toppings}${onion}
    <path d="M18 97q12 26 85 29m39-2q41-6 53-20" stroke="#fff7d8" stroke-width="3.6"/>
  </svg>`;
}

function marketArt() {
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  return `<svg class="market" viewBox="0 0 360 278" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" stroke="#243f35">
    <ellipse cx="181" cy="246" rx="154" ry="13" fill="#ede7d8" stroke="none"/>
    <path d="M56 143Q31 126 30 156Q27 184 79 204M304 143Q329 126 330 156Q333 184 281 204" stroke-width="9"/>
    <path d="M56 143Q31 126 30 156Q27 184 79 204M304 143Q329 126 330 156Q333 184 281 204" stroke-width="4" stroke="#dea858"/>
    <ellipse cx="180" cy="143" rx="127" ry="27" fill="#b87432"/>
    <g transform="rotate(-32 90 110)">
      <path d="M70 150V45q9-38 29-12q8 10 10 26l4 99Z" fill="#f8b75b"/>
      <path d="M75 50q0-16 11-18" stroke-width="4" stroke="#fff3b7"/>
      ${many(5,i=>`<path d="M75 ${64+i*20}q7-10 24-10q-8 9-24 10" fill="#ba5c24" stroke="#ba5c24"/>`)}
    </g>
    <g transform="rotate(31 250 117)">
      <path d="M245 168 212 45 225 42 245 95 235 25 251 24 254 86 269 24 281 30 262 109 284 64 297 71 258 163Z" fill="#387551"/>
      <path d="M245 164 233 87 252 110 277 82 260 164" fill="#f9ebba"/>
      <path d="M220 48 237 96m7-59 6 61m22-57-17 70" stroke="#b9d16b"/>
    </g>
    <path fill="#5c924d" d="M107 144q-32-8-17-46q-29-19-6-40q17-13 26-1q-4-24 19-20q12-25 32-3q19-7 28 12q20-2 17 21q27-2 19 24q29 17-6 47Z"/>
    <path fill="#94b758" d="M133 131Q91 101 108 76q14-28 36-18q10-21 30 1q36-12 28 25q30 4 13 35l-8 23Z"/>
    <path fill="#d7da77" d="M114 77q41-9 66 57q-1-60 24-60q-21 19-15 59l-18 4q-27-55-57-60Z"/>
    <path d="M164 55q-23 9-21 23m20-13q32-4 27 22m-16 14q3-15-16-23M99 68q-13 8 2 19M121 45l10 9" stroke="#285640"/>
    <path d="M183 133q-1-68 31-71q23-4 23 19l-27 72" fill="#ef7b32"/>
    <path d="M195 83l13 2m-14 10 6 2m17-22 10 4m-12 22 8 3" stroke="#aa4b21"/>
    <path d="M219 62q-4-41 8-29q10-25 16-7q9-2 3 14l-16 22q27-30 34-12q3 7-33 20" fill="#3e7d4f"/>
    <path d="M229 123q20-45 55-22q31 21 14 62l-22 10-53-9Z" fill="#9ab556"/>
    <path d="M248 124q26-38 43 4q-1-27-21-31m-20 38q21 3 37-20m-53 17q6-20 15-24" stroke="#396c47"/>
    <g fill="#dc5633"><circle cx="122" cy="134" r="36"/><circle cx="181" cy="138" r="29"/></g>
    <path d="M120 102l-1-14 6 14 17 1-15 4 9 9-18-6-9 6 5-10-14-3ZM176 111l1-11 6 11 12-1-9 6 5 8-11-4-13 1 7-6-11-5Z" fill="#497142"/>
    <path d="M103 117q-6 5-6 13m69-4-4 6" stroke="#ffbb6d" stroke-width="5"/>
    <g transform="rotate(18 224 134)">
      <path fill="#fcddb0" d="M212 125h23l-5 38-26-5Z"/>
      <path fill="#ac5836" d="M190 131q-7-42 35-42q36 1 31 36q-22 10-66 6Z"/>
      <path d="M198 120q2-19 17-20m-12 27 4-6m27 2 4-6m-19-9 1-2" stroke="#ffdd9a" stroke-width="3.4"/>
    </g>
    <path d="M53 141q128 22 254 0l-33 90q-80 24-188 0Z" fill="#e8ac58"/>
    ${many(5,i=>`<path d="M${58+i*5} ${156+i*15}Q180 ${178+i*15} ${302-i*5} ${156+i*15}" stroke="#a66a32" stroke-width="5"/>`)}
    ${many(13,i=>`<path d="M${66+i*19} ${150+12*Math.sin(i*Math.PI/12)}l${30-i*5} 77" stroke="#775429" stroke-width="8"/><path d="M${66+i*19} ${150+12*Math.sin(i*Math.PI/12)}l${30-i*5} 77" stroke="#f6c579" stroke-width="4"/>`)}
    <path d="M53 141q127 24 254 0M87 230q95 21 186 0" stroke-width="15"/>
    <path d="M53 141q127 24 254 0M87 230q95 21 186 0" stroke="#f4c782" stroke-width="10"/>
    <path d="M108 151Q124 29 178 28Q235 24 253 151" stroke-width="17"/>
    <path d="M108 151Q124 29 178 28Q235 24 253 151" stroke="#e7a04f" stroke-width="12"/>
    <path d="M106 149Q122 28 178 26Q235 23 254 149" stroke="#ffe1a3" stroke-width="3"/>
    <path d="M48 226q-28 6-31-8q24-6 35 16q-19-32 0-35q11 4 1 30" fill="#56924e"/>
    <path d="M294 234q14-37 39-32q-2 24-39 32q24-16 39 4q-16 10-39-4" fill="#8eb155"/>
    <g stroke="#be4926" stroke-width="3.5"><path d="M32 84 17 73m17 27-13 1m296-12 14-7m-13 22 16 5"/></g>
    <circle cx="71" cy="240" r="14" fill="#dd5e31"/><path d="M71 230q-7-12-10-9q-4 8 10 9q10-15 14-8q2 7-14 8" fill="#76a947"/>
  </svg>`;
}
