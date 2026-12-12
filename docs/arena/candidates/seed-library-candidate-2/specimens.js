// One drawing for each variety, reused on its inventory row and packet.
function specimen(id) {
  const ink='#254c32', leafGreen='#507241', lime='#aabe6d', gold='#ffdda1'
  const path=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const line=(d,tint=ink,w=2)=>path(d,'none',tint,w)
  const place=(x,y,angle,scale,body)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`
  const leaf=(x,y,angle,size,c=leafGreen,v=lime)=>place(x,y,angle,size,
    path('M0 0 Q-28 -3 -21 -36 Q-18 -53 2 -66 Q29 -46 22 -21 Q17 -1 0 0',c)
    +path('M0 0 Q-28 -3 -21 -36 Q-18 -53 2 -66 Q-3 -32 0 0',ink,'none').replace('<path','<path opacity=".24"')
    +line('M0 1 Q-4 -23 2 -59M-1 -13 Q7 -21 17 -25M-1 -25 L15 -39M-1 -36 L10 -48M-1 -16 L-16 -28M-1 -30 L-14 -39M-1 -41 L-9 -49',v,1.6))
  const star=path('M-1 -2 Q-11 -14 -24 -8 Q-17 -7 -10 0 Q-27 3 -27 13 L-3 5 Q1 16 9 18 L5 4 Q14 6 23 12 Q21 4 10 0 L22 -7 Q12 -12 4 -4L3 -16Z',ink)
  const tomato=(x,y,angle,s,c,shade)=>place(x,y,angle,s,
    path('M0 0C-39 -14 -57 36 -33 65C-12 90 27 78 39 51C50 18 32 -8 0 0',shade)
    +path('M0 0C-36 -10 -49 23 -39 49 Q-27 77 5 63Q37 46 27 9 Q20 -3 0 0',c)
    +line('M-19 13Q-30 20 -29 32M-27 39l1 3',gold,4)+star)
  const cherries=line('M64 120Q77 61 131 52T197 25M122 55L128 10M174 41Q198 52 200 88M144 50Q163 73 142 121',ink,5)
    +leaf(89,74,-64,1.05)+leaf(105,60,-29,.96,ink)+leaf(172,42,-8,.6)+leaf(180,44,66,1)
    +tomato(88,76,21,.98,'#ad3342','#622338')+tomato(205,76,-18,.87,'#c53b42','#782338')
    +tomato(146,109,6,1.08,'#aa3041','#5e2334')+line('M150 94l-5 16',ink,4)
  const beef=leaf(150,64,-67,1.22)+leaf(145,64,54,1.35,ink)
    +path('M140 61C107 45 94 56 86 64C18 67 61 186 124 174C157 198 229 154 224 102Q221 45 140 61','#b43a27')
    +path('M140 61C103 41 84 70 84 70Q53 73 61 111Q62 132 94 151Q154 182 201 126C220 79 197 44 140 61','#e45632')
    +line('M139 67Q90 83 121 165M153 68Q201 113 157 169M112 66Q57 95 97 146','#ba3f2b',3)
    +line('M116 88Q107 99 110 113M90 82L84 92M165 78L172 86','#ffbc77',5)
    +place(139,62,0,2,star)+line('M139 60Q126 31 143 16',ink,7)
  const basil=line('M104 186Q166 91 143 14',ink,6)+leaf(139,132,-65,1.65,ink)+leaf(142,85,-46,1.37)
    +leaf(133,126,47,1.7,'#719334',gold)+leaf(147,75,53,1.3,ink)+leaf(145,60,5,.8,'#86a045')
    +leaf(112,171,84,1.1)+leaf(121,154,-112,1.2,'#7f993d')
  const bean=path('M0 0Q-49 20 -56 103Q-55 145 -72 161Q-23 144 -24 80Q-22 37 0 0','#edc461',ink,2)
    +line('M-5 7Q-35 40 -34 93Q-38 128 -59 149','#907637',2)
    +line('M-16 18l-8 17M-31 36l-9 13M-29 53l-8 12M-46 65l9 5M-31 79l-8 5M-50 90l10 9M-41 105l-6 8M-42 129l-9 6','#963a51',5)
  const beans=place(119,46,-21,.91,bean)+place(142,45,-40,1,bean)+place(126,36,3,.85,bean)+line('M118 49L148 16M140 48L144 20',ink,4)+leaf(132,36,84,.87)+leaf(136,34,-75,.86,ink)
  function oak(rot,sz,c){return place(142,175,rot,sz,path('M0 0Q-6 -8 -22 -13Q-38 -23 -24 -32Q-50 -41 -35 -56Q-28 -64 -41 -76Q-56 -95 -33 -101Q-37 -126 -17 -122Q0 -154 18 -123Q42 -120 32 -98Q55 -92 37 -70Q53 -58 26 -40Q45 -29 0 0',c)+line('M0 -3Q-5 -53 1 -112M-1 -37L-25 -50M-1 -59L25 -83M-1 -72L-24 -92M0 -22L18 -38','#ebcf8a',2))}
  const lettuce=oak(-25,1.18,'#843345')+oak(25,1.14,'#9f3c49')+oak(-53,.85,'#616e35')+oak(54,.8,ink)+oak(-12,.9,'#75823c')+oak(27,.68,leafGreen)
  const amaranth=line('M125 187L143 17M136 88L92 43M129 140L210 85','#9e3453',5)+[[99,57,-58,1],[133,86,53,1.35],[140,65,-10,.95],[130,144,-59,1.57],[146,132,72,1.45],[123,171,-114,.85],[128,158,104,1]].map(([x,y,r,s])=>leaf(x,y,r,s,ink)+leaf(x,y,r,s*.81,'#a43150','#ffb998')).join('')
  return `<svg viewBox="0 0 280 200" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${[cherries,beef,basil,beans,lettuce,amaranth][Number(id.slice(-1))-1]}</svg>`
}
