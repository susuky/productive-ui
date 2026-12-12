// Original botanical plates. Each instance owns its gradient names.
let plateNumber = 0
function illustration(index) {
  const prefix = 'plate' + (++plateNumber) + '-'
  const path = (d,fill='none',stroke='#334f32',w=1.4) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>'
  const group = (transform,parts) => '<g transform="' + transform + '">' + parts + '</g>'
  function leaf(x,y,angle,size,colour='#5b8638',ink='#2e552d') {
    let veins = path('M0 0 Q-6-34 0-73 M-2-12Q-17-20-20-30 M-3-26Q-16-34-20-44 M-3-40Q-13-47-15-56 M-2-53L-9-61 M-3-15Q12-24 20-35 M-3-30Q11-37 17-47M-2-45L10-57M-2-56L4-64','none','#d0cd81',1.45)
    return group('translate('+x+' '+y+') rotate('+angle+') scale('+size+')',
      path('M0 0C-39-13-27-59 0-78C21-61 44-19 0 0Z',colour,ink,2.2)
      + path('M0 0Q-9-39 0-78C22-54 35-21 0 0',ink,'none')
      + veins)
  }
  function tomatoLeaf(x,y,angle,size) {
    return group('translate('+x+' '+y+') rotate('+angle+') scale('+size+')',
      path('M0 0Q-7-11-23-19L-12-22L-30-43L-17-39L-20-59L-10-55Q-5-80 7-88Q5-71 18-58L11-54L28-45L18-38L28-32L11-22L20-21Z','#719047','#284f39',2.4)
      +path('M0 0L2-65L7-88L6-61L18-58L11-54L28-45L17-38L28-32L11-22L20-21Z','#436530','none')
      +path('M0 3L2-69M1-20L-17-35M1-35L-13-50M1-28L18-35M2-42L14-48','none','#d5d67f',1.6))
  }
  function cherry(x,y,r,rot) {
    return group('translate('+x+' '+y+') rotate('+rot+') scale('+(r/43)+')',
      '<circle cx="0" cy="0" r="43" fill="url(#cherry)" stroke="#501f2a" stroke-width="2"/>'
      + path('M-34 6Q-28 31 0 38M-24 15Q-17 30 0 34M32-15Q48 17 11 35M28-18Q47 12 18 27M25-13Q34-2 30 10M21-10L25-3','none','#552437',1.5)
      + path('M-35-10Q-33-25-18-27Q-15-19-35-10M-31-4L-26-11L-27-4Z','#f7bea0','none')
      + path('M0-33Q-25-27-37-34L-10-37L-23-46L-4-40L2-50L8-39L28-43L14-35Q29-33 36-22Q19-31 4-31L-11-15Z','#5e7936','#29422e',1.8)
      + path('M2-39L-1-58','none','#486232',5))
  }
  function pod(x,y,angle,s) {
    let stripes = ''
    const shape='M0 0C39 28 43 95 10 147Q3 159-14 173Q21 116 6 91Q15 68 4 50Q8 39-5 21Z'
    for (let i=0;i<18;i++) {
      const t = i/18, z = 10 + 141*t
      stripes += group('translate('+(22*Math.sin(t*3.5)-3)+' '+z+') rotate('+(i*23%40 - 4)+')',
        path(i%2?'M-5 0L9 2L4 4L10 7L-1 5Z':'M-7 0L1 5L-9 4L0 8L-9 6Z','#94435b','none'))
    }
    return group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',
      path(shape,'#efd276','#70612d',2.5)
      + '<clipPath id="pod'+x+'"><path d="'+shape+'"/></clipPath><g clip-path="url(#pod'+x+')">'+stripes+'</g>' + path('M0 3Q50 85-12 170M-3 0Q-7-13-3-19','none','#536430',3)
      +path('M0 8Q13 31 13 45M14 54Q20 71 16 82M13 92Q15 110 9 123','none','#fff6b8',3))
  }
  function oak(angle,colour,scale) {
    return group('translate(122 169) rotate('+angle+') scale('+scale+')',
      path('M1 4Q-12-10-25-23Q-53-41-46-55Q-38-65-24-55Q-55-87-39-101Q-25-106-19-96C-37-116-37-145-14-141C-5-183 23-164 25-143C57-149 51-114 34-99C63-103 55-77 35-64Q61-67 37-33Q25-16 1 4Z',colour,'#553830',2)
      + path('M0 0Q-8-63 8-137L8-74L30-85L4-63L3-33L33-48Z','#667435','none')
      + path('M0 3Q-5-75 8-144M-1-20Q-15-41-34-49M0-54L-30-84M2-82L-18-124M0-28L35-49M1-57L39-88M2-95L32-129','none','#e4bb84',2.5))
  }
  let art
  switch (index) {
    case 0:
      art = tomatoLeaf(122,39,-84,.83)+tomatoLeaf(125,40,66,.87)+tomatoLeaf(174,45,119,.88)
        +path('M47 88Q57 39 117 42Q128 28 145 8M116 42Q160 36 175 85M117 42Q110 84 133 114','none','#3f582b',5.2)
        +cherry(167,96,41,15)+cherry(74,98,44,-18)+cherry(122,134,43,7)
      break
    case 1:
      art = tomatoLeaf(116,59,64,.95)+tomatoLeaf(126,49,-73,.79)
        +path('M123 47C97 26 50 42 47 66C13 74 25 132 49 141Q54 157 76 155Q106 184 138 163Q179 176 191 145C226 131 215 71 195 67C183 43 160 37 123 47Z','url(#red)','#853128',2.7)
        +path('M93 51Q19 76 53 144M100 55Q50 86 78 155M123 56Q71 116 105 164M130 55Q172 96 138 163M149 57Q196 88 171 156M160 56Q219 83 191 145M43 110L49 131M67 121Q68 139 74 145M92 139Q96 154 109 160M144 157Q166 141 165 115M173 151Q192 138 193 115M195 138Q204 127 205 109','none','#a33724',2)
        +path('M63 66Q41 75 41 95Q47 76 63 66M86 72Q59 87 65 111Q71 90 86 72M113 66Q90 81 92 117Q96 96 113 66','#ffc8a2','none')
        +path('M111 51L70 44L95 59L59 72L109 64L94 86L129 61L167 75L144 57L187 59Q145 42 126 51Q114 24 133 11L125 7Q102 24 111 51Z','#527339','#36502b',2.4)
      break
    case 2:
      art = path('M123 180Q114 103 130 66M117 135L75 61M120 136L177 77','none','#3b663e',7)
        +leaf(130,89,5,1.08,'#588537')+leaf(109,95,-42,1.21,'#75a63e')
        +leaf(143,117,46,1.34,'#6c9b3c')+leaf(99,125,-73,1.06,'#427936')
        +leaf(123,161,-52,1.2,'#7eab46')+leaf(123,154,66,1.22,'#7aa339')
        +leaf(120,124,-5,.72,'#a3bb46')
      break
    case 3:
      art = leaf(116,32,93,1.1)+leaf(111,36,-109,.93)
        +path('M110 23L152 10M109 26L68 22','none','#385f34',4)
        +pod(91,34,21,.87)+pod(158,34,2,.86)+pod(130,39,26,.98)
      break
    case 4:
      art = oak(-18,'#637439',1)+oak(21,'#8b3931',1.02)+oak(-49,'#923c33',.81)+oak(50,'#797734',.78)+oak(3,'#a94340',.76)+oak(71,'#8d3534',.58)+oak(-67,'#6a7732',.6)
      break
    case 5:
      art = path('M100 182L128 20M115 102L81 50M110 148L179 80','none','#992945',5)
        +leaf(114,101,-40,1.25,'#b52c51','#70273d')+leaf(113,126,38,1.52,'#b12d50','#71213d')
        +leaf(98,160,-64,1.16,'#58682e','#832543') + leaf(109,168,62,1.28,'#b43257','#752441')
        + leaf(111,143,-10,1.0,'#ae3151','#7f263e')
      for(let i=0;i<39;i++) {
        art += '<circle cx="'+(132-i*.32+Math.sin(i*3)*i*.31)+'" cy="'+(8+i*1.7)+'" r="'+(i%4+2)+'" fill="'+['#90203b','#c23953','#dc5b55'][i%3]+'"/>'
      }
      break
  }
  return ('<svg viewBox="0 0 240 186" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs>'
    +'<radialGradient id="cherry" cx=".29" cy=".28" r=".77"><stop stop-color="#d5755f"/><stop offset=".47" stop-color="#a43840"/><stop offset=".93" stop-color="#571b30"/><stop offset="1" stop-color="#7e3040"/></radialGradient>'
    +'<radialGradient id="red" cx=".34" cy=".26" r=".78"><stop stop-color="#ff9a60"/><stop offset=".49" stop-color="#ee5a38"/><stop offset="1" stop-color="#b83121"/></radialGradient>'
    +'</defs>'+art+'</svg>').replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
}
