// Small botanical plates. Each drawing has its own paint IDs so that any lot
// can appear both as a thumbnail and as the large packet illustration.
function botanical(id, key) {
  const url = paint => 'url(#' + key + paint + ')';
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const outline = '#333926';
  const dark = '#2d4d2f';
  const petiole = (path, width=6) => `
    <path d="${path}" stroke="${dark}" stroke-width="${width}" fill="none"/>
    <path d="${path}" stroke="#b2b055" stroke-width="${width*.28}" fill="none"/>`;
  const fill = `
   <defs>
    <radialGradient id="${key}cherry" cx="33%" cy="30%" r="72%">
      <stop stop-color="#e57843"/><stop offset=".37" stop-color="#bc4230"/><stop offset=".75" stop-color="#872935"/><stop offset="1" stop-color="#4b212c"/>
    </radialGradient>
    <radialGradient id="${key}rosy" cx="34%" cy="32%" r="75%">
      <stop stop-color="#ffb068"/><stop offset=".34" stop-color="#ea6442"/><stop offset=".8" stop-color="#b63434"/><stop offset="1" stop-color="#792229"/>
    </radialGradient>
    <linearGradient id="${key}green" x1="0" x2="1" y1="1" y2=".3">
      <stop stop-color="#315130"/><stop offset=".52" stop-color="#648040"/><stop offset="1" stop-color="#a1ac52"/>
    </linearGradient>
    <linearGradient id="${key}red" x1="0" x2="0" y1="1" y2="0">
      <stop stop-color="#496632"/><stop offset=".4" stop-color="#8a7e30"/><stop offset=".7" stop-color="#973f3a"/><stop offset="1" stop-color="#702438"/>
    </linearGradient>
    <linearGradient id="${key}amaranth" x1="0" x2=".3" y1="1" y2="0">
      <stop stop-color="#4d3c28"/><stop offset=".35" stop-color="#83223b"/><stop offset=".66" stop-color="#b5344d"/><stop offset="1" stop-color="#632636"/>
    </linearGradient>
    <pattern id="${key}engraving" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M0 0V4" stroke="#2f201b" stroke-width="1.3"/>
    </pattern>
    <pattern id="${key}specks" width="15" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
      <path d="M4 3h.2M12 10h.4M2 14h.1M10 5h.2" stroke="#3b191b" stroke-width="1.55"/>
      <path d="M7 10h.6M1 1h.3" stroke="#f4d082" stroke-width="1.3"/>
    </pattern>
   </defs>`;
  const leaf = (x, y, a, size=1, kind='green', jagged=false) => {
    const shape = jagged
      ? 'M0 0Q-20-5-33-30L-24-29Q-40-42-43-62L-33-57Q-43-72-40-92L-30-84Q-34-103-24-123L-17-112Q-14-131 2-149Q12-127 24-121L18-117Q35-105 33-80L25-86Q42-68 38-47L28-51Q33-32 25-21L23-28Q19-10 0 0Z'
      : 'M0 0C-32-4-55-48-43-85Q-36-110-3-149C-2-124 41-112 44-71Q51-21 0 0Z';
    const vein = kind === 'amaranth' ? '#e78688' : '#dae090';
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${size})">
      <path d="${shape}" stroke="${outline}" stroke-width="2" fill="${url(kind)}"/>
      <path d="${shape}" fill="${url('engraving')}" opacity=".38"/>
      <path d="M0 0Q-11-67 0-136Q4-79 8-65Q34-71 37-93Q43-50 23-28Q18-10 0 0" opacity=".23" fill="#243327"/>
      <path d="M0 3Q-8-63-2-136${repeat(5,i=>{
        const y = -18-i*20, w = [25,34,37,33,21][i];
        return `M-3 ${y}q${-w*.8} -11 ${-w} -29 M-2 ${y+5}q${w} -14 ${w+1} -30`;
      })}" fill="none" stroke="${vein}" stroke-width="1.5"/>
      <path d="M-21-54Q-12-47-8-39M-29-74Q-17-64-11-62M-17-102L-9-94M12-68L28-83M9-39L20-47" stroke="#f3d980" opacity=".55" stroke-width="2" fill="none"/>
    </g>`;
  };
  const top = `
    <path d="M0 0Q-8-8-9-24Q-1-17 3-5Q14-21 28-18Q12-14 11-5Q26-10 44 3Q26-2 21 5Q8 9 3 5Q13 12 11 26Q2 12-5 8Q-19 25-30 19Q-20 16-18 7L-10 3Q-31-5-40 4Q-29-15 0 0Z" fill="#4f652c" stroke="#333b20" stroke-width="1.6"/>
    <path d="M-26 17L0 1L35 1M-3 0L-23-4M0 0L10 20M3 0L18-14" stroke="#c8be64" stroke-width="1.25" fill="none"/>`;
  const berry = (x,y,r,a) => `
    <g transform="translate(${x} ${y}) rotate(${a}) scale(${r/50})">
      <path d="M-1-45C30-52 53-30 51 1Q47 49 1 51C-35 52-53 29-50-5C-47-32-29-51-1-45Z" fill="${url('cherry')}" stroke="#46252b" stroke-width="2.2"/>
      <path d="M-48-5Q-36-41 4-26T48-11Q39-43 2-42Q-33-48-48-5" fill="#5f5528" opacity=".43"/>
      <path d="M-45 19C-10 67 56 6 31-37Q53-20 49 11C40 58-27 64-45 19" fill="${url('engraving')}"/>
      <ellipse cy="2" rx="48" ry="46" fill="${url('specks')}" opacity=".54"/>
      <path d="M-37-3Q-31-21-22-19Q-18-16-26-8L-33-1Z" fill="#fbc879" opacity=".83"/>
      <path d="M-36 4l-1 4M-20-20l4-1M-34 27Q-25 38-12 40M-19 43Q23 55 42 18M45 13l1-4" fill="none" stroke="#eaaa61" opacity=".78" stroke-width="2"/>
      <g transform="translate(0 -39)">${top}</g>
    </g>`;
  const cherries = () => `
    ${leaf(145,46,-80,.88,'green',true)}
    ${leaf(141,42,-53,.49,'green',true)}
    ${leaf(170,50,96,.82,'green',true)}
    ${leaf(181,44,63,.55,'green',true)}
    ${leaf(88,85,-119,.55,'green',true)}
    ${petiole('M178 8Q149 17 145 43Q112 41 83 72M145 43Q192 34 218 69',8)}
    ${berry(87,112,56,12)}
    ${berry(213,111,55,-11)}
    ${petiole('M146 43Q151 66 142 89Q133 108 153 144',7)}
    ${petiole('M134 49Q143 49 147 40M205 51Q218 54 222 66',3)}
    ${berry(150,174,62,-14)}
  `;
  const largeTomato = () => `
    ${leaf(140,73,-76,.83,'green',true)}
    ${leaf(142,72,77,.89,'green',true)}
    ${leaf(152,92,115,.73,'green',true)}
    <g transform="rotate(-9 149 145)">
    ${repeat(5,i => {
      const x = [75,225,110,187,149][i], a = [-24,24,-9,9,2][i], r = [52,53,61,59,62][i];
      return `<g transform="translate(${x} ${i<2?135:145}) rotate(${a})">
        <ellipse rx="${r}" ry="${i<2?74:86}" stroke="#712e26" stroke-width="2" fill="${url('rosy')}"/>
        <ellipse rx="${r}" ry="${i<2?74:86}" fill="${url('specks')}" opacity=".49"/>
        <path d="M-38-18Q-32-45-15-49M-40-9l1 5" stroke="#ffcb8e" stroke-width="6" fill="none"/>
        <path d="M-17 66Q45 57 42-21Q69 34 24 75" fill="${url('engraving')}" opacity=".65"/>
      </g>`;
    })}
    <g transform="translate(150 77) scale(2.15 1.65)">${top}</g>
    ${petiole('M153 82Q154 43 182 17',11)}
    </g>`;
  const basil = () => `
    ${leaf(154,135,-22,.88)}
    ${leaf(164,130,39,.99)}
    ${leaf(125,182,-75,.8)}
    ${leaf(143,163,72,.98)}
    ${leaf(137,156,-51,.95)}
    ${petiole('M119 230Q119 161 167 101L205 65M146 135Q117 95 72 76M121 204Q150 185 212 158',7)}
    ${leaf(129,189,28,.93)}
    ${leaf(122,206,-53,.71)}
    ${leaf(124,206,86,.81)}
  `;
  const pod = (x,y,a,scale) => `
    <g transform="translate(${x} ${y}) rotate(${a}) scale(${scale})">
      <path d="M0 0C-17 2-17 30-11 56Q0 108-29 152Q-42 169-69 180C-49 179-27 184-7 165Q33 133 36 63Q35 50 30 43C32 19 19-2 0 0" stroke="#493427" stroke-width="2.5" fill="#e4be64"/>
      <path d="M7 5Q50 55 17 130Q-10 173-52 178Q6 144 8 71Q8 26 7 5" fill="#fff0af"/>
      <path d="M0 4C8 50 48 123-63 179Q41 157 16 39" fill="${url('engraving')}" opacity=".58"/>
      <path d="M13 6Q42 65 16 126Q-7 167-54 178" stroke="#986339" stroke-width="2" fill="none"/>
      ${repeat(15,i=>{
        let t=i/15, x=4+18*Math.sin(t*4)-20*t*t, y=10+t*160;
        return `<path transform="translate(${x} ${y}) rotate(${t*65}) scale(${.72+(i%3)/8})" stroke="#872e45" fill="#87314b" d="M-13 0l7 1 8-5-6 8zM8 3l7-5-5 7zM-4 6l3 2 8-4-9 6z"/>`;
      })}
      <path d="M-12 16Q-25 7-8-10Q17-8 24 8L8 4 3 16-6 6Z" stroke="#334429" fill="#74813c" stroke-width="2"/>
    </g>`;
  const bean = () => `
    ${leaf(158,45,95,.8)}
    ${leaf(133,40,-120,.7)}
    ${petiole('M125 10Q135 37 160 44Q211 42 214 65M155 41Q132 42 117 52M178 39Q161 43 155 59',6)}
    ${pod(211,58,1,.98)}
    ${pod(119,48,11,.93)}
    ${pod(158,57,6,1.03)}
  `;
  const lettuce = () => `
    ${repeat(11,i=>{
      const angle = [-61,-35,0,38,60,-41,17,48,-67,-20,34][i];
      return `<g transform="translate(${151+Math.sin(i*4)*14} ${200+(i>5?17:0)}) rotate(${angle}) scale(${i<5?1.04:.72})">
        <path d="M0 2Q-13-10-22-29C-54-36-66-68-40-75C-73-87-69-117-43-122C-67-142-39-171-19-151C-22-180 30-182 23-147C62-168 62-126 40-116C77-99 62-80 36-77C55-52 31-39 24-41Q21-14 0 2Z" fill="${url('red')}" stroke="#422a20" stroke-width="2.3"/>
        <path d="M0-4Q5-80-3-159M0-22Q-8-47-43-57M2-31Q15-64 37-63M-1-65Q-11-85-49-95M1-69Q14-96 48-102M-2-98Q-7-123-37-135M-2-117L36-135" stroke="#e5b568" fill="none" stroke-width="2.7"/>
        <path d="M5-4Q-53-83-26-147Q-29-88 4-17M5-33Q17-98 32-108Q27-48 5-33" fill="${url('engraving')}"/>
      </g>`;
    })}
    <path d="M120 200Q152 219 181 197L167 229H139Z" fill="#c5b255" stroke="#65472a" stroke-width="2"/>`;
  const amaranth = () => `
    ${leaf(152,130,25,.89,'amaranth')}
    ${leaf(146,146,-37,1.04,'amaranth')}
    ${leaf(145,179,63,1,'green')}
    ${leaf(152,165,-72,.92,'green')}
    <path d="M148 234Q160 173 149 105M151 176Q101 144 68 137M153 161Q173 145 209 120" stroke="#8c203a" fill="none" stroke-width="7"/>
    ${leaf(153,188,29,.96,'amaranth')}
    ${leaf(150,190,-35,.85,'amaranth')}
    ${leaf(149,212,82,.77,'amaranth')}
    ${leaf(145,216,-68,.72,'amaranth')}
  `;
  const plate = {'LOT-01':cherries,'LOT-02':largeTomato,'LOT-03':basil,'LOT-04':bean,'LOT-05':lettuce,'LOT-06':amaranth}[id];
  return `<svg aria-hidden="true" viewBox="${id === 'LOT-05' ? '-24 0 348 246' : '0 0 300 246'}" stroke-linejoin="round" stroke-linecap="round">${fill}${plate()}</svg>`;
}
