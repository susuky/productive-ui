// Botanical drawings for the six seed lots. All coordinates use one 300 × 210 plate.
const drawing = (() => {
  const series = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const move = (x,y,a,s,content) =>
    '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+content+'</g>';
  const stroke = (d,c='#263f28',w=1) =>
    '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
  const shape = (d,c,line='#293a24',w=1.2) =>
    '<path d="'+d+'" fill="'+c+'" stroke="'+line+'" stroke-width="'+w+'"/>';
  const paint = (id,a,b,c) => '<radialGradient id="'+id+'" cx=".32" cy=".28" r=".8"><stop stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
  const ref = id=>'url(#'+id+')';
  const dyes = paint('plum','#d46345','#992f31','#441729')+
    paint('red','#ff9f69','#ed5336','#972939')+paint('leaf','#b8c85b','#719342','#26452d')+
    paint('basil','#bdd961','#75a930','#2b652d')+paint('rose','#efe679','#b06542','#702a38')+
    paint('pink','#ed7392','#973550','#453532')+paint('pod','#fff7bb','#ead86d','#a69939')+
    '<pattern id="grain" width="19" height="17" patternUnits="userSpaceOnUse">'+
    series(26,i=>'<circle cx="'+((4.2+i*i*8.13)%19)+'" cy="'+((i*11.1)%17)+'" r="'+(.25+i%3*.12)+'" fill="#321e18" opacity=".38"/>')+'</pattern>';
  const ink = d => shape(d,ref('grain'),'none');
  const stem = (d,w=6) => stroke(d,'#273a22',w+1.6)+stroke(d,'#68823c',w)+stroke(d,'#a7ae58',w*.28);
  function leaf(kind='leaf') {
    const edge = kind==='rose'
      ? 'M0 2Q-4-21-18-21C-43-22-33-40-22-39C-55-43-42-67-32-60C-45-87-29-89-22-78C-36-108-8-94-6-91Q2-116 9-92C31-102 31-80 24-75C49-85 43-59 32-58C46-52 40-36 22-38C42-24 17-16 10-17Z'
      : kind==='leaf'
      ? 'M0 1Q-26-13-28-34L-20-30Q-37-50-32-63L-24-58Q-22-76 0-96Q6-75 22-73L19-67Q37-57 32-39L24-44Q29-29 22-23L17-26Q14-9 0 1Z'
      : 'M0 2C-28-11-39-41-29-61C-25-74-9-79-1-97C6-81 29-76 34-52C38-32 20-7 0 2Z';
    return shape(edge,ref(kind))+
      shape('M0-2Q-9-40-1-96Q-4-53 5-14Z', '#d5d578','none')+
      (kind==='pink' ? shape('M0-1Q-7-23-23-34L-10-28L-23-58L-5-44L-1-85L6-54L24-63L12-36L27-43Z','#b12c51','none') : '')+
      ink(edge)+series(2,j=>'<g transform="scale('+(j?-1:1)+',1)">'+series(6,i=>{
        const y=-8-i*11,x=17+13*Math.sin(i*.66);
        return stroke('M1 '+y+' Q'+x*.63+' '+(y-6)+' '+x+' '+(y-20),'#283e26',.85)+
          stroke('M1 '+(y-1)+' Q'+x*.63+' '+(y-7)+' '+x+' '+(y-21),'#d9d27c',.95)+
          series(3,k=>stroke('M'+(3+k*3)+' '+(y-4-k*2)+'q6-7 7-12','#3d4e27',.5));
      })+'</g>')+stroke('M0 4Q-6-45 -1-91',kind==='pink'?'#e592a7':'#ebdf99',2.1);
  }
  const blade=(x,y,a,s,k)=>move(x,y,a,s,leaf(k));
  const star=shape('M0 5Q-16 1-31 14Q-26 4-13 0Q-28-7-41-2Q-33-11-13-8L-19-20L0-7Q10-20 27-19L13-7Q32-8 42 3Q20-1 11 4L18 15Z','#53692d')+stroke('M-30-6L1-2L35 0M-24 8L2-1L16-14M14 11L4 1','#b6bb62',1.2);
  function tomato(x,y,a,s,big=false) {
    const outline=big
      ? 'M0-39Q23-52 42-39C66-34 64-3 53 19Q42 50 8 46Q-23 52-34 40Q-66 29-64-9Q-64-43-34-38Q-25-52 0-39Z'
      : 'M0-41C27-48 48-28 47 1C46 28 29 47 0 47C-25 47-47 26-47-2C-49-29-24-48 0-41Z';
    return move(x,y,a,s,shape(outline,ref(big?'red':'plum'),'#57242a',1.7)+ink(outline)+
      (big ? series(5,i=>stroke('M'+(i*17-36)+' -35 Q'+(i*29-56)+' -6 '+(i*17-33)+' 39','#992c24',.9)) : '')+
      series(10,i=>stroke('M'+(10+i*2.4)+' '+(40-i*1.62)+' q'+(28-i*1.6)+' -11 '+(29-i*2.2)+' '+(-42+i*2.4),'#69232b',.45))+
      series(10,i=>stroke('M'+(-41+i*1.2)+' '+(-4-i*.9)+' q2 -12 14 -17','#f7be82',.7))+
      stroke('M-36 -8 Q-34-18 -27-21','#ffe1a4',2.7)+stroke('M-31-9l4-7','#ffcc9e',1.6)+
      move(0,-34,0,.98,star));
  }
  const fruits=blade(152,35,-104,.88)+blade(159,35,76,.78)+blade(141,42,-69,.53)+
    tomato(194,85,9,.9)+tomato(98,102,-25,.86)+tomato(192,155,26,.89)+tomato(117,153,-10,.98)+
    stem('M184 10Q164 13 146 53Q134 78 86 75 M150 43Q178 28 199 55 M144 56Q110 88 111 121 M145 52Q173 77 205 126')+
    blade(145,56,53,.57)+blade(137,61,-59,.51);
  const beef=blade(163,49,-82,.99)+blade(160,52,68,.86)+tomato(153,126,-5,1.44,true)+
    stem('M150 80Q132 42 174 14',8)+blade(159,34,80,.59);
  const herbs=stem('M145 190Q155 100 127 49 M149 157Q129 113 69 102 M145 126Q167 94 213 83 M142 103Q153 66 183 42')+
    blade(145,111,-18,1.09,'basil')+blade(143,112,-65,1.13,'leaf')+blade(149,114,37,1.19,'basil')+
    blade(154,134,63,1.12,'basil')+blade(138,143,-63,.94,'basil')+
    blade(150,163,-87,.98,'basil')+blade(151,167,88,.88,'leaf')+blade(148,125,-28,.83,'basil')+
    blade(147,97,37,.58,'basil')+blade(146,88,-8,.61,'basil');
  function bean(a,x,y) {
    const pod='M0 0Q-2 10-10 13C-33 59-20 134 1 158L6 170L9 153C2 122 9 109 5 89C10 63 4 46 7 35Q9 13 0 0Z';
    return move(x,y,a,1,shape(pod,ref('pod'))+ink(pod)+stroke('M-2 6Q-32 66 6 164','#857531',1.7)+
      series(15,i=>stroke('M'+(-4-Math.sin(i*.26)*9)+' '+(20+i*8)+' q'+(3+i%6)+' '+i%4+' '+(5+i%4)+' '+(2+i%5*2),'#82304f',1.7-i%3*.42))+
      series(5,i=>stroke('M'+(-1-i%2*4)+' '+(32+i*21)+'q7 8 3 15','#762849',1.3)));
  }
  const beans=blade(183,37,-77,1.07)+blade(187,42,147,.8)+blade(179,40,91,.72)+
    stem('M204 7Q192 28 135 47 M165 39L174 32L202 43')+
    bean(29,140,42)+bean(9,162,31)+bean(-11,185,32)+bean(35,196,40);
  const salad=series(7,i=>blade(150,159,(i-3)*24,1.12+(i%3)*.11,i%2?'leaf':'rose'))+
    series(6,i=>blade(144,175,(i-2.5)*30,.97+(i%2)*.17,'rose'))+
    series(5,i=>blade(151,187,(i-2)*42,.76+i%2*.17,i%2?'rose':'leaf'))+blade(147,186,7,.79,'rose');
  const beet=stem('M136 202Q140 99 162 22 M143 142Q170 125 204 124 M151 97Q132 75 93 68')+
    blade(145,115,-62,1.13,'basil')+blade(144,138,65,1.17,'leaf')+blade(145,126,17,1.25,'pink')+
    blade(142,153,-39,1.28,'pink')+blade(141,184,-73,1.13,'pink')+blade(144,175,46,1.15,'pink')+
    blade(144,171,12,.88,'pink');
  const artworks=[fruits,beef,herbs,beans,salad,beet];
  return '<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>'+dyes+artworks.map((art,i)=>
    '<symbol id="plate'+i+'" viewBox="0 0 300 210" stroke-linecap="round" stroke-linejoin="round">'+art+'</symbol>').join('')+'</defs></svg>';
})();
document.body.insertAdjacentHTML('beforeend',drawing);
