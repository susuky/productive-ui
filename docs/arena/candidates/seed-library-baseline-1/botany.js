// Little two-tone botanical plates. All six use the same drawing area.
const plates = (() => {
  const many = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join('');
  const path = (d, fill, width=0) => '<path d="'+d+'" fill="'+fill+'" '+(width?'stroke="currentColor" stroke-width="'+width+'"':'')+'/>';
  const group = (transform, shapes) => '<g transform="'+transform+'">'+shapes+'</g>';
  const branch = (d,w=5,c='#325a37') => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-linecap="round" stroke-width="'+w+'"/>';
  const green = ['#427047','#719445','#cad477'], burgundy = ['#722d46','#b64355','#ef9591'];
  function leaf(x,y,a,s=1, [dark,light,vein]=green) {
    return group('translate('+x+' '+y+') rotate('+a+') scale('+s+')',
      path('M0 2Q-38 -3 -30 -39T0 -97Q13 -75 25 -60C47 -20 20 1 0 2',light)+
      path('M0 2Q-38 -3 -30 -39T0 -97Q-11 -53 0 2',dark)+
      branch('M1 9Q-9 -35 -1 -84',2,vein)+
      many(5,i=>branch('M-3 '+(-7-i*12)+'q-15 -8 -21 -23M-3 '+(-9-i*12)+'q18 -6 25 -22',1.3,vein)));
  }
  function calyx(x,y,a,s=1) {
    return group('translate('+x+' '+y+') rotate('+a+') scale('+s+')',
      path('M0 1Q-11 -6 -34 -3Q-23 -12 -7 -9L-19 -24Q-5 -20 3 -11Q16 -19 30 -14L12 -6Q32 -6 38 10Q27 3 12 2L21 19Q7 15 0 5Q-14 19 -22 15Z','#284d32')+
      path('M-20 12L-1 -5L29 6L3 -7L21 -14L1 -10L-9 -18L-4 -7L-22 -5L-4 -4Z','#719644'));
  }
  function fruit(x,y,r,a,skin,shade,light) {
    return group('translate('+x+' '+y+') rotate('+a+') scale('+(r/50)+')',
      path('M0 -47C62 -59 73 44 6 50C-51 56 -77 -39 -12 -48Z',skin)+
      path('M-42 22C8 58 61 -2 23 -43C72 -22 50 50 5 50Q-26 51 -42 22',shade)+
      many(11,i=>group('rotate('+(i*8-32)+')',branch('M41 -6Q45 3 42 13',1.6,skin)))+
      path('M-36 -6Q-45 -21 -21 -31Q-12 -31 -19 -25ZM-40 5Q-37 -5 -34 3Q-33 8 -40 5',light)+
      calyx(1,-39,10,.85));
  }
  const cherry = (x,y,r,a) => fruit(x,y,r,a,'#a1393a','#62263a','#ef9067');
  const tomatoes =
    leaf(157,54,-82,.88)+leaf(166,43,61,.85)+leaf(185,67,100,.85)+
    branch('M193 15Q109 60 163 125M153 52Q95 59 89 98M150 57Q209 64 213 96M156 56L147 89',6)+
    cherry(93,128,43,-12)+cherry(213,126,44,17)+cherry(149,107,39,2)+
    branch('M150 72Q181 94 156 136',5)+cherry(157,163,47,7)+
    branch('M193 14Q152 39 148 71M147 52L97 81M151 55Q190 59 201 86',3,'#71933d');
  const tomato =
    leaf(155,70,64,1)+leaf(141,71,-64,.92)+
    group('translate(154 130) rotate(7)',
      many(5,i=>group('translate('+((i-2)*33)+' '+(-5*Math.abs(i-2))+') rotate('+((i-2)*8)+')',
        path('M0 -62C60 -61 57 64 0 66C-58 64 -55 -59 0 -62','#b33731')+
        path('M0 -64C34 -66 53 21 14 49C-35 65 -59 -55 0 -64','#e4573e')+
        branch('M-22 -10Q-25 -29 -11 -42',4,'#fb9263'))))+
    calyx(148,82,10,1.45)+branch('M147 77Q139 43 161 29',9);
  const basil = branch('M173 204L151 63M160 140L114 85M155 168L224 107',8)+
    leaf(142,88,-52,.98)+leaf(151,94,13,.94)+leaf(162,132,60,1.16)+
    leaf(130,116,-80,.99)+leaf(157,163,-54,1.03)+leaf(161,171,85,1.04)+
    leaf(154,168,5,.9,['#265f3f','#47854a','#b6ce78'])+leaf(149,166,-114,.9);
  const bean = (x,y,a) => group('translate('+x+' '+y+') rotate('+a+')',
    branch('M0 4Q-3 -8 -14 -13',4)+
    path('M0 0C20 12 27 43 11 101Q2 145 -80 164Q-31 138 -22 89C-19 54 -23 8 0 0','#aca04b')+
    path('M0 0C18 13 23 41 7 100Q1 135 -72 161Q-34 138 -17 92C-13 51 -20 7 0 0','#f4cf73')+
    many(7,i=>group('translate('+(1-i*i*.88)+' '+(i*19+16)+') rotate('+(i*7)+')',
      path('M-11 -5L9 5L-8 1L-12 5ZM12 -4L1 -7L14 -8ZM-9 7L6 11L0 14','#984459'))));
  const beans = leaf(172,43,99,.84)+leaf(145,65,-90,.8)+branch('M139 67Q162 31 196 20M159 38L198 61',5)+
    bean(210,56,14)+bean(140,52,19)+bean(174,47,5);
  const head = many(9,i=>group('translate(155 196) rotate('+[-48,48,-28,28,1,-36,36,-12,10][i]+') scale('+(i<4?1:i===4?1.13:.78)+')',
    path('M0 0C-12 -18 -48 -33 -44 -72Q-66 -93 -39 -98Q-50 -127 -23 -124Q-17 -156 7 -132Q33 -145 34 -116Q64 -111 44 -89Q48 -54 19 -31Z',i%2?'#762e41':'#a0474b')+
    path('M0 0Q-33 -20 -44 -76L-18 -58L-28 -102L-4 -73L12 -112L12 -65L43 -94L23 -34Z',i%2?'#4c663a':'#748742')+
    branch('M0 1Q-6 -45 0 -113M-2 -37L26 -80M-3 -27L-33 -78',3,'#c8bc63')));
  const amaranth = branch('M148 206L172 47M153 122L97 63M149 168L218 79',6,'#863146')+
    leaf(110,85,-57,.86)+leaf(155,115,-23,1,burgundy)+leaf(177,118,28,.96,burgundy)+
    leaf(151,151,-67,1.08,burgundy)+leaf(166,154,65,1)+leaf(149,171,-105,.79)+leaf(152,176,98,.93,burgundy);
  return [tomatoes,tomato,basil,beans,head,amaranth].map(drawing =>
    '<svg class="botany" aria-hidden="true" viewBox="0 0 310 220">'+drawing+'</svg>');
})();
