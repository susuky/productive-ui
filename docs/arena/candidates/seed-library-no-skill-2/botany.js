// Small botanical plates for both the inventory and the packet cover.
let drawingNumber = 0;
function specimen(id) {
  const key = 'botany' + (++drawingNumber);
  const paint = color => 'url(#' + key + color + ')';
  const defs = [];
  function gradient(name, colors, radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    const axis = radial ? 'cx="30%" cy="24%" r="82%"' : 'x2="0" y2="1"';
    defs.push(`<${tag} id="${key + name}" ${axis}>${colors.map((color,i) =>
      '<stop offset="' + i/(colors.length-1) + '" stop-color="' + color + '"/>').join('')}</${tag}>`);
  }
  gradient('leaf', ['#8a9b42','#48703f','#2f4f32']);
  gradient('lime', ['#bac865','#6b9046','#375633']);
  gradient('cherry', ['#f78954','#ba3c2c','#8c2b2b','#541d26','#78352c'], true);
  gradient('wine', ['#ff9b6e','#e55437','#bf3022','#87211c'],true);
  gradient('purple',['#4c7536','#763e3a','#aa284c','#751f45']);
  gradient('oak',['#963432','#9e5040','#7e8135','#b9bd55','#d8d293']);
  gradient('bean',['#e8d67b','#f3e8a8','#b9c267']);
  const repeat = (count, fn) => Array.from({length:count}, (_,i)=>fn(i)).join('');
  const place = (x,y,angle,scale,inside) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${inside}</g>`;
  const stroke = (points,color,width=1,opacity=1) =>
    `<path d="${points}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`;
  const stem = d => stroke(d,'#344b2c',5)+stroke(d,'#70813e',3.2)+stroke(d,'#bbb564',.8);
  function leaf(x,y,angle,size,color='leaf',toothed=false) {
    const outline = toothed ?
      'M0 0Q-17-9-17-23L-12-21Q-24-36-19-45L-13-41Q-19-50-15-60L-10-56Q-11-68 0-78Q13-64 12-55L15-58Q18-49 13-42L20-46Q23-34 15-25L19-27Q18-13 0 0Z' :
      'M0 0C-40-23-22-57 0-78C13-60 39-25 0 0Z';
    return place(x,y,angle,size,`
      <path d="${outline}" stroke="#324629" stroke-width="1.2" fill="${paint(color)}"/>
      <path d="M0-1Q4-36 0-76C-12-56-28-29 0-1Z" fill="#fbe193" opacity=".13"/>
      ${stroke('M0 2Q4-39 0-73',color==='purple'?'#ed91a0':'#e3d87b',1.4,.83)}
      ${repeat(7, i => {
        const y = -8-i*7.7, w = Math.sin((i+2.4)*.33)*16;
        return stroke(`M1 ${y}q-${w*.8} -5 -${w} -16M1 ${y-2}q${w*.72} -5 ${w} -15`,color==='purple'?'#ffabb0':'#e7df95',.82,.74);
      })}
    `);
  }
  const crown = `<path d="M0 3Q-16 6-28 1L-17 0L-27-9Q-10-5-4-2L-5-11L5-3Q15-10 23-6L9-1Q22 4 29 13L8 6Q4 11-3 18Q-1 9-4 5Q-17 16-22 13Z" fill="${paint('lime')}" stroke="#354429" stroke-width="1.2"/>`;
  function tomato(x,y,angle,scale) {
    return place(x,y,angle,scale,`
      <path d="M0 0C-56-2-55 74-3 81C50 85 60-3 0 0Z" fill="${paint('cherry')}" stroke="#572322" stroke-width="1.3"/>
      ${repeat(8, i => stroke(`M${16+i*2.4} ${9+i*2}Q${50-i*.7} ${54-i*.3} ${-1+i*3} ${76-i*1.2}`,'#391824',.85,.45))}
      ${repeat(6, i => stroke(`M${-35+i*1.8} ${23+i*2}Q-43 59 ${-12+i*2} ${72+i*.7}`,'#f6a166',.72,.5))}
      <path d="M-30 28Q-27 17-18 16Q-18 18-30 28Z" fill="#ffd7a3" opacity=".78"/>
      <path d="M-9 6Q0 2 13 6L31 16 8 10-5 20-4 12-20 17Z" fill="#2d1d1d" opacity=".5"/>
      ${crown}`);
  }
  function cherryBranch() {
    return leaf(139,46,-12,.58,'lime',true)
      +leaf(128,40,-65,.95,'leaf',true)
      +leaf(103,30,-114,.79,'lime',true)
      +leaf(88,26,-82,.78,'leaf',true)
      +leaf(176,35,56,.7,'leaf',true)
      +leaf(171,38,103,.67,'lime',true)
      +leaf(182,37,73,.54,'leaf',true)
      +stem('M197 8Q168 45 119 46Q101 46 72 32M124 46Q84 52 71 83M153 40Q189 40 183 70M126 45Q143 76 124 112')
      +tomato(182,60,11,1)
      +tomato(80,71,15,1.04)
      +tomato(126,98,-8,1.14)
      +stem('M126 98Q139 74 126 46M80 71Q86 56 103 51M182 60Q182 46 167 43');
  }
  function brandywine() {
    return leaf(125,51,-57,1,'leaf',true)+leaf(119,42,-90,1.1,'lime',true)+
      leaf(140,41,70,1,'leaf',true)+leaf(186,31,116,.65,'lime',true)+
      place(120,68,3,1,`
        <path d="M0-8 C-29-28-60-17-65-4C-127 2-99 95-59 99Q-39 117-19 112Q10 130 38 112Q60 112 66 98C116 89 117 4 70 0Q50-26 0-8Z" stroke="#7a2e20" stroke-width="2" fill="${paint('wine')}"/>
        ${[-66,-45,-11,16,49,70].map((x,i)=>stroke(`M${x*.26} 0Q${x*1.8} ${-20+i*2} ${x*.95} ${102+Math.sin(i*.7)*12}`,'#7e2f1f',2.4,.5)).join('')}
        ${repeat(11,i=>stroke(`M${77+i} ${10+i}Q${116-i*2} 62 ${55-i*4} ${102+i*1.3}`,'#79262a',1,.55))}
        ${stroke('M-75 18Q-67 3-54 3M-44 9Q-32-6-21-1M-52 26L-49 20','#ffc79c',4,.9)}
        <g transform="scale(1.9 1.4)">${crown}</g>
        ${stem('M0 1Q-7-46 41-63')}
      `);
  }
  function basil(purple) {
    const color = purple ? 'purple' : 'leaf';
    return stem('M111 189Q125 127 106 57M119 150Q87 120 71 84M116 119Q135 70 173 42')
      +leaf(108,77,-15,.95,color)
      +leaf(108,87,-53,1.04,purple?color:'lime')
      +leaf(128,93,38,1.26,color)
      +leaf(167,51,62,.65,purple?color:'lime')
      +leaf(115,124,-69,1.35,color)
      +leaf(112,130,-18,.94,purple?color:'lime')
      +leaf(122,130,58,1.36,color)
      +leaf(112,162,-78,1.1,purple?color:'lime')
      +leaf(119,160,27,1,color)
      +leaf(119,162,86,1.1,purple?color:'lime');
  }
  function bean(x,y,angle,size) {
    return place(x,y,angle,size,`
      <path d="M0 0C-5 12-16 14-18 42Q-22 118 7 154L16 172L18 155Q23 112 15 69Q18 38 10 24L6 0Z" stroke="#526537" stroke-width="1.7" fill="${paint('bean')}"/>
      ${repeat(24,i=>{
        const at = 18 + i*5.8, mid = 4*Math.sin(i*10)+i*.58-7;
        return stroke(`M${mid} ${at}q${i%2?8:-8} 0 ${i%2?11:-10} ${i%3?4:-6}`,'#8d3b50',i%3===0?3.6:1.6,.81);
      })}
      ${stroke('M1 7Q-31 77 13 154M4 6Q13 55 16 145','#617744',1.1,.82)}
      ${repeat(5,i=>stroke(`M${-10+i*2} ${28+i*24}q18 -11 19 10`,'#fff3c9',2.5,.9))}
    `);
  }
  function beans() {
    return leaf(166,27,79,.79,'leaf')+leaf(139,29,-73,.86,'lime')+stem('M125 6Q128 35 164 31Q176 28 188 9')
      +bean(127,27,42,1.09)+bean(172,33,7,.96)+bean(155,33,27,1.01);
  }
  function lettuce() {
    function frill(x,y,angle,scale,fill) {
      return place(x,y,angle,scale,`
        <path d="M0 0Q-47-26-28-47Q-57-55-45-74Q-52-96-32-89Q-29-112-12-96Q-2-119 13-97Q44-110 40-79Q57-72 37-58Q48-43 26-43Q37-25 0 0Z" stroke="#6e4d28" stroke-width="1.3" fill="${paint(fill)}"/>
        ${stroke('M1-3L-2-96M0-46L-32-79M0-54L28-87M0-30L-32-56M0-27L32-57M0-15L20-35M0-69L-15-90','#f5de91',1.6,.76)}
        ${stroke('M-10-9Q-30-23-23-53Q-51-64-39-75Q-43-82-32-83Q-24-100-14-86M9-9Q38-26 19-48Q44-46 31-64Q51-72 34-77Q37-101 15-91','#572c2c',1.1,.7)}
      `);
    }
    return frill(105,123,-43,1.08,'oak')+frill(113,135,-11,1.19,'oak')+frill(130,122,36,1.04,'oak')+
      frill(116,152,62,.99,'oak')+frill(111,150,-56,.96,'oak')+frill(123,161,19,.9,'lime')+
      frill(125,184,-33,1.03,'oak')+frill(119,188,42,1,'oak')+frill(121,186,2,.64,'oak');
  }
  const artwork = {
    'LOT-01':cherryBranch, 'LOT-02':brandywine, 'LOT-03':()=>basil(false),
    'LOT-04':beans, 'LOT-05':lettuce, 'LOT-06':()=>basil(true)
  };
  return `<svg viewBox="0 0 240 200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>${defs.join('')}</defs>
    ${artwork[id]()}
  </svg>`;
}
