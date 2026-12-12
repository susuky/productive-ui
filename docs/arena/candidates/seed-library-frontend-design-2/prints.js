// Botanical prints share the same engravings on the packet and in the index.
const prints = (() => {
  const pine = '#134e3b', green = '#327246', light = '#aaca73', gold = '#ffc747';
  const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const line = (d, stroke, width = 2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const move = (x, y, a, s, content) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${content}</g>`;
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');

  function leaf(x, y, a, s, color=pine, shape='point', veins=light) {
    const outline = {
      tomato: 'M0 0Q-17-5-22-21l8 3-12-23 9 3-7-22 7 2-1-16 7 4 9-31 10 26 7-2-3 16 9-6-4 21 9-2-11 20 9-1Q19-8 0 0',
      round: 'M0 0C-41-6-46-61-2-92 41-66 44-20 0 0',
      point: 'M0 0C-39-26-14-69-5-97 1-72 51-29 0 0'
    };
    return move(x,y,a,s, path(outline[shape],color)
      + line('M0 1Q5-34-3-81',veins,2.3)
      + repeat(4,i=>line(`M1 ${-10-i*14}q-10-6-16-18M1 ${-13-i*14}q10-5 15-17`,veins,1.4)));
  }
  const star = (x,y,a,s,color) => move(x,y,a,s,repeat(5,i=>
    move(0,0,i*72,1,path('M0 1Q-14-20 0-31Q11-16 0 1',color)))+dot(0,0,5,'#9e4622'));
  const calyx = path('M0-9Q16-17 32-10Q10-8 7 0Q24 2 37 17Q17 9 5 9Q7 21-3 30Q-2 16-7 8Q-25 10-39 21Q-29 3-10 0Q-21-11-31-9Q-11-16 0-9',pine)
    +line('M-3 4L-21 9M2 2L18 6M0 4q-1-7 3-10',light,2);
  function cherry(x,y,a,s) {
    return move(x,y,a,s,
        dot(0,0,47,'#651c40')
        + path('M-44 12C-55-24-19-57 16-44C40-34 51-2 24 21C-3 41-31 39-44 12','#992742')
        + path('M-45 4C-46-18-33-32-18-38C-38-9-29 13-19 21Q-42 20-45 4','#de464a')
        + line('M-31-13q2-6 7-9','#ffbd99',5)
        + dot(-33,-4,2.6,'#ffc59c')
        + repeat(7,i=>line(`M${9+i*4} ${39-i*3}l${i*.5+1} -5`,'#ad3a55',1.6))
        + move(0,-40,0,.78,calyx));
  }
  const cherries =
    leaf(130,66,-70,.98,pine,'tomato')+leaf(114,62,-108,.83,green,'tomato')
    +leaf(204,69,59,1.1,green,'tomato')+leaf(239,49,97,.78,pine,'tomato')
    +leaf(226,99,117,.87,pine,'tomato')+leaf(143,96,-125,1.08,pine,'tomato')
    +leaf(199,50,16,.51,pine,'tomato')
    +cherry(184,84,13,.85)+cherry(240,122,-14,.81)+cherry(99,119,-16,.95)+cherry(169,157,12,1.09)
    +line('M133 10Q172 33 182 83L178 116M155 32Q112 20 89 81M155 30Q220 31 232 89M184 42L193 50',pine,7)
    +line('M132 9Q168 34 176 72M154 31Q112 24 91 74M170 33Q219 34 230 79',light,1.7)
    +star(65,58,-2,.58,gold)+star(279,101,14,.53,gold);
  const beefsteak =
    leaf(182,91,77,1.32,pine,'tomato')+leaf(139,70,-68,1.12,pine,'tomato')
    +leaf(178,51,66,.85,green,'tomato')+leaf(98,61,-17,.59,green,'tomato')
    +path('M97 68C38 72 40 159 101 175Q138 208 162 195Q206 213 234 180C326 139 266 40 220 69Q197 49 172 63Q131 39 97 68','#ad3033')
    +path('M82 159C39 126 70 57 114 72Q68 102 82 159M119 182C66 152 92 38 156 70Q102 100 119 182M131 176C98 118 153 46 195 70Q166 83 162 185Q147 195 131 176M175 178C155 143 185 45 222 73C253 121 217 185 175 178M222 162Q253 118 228 69C287 77 265 148 222 162','#ed5440')
    +line('M100 122q0-19 13-29M72 113q1-9 9-16M134 129q1-11 7-20','#ffae7c',6)
    +dot(133,140,3,'#ffbb8e')+move(171,72,-5,1.6,calyx)
    +line('M166 75Q157 39 175 16',pine,12)+line('M164 70Q159 35 176 17',light,3)
    +star(226,42,7,.66,gold);
  const basil = line('M163 205Q167 125 184 19M161 151L80 62M157 169Q205 109 267 77',pine,7)
    +leaf(136,126,-37,1.34,pine,'round')+leaf(174,99,26,1.1,green,'round')
    +leaf(167,168,63,1.36,pine,'round')+leaf(158,162,-69,1.24,green,'round')
    +leaf(161,193,-97,.89,pine,'round')+leaf(161,174,2,1.03,'#458b40','round','#e5ed91')
    +leaf(168,190,98,.84,green,'round')+leaf(181,68,-24,.6,pine,'round')
    +repeat(4,i=>star(232+i*9,79-i*15,i*31,.32,'#fbfcfa'));
  function pod(x,y,a,s) {
    return move(x,y,a,s, path('M0 0Q3 30 34 68C85 109 151 91 172 88Q132 135 36 110Q-30 85 0 0','#a76739')
      +path('M0 0Q3 25 36 64C88 99 151 89 172 88Q131 128 38 106Q-25 84 0 0','#ffde80')
      +repeat(14,i=>move(8+i*9,55+44*(1-Math.pow((i-13)/13,4)),42-i*5,1,
        line(`M-3 ${i%3*4}q3-5 ${3+i%6}-13`,'#9c3557',3+i%3)+dot(2,4,1.9,'#9c3557')))
      +move(0,8,-16,.48,calyx));
  }
  const beans = leaf(139,74,-65,1.02,pine,'round')+leaf(140,66,69,1.31,green,'round')+
    leaf(226,69,113,.76,pine,'round')+leaf(122,58,-10,.55,green,'round')
    +pod(166,53,16,.96)+pod(94,68,5,1.15)+line('M96 75Q90 27 164 53Q198 50 185 13M114 46C85 3 45 46 76 52Q89 54 82 38',pine,5)
    +star(240,48,27,.82,'#f9f5fc')+star(214,67,-18,.48,'#f9f5fc');
  function oak(x,y,a,s,color,veins) {
    return move(x,y,a,s,path('M0 0Q-40-30-18-47C-70-58-49-95-23-85C-63-120-21-129-19-113C-47-163 41-166 19-113C55-143 69-88 24-85C60-88 45-49 16-49Q41-35 0 0',color)
      +line('M0 1Q-9-94 4-129M0-39L-27-66M-2-57L28-74M-2-82L-23-105M-2-92L21-108',veins,3));
  }
  const oakleaf = oak(171,179,-25,1.08,'#942c51','#ff8180')+oak(164,183,23,1.12,'#78244b','#f68185')
    +oak(170,186,2,.92,'#ae3750','#f6a781')+oak(155,174,-61,.87,'#753157','#dd9173')
    +oak(167,183,55,.93,'#af4152','#ffae80')+oak(167,197,-42,.78,pine,light)
    +oak(164,197,36,.74,green,light)+oak(171,198,-4,.56,'#61983f','#ebfa94');
  const amaranth = repeat(3,i=>move(148+i*13,201,[-37,9,43][i],1,
    line('M0 0Q-4-99 1-179','#982c5d',6)
    +repeat(11,j=>move((j%2?1:-1)*4,-83-9*j,8*j,1,
        dot(0,0,17-j,'#aa2552')+dot(5,-5,9-j/3,'#dd4861')+dot(-8,-4,4,'#782244')))))
    +leaf(161,189,-63,1.19,pine,'point','#e54a69')+leaf(162,190,70,1.25,pine,'point','#e54a69')
    +leaf(161,189,35,1.34,green,'point','#ebc688')+leaf(164,193,-24,1.43,'#85224b','point','#ff7973');
  return [cherries, beefsteak, basil, beans, oakleaf, amaranth];
})();
function printFor(index, miniature=false) {
  return `<svg viewBox="${miniature?'14 -45 312 312':'0 0 340 215'}" aria-hidden="true" focusable="false">${prints[index]}</svg>`;
}
