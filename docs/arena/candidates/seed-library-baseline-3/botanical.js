// Small block-print illustrations. The same drawing identifies a lot on both the ledger and packet.
function specimen(id) {
  const ink = '#254832', green = '#66823e', sage = '#97a652', wine = '#883c45';
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const path = (d, fill = 'none', stroke = ink, width = 2) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const group = (x,y,angle,scale,content) =>
    '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' + content + '</g>';
  const stem = d => path(d, 'none', ink, 5) + path(d, 'none', sage, 2);
  const leaf = (x,y,a,s,colour = green, light = sage) => group(x,y,a,s,
    path('M0 0 Q-35 -14 -24 -44 Q-22 -59 0 -81 Q27 -58 26 -34 Q25 -13 0 0Z',colour) +
    path('M0 -2 Q-29 -20 -20 -46 L0 -77 Q-7 -36 0 -2', light,'none') +
    path('M1 6 Q-5 -41 0 -73', 'none', ink, 2.5) +
    repeat(5,i=> path('M-2 '+(-9-i*11)+'q-10 -4 -'+(i===4?10:16)+' -15 m'+(i===4?12:18)+' 14 q12 -6 '+(i===4?10:18)+' -16', 'none', ink, 1.35))
  );
  const branch = (x,y,a,s) => group(x,y,a,s,
    stem('M0 0 Q4 -25 -4 -77') + leaf(-3,-54,-6,.58) +
    leaf(-1,-42,-61,.47) + leaf(0,-24,56,.53) + leaf(0,-10,-62,.40) + leaf(-3,-58,47,.36)
  );
  const star = path('M0 0Q-10 -17 -29 -14L-9 -3Q-23 -3 -30 11Q-17 3 -4 4Q-7 13 -3 21Q0 8 5 4Q14 15 24 13Q16 1 10 -2L30 -9Q17 -16 3 -5L4 -15L-2 -14Z',green);
  const cherry = (x,y,s,rotation) => group(x,y,rotation,s,
    path('M0 -36C46 -42 57 16 25 34C8 45 -21 44 -35 21C-51 -5 -33 -44 0 -36Z','#692f39','#45272b',2.5) +
    path('M-4 -33C22 -37 35 -12 25 9C15 30 -18 34 -34 12Q-43 -15 -25 -28Z', '#ac4c45','none') +
    path('M-26 -22Q-11 -34 0 -27Q-21 -26 -29 1Q-37 -8 -26 -22Z','#d57356','none') +
    path('M-24 -9Q-22 -15 -18 -16M-26 -3l-.5 1','none','#fce8b4',4) +
    repeat(7,i=>path('M'+(24+i*1.7)+' '+(-18+i*3)+' q4 '+(20-i)+' -'+(24-i)+' '+(37-i*2),'none','#4e2931',1.2)) +
    group(0,-31,-7,.97,star)
  );
  const pod = (x,y,a,s) => group(x,y,a,s,
    path('M0 0C-30 -3 -49 12 -78 24C-110 37 -136 28 -168 16Q-146 39 -119 47C-85 57 -66 46 -43 36Q-13 28 0 0Z','#e4c677') +
    path('M-4 3Q-40 16 -67 33T-146 30Q-109 65 -51 33Z','#f7dfa1','none') +
    path('M-7 4Q-44 36 -79 43T-150 28','none','#7e6035',1.6) +
    repeat(26,i=>{
      const x = -14-i*5, y = 11+25*Math.sin(i/10)+3*Math.cos(i*5);
      return path('M'+x+' '+y+' l-4 '+(-3-i%3)+' 6 1 4 5Z','#87405a','none');
    })
  );
  const oak = (x,y,a,s,c) => group(x,y,a,s,
    path('M0 0Q-10 1 -13 -12Q-39 -15 -28 -30Q-54 -48 -29 -58Q-48 -79 -23 -82Q-34 -99 -10 -94Q-3 -114 9 -98Q31 -103 24 -79Q43 -78 29 -57Q51 -47 28 -31Q35 -12 10 -10Z',c) +
    path('M0 -3Q-28 -16 -16 -29Q-32 -41 -10 -46Q-25 -61 -7 -70Q4 -63 8 -46Q27 -49 14 -28Q30 -24 0 -3Z','#91a057','none') +
    path('M0 0L-4 -87M-2 -13L-23 -25M-2 -25L24 -43M-3 -35L-24 -49M-3 -41L22 -65M-3 -55L-20 -74M-3 -66L14 -84','none','#ded598',2.5) +
    repeat(5,i=>path('M-10 '+(-28-i*12)+'l-9 -9 M9 '+(-24-i*12)+'l12 -10','none',ink,1))
  );
  const bloom = (x,y,a,s) => group(x,y,a,s,
    stem('M0 0Q3 -52 -7 -102') +
    repeat(72,i=>{
      const x = 12 * Math.sin(i*2.7)*(1-i/86) - i*i/710, y = -18-i*1.25;
      return '<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%4*.7)+'" fill="'+['#812948','#af3f5e','#ce6272'][i%3]+'" stroke="#6e2b45" stroke-width=".7"/>';
    })
  );
  let drawing;
  switch (id) {
    case 'LOT-01':
      drawing = branch(138,36,-78,.99) + branch(145,31,100,1.04) +
        stem('M114 6Q127 33 152 35Q180 41 184 76M140 30Q95 26 87 56M151 37Q119 47 129 113') +
        cherry(84,85,1.02,-14) + cherry(183,89,1.13,16) + cherry(132,128,1.10,7);
      break;
    case 'LOT-02':
      drawing = branch(147,52,-62,1.04) + branch(142,46,76,.98) +
        path('M136 51C106 30 73 48 69 61C28 74 42 140 78 147Q98 171 132 163Q163 175 182 154Q227 159 236 111C242 68 204 42 184 50Q165 38 136 51Z','#be4633','#6e3523',3) +
        path('M120 60C74 77 85 152 131 161C164 164 177 90 151 61Q197 72 183 142Q214 118 186 63Q169 44 136 56Z','#e36646','none') +
        path('M116 54Q67 90 101 151M78 62Q50 103 72 130M150 62Q182 108 150 156M177 54Q222 90 185 150M203 62Q241 105 210 132','none','#902d22',2.6) +
        repeat(11,i=>path('M'+(94+i*5)+' '+(118+15*Math.sin(i/3))+'q5 12 10 15','none','#a63b28',1.25)) +
        path('M107 87l-4 10M112 80l1 -1M73 75l-5 8','none','#ffbd85',5) +
        group(134,52,-4,1.62,star) + stem('M133 53Q146 32 140 13');
      break;
    case 'LOT-03':
      drawing = stem('M137 170Q123 97 150 26M134 150Q160 95 211 59M135 119L63 69') +
        leaf(143,74,6,.87) + leaf(133,94,-43,1.23,'#467346') + leaf(140,100,52,1.28) +
        leaf(130,121,-71,1.32,'#427046') + leaf(139,133,72,1.31,'#497443','#adbb61') +
        leaf(136,149,-98,1.06) + leaf(138,150,96,.98) + leaf(135,126,-8,.92,'#679742','#adc565');
      break;
    case 'LOT-04':
      drawing = branch(212,48,-86,.83) + leaf(202,31,73,.72) + stem('M228 7Q181 30 188 64M220 15L230 60M208 25Q191 9 185 44') +
        pod(182,38,-24,.93) + pod(199,46,-33,1.04) + pod(228,54,-25,1.08);
      break;
    case 'LOT-05':
      drawing = oak(142,142,-8,1.32,'#91404a') + oak(133,136,-43,1.25,'#a34642') + oak(150,133,42,1.22,'#91373e') +
        oak(126,150,-71,1.06,'#73543d') + oak(151,152,66,1.06,'#a34447') +
        oak(145,158,-18,1.13,'#71653b') + oak(129,164,32,.93,'#8b4f37') + oak(147,166,-48,.84,'#8a663b');
      break;
    default:
      drawing = stem('M144 171Q112 112 142 36') + bloom(141,128,-32,1.15) + bloom(136,105,13,.96) + bloom(134,128,44,1.11) +
        leaf(134,127,-55,1.23,wine,'#a75d59') + leaf(138,145,64,1.35,'#93405b','#c16971') +
        leaf(132,151,-98,1.02,'#705742','#b15254') + leaf(141,139,20,1.12,wine,'#b65c68');
  }
  return '<svg aria-hidden="true" viewBox="0 -12 280 194" fill="none" stroke-linejoin="round" stroke-linecap="round">'+drawing+'</svg>';
}
