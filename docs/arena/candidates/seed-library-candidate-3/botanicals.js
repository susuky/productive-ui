// Small cut-paper botanical prints, drawn in a shared 280 × 196 view box.
function specimen(id) {
  const dark = '#254b35', green = '#618438', pale = '#c0cd65', gold = '#f1b552';
  const burgundy = '#832536', wine = '#551934', red = '#dd5136', coral = '#ff9863';
  const path = (d, fill, stroke = 'none', weight = 2) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + weight + '"/>';
  const line = (d, stroke, weight) => path(d, 'none', stroke, weight);
  const group = (x, y, angle, size, body) =>
    '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + size + ')">' + body + '</g>';
  const leaf = (a = dark, b = green, c = pale) =>
    path('M0 0Q-49-11-36-53Q-31-73 0-95Q19-77 30-58Q51-17 0 0', a) +
    path('M0 0Q7-44 0-95Q19-77 30-58Q51-17 0 0', b) +
    line('M0 6Q6-46 0-82M1-12Q21-25 26-39M1-27Q16-37 22-55M2-43Q10-50 13-66M1-18Q-18-27-24-43M1-35Q-12-43-16-61M1-52Q-5-56-8-71',c,2.4);
  const calyx = path('M0 0Q-19 12-36 7L-12-4Q-34-12-34-19L-4-10L3-25L9-11L33-16L15-2Q26 1 35 13L7 5Q0 17-15 21Z', dark)
    + path('M-9-2L-31 5L-7 1L-11 16L4 1L21 4L7-5L2-20L0-5L-20-12Z',green);
  const cherry = path('M0-42C53-53 67 30 15 45C-55 62-69-38-15-42Z', wine) +
    path('M-4-42C42-50 53 16 8 31C-38 49-61-27-15-42Z', burgundy) +
    path('M4-40C-27-46-53-18-33 13C-39-6-26-24-4-25Q31-25 36 6Q39-27 4-40Z', red) +
    line('M-32-7Q-28-16-22-16M-34 1L-34 2', '#ffd68a', 5) +
    line('M26 15l7-7M23 22l12-9M20 29l13-9M11 36l17-9M0 39l12-5', '#ba4850', 1.6) + group(0,-33,-5,.95,calyx);
  const curl = path('M0 0Q-24-26-41-16Q-36-29-54-36Q-72-55-47-59Q-38-60-49-76Q-58-98-31-91Q-48-111-26-112Q-31-136-5-128Q13-146 22-115Q44-116 29-93Q53-91 40-65Q61-47 39-36Q45-21 24-21Z', burgundy)
    + path('M1 0Q-19-36-38-44Q-9-37-22-62Q-44-86-21-78Q-7-86-23-99Q-5-96-9-122Q7-110 6-86Q22-94 19-78Q-4-57 31-59Q13-49 1 0Z',green)
    + line('M0 0L-2-98M0-28L-25-51M0-40L26-68M0-63L-19-85M0-74L16-98',pale,3.8)
    + line('M-43-48L-33-43M-39-75L-31-66M-27-103L-20-99M1-121L7-112M34-82L29-74M38-50L30-44',coral,2.6);
  const pod = path('M-115 8Q-92-64-12-42Q67-13 108-58Q103-10 42 8Q13 12-41-10Q-83-19-115 8', '#798336') +
    path('M-115 8Q-96-57-14-42Q61-16 108-58Q71-2 7-10Q-77-39-115 8', '#efd377') +
    line('M-98-13L-88-22M-84-18L-77-33M-75-25L-70-35M-61-25L-59-40M-49-30L-49-34M-34-23L-28-35M-19-23L-16-37M-7-23L-6-29M3-17L7-31M23-17L26-24M37-20L41-29M57-23L60-31M78-33L78-37',burgundy,4)
    + line('M-67-16Q-43-20-5-6Q49 11 90-32',gold,3);
  const art = {
    'LOT-01': () => group(122,56,-72,.8,leaf()) + group(155,42,74,.85,leaf(green,dark)) +
      line('M88 84Q112 47 164 12M148 32Q197 49 201 76M148 31Q124 74 140 103',dark,6) +
      group(81,110,-16,.99,cherry) + group(198,103,21,.9,cherry) + group(143,139,10,1.09,cherry),
    'LOT-02': () => group(129,55,-64,.93,leaf()) + group(138,64,66,.99,leaf()) +
      path('M135 54C171 34 240 42 235 110Q237 158 188 165Q166 191 131 176Q78 191 65 154Q29 129 52 80Q66 40 135 54',burgundy) +
      path('M134 61C190 20 254 65 224 123Q221 93 190 71Q235 166 163 173Q200 140 159 75Q198 168 140 177Q91 170 114 76Q84 131 101 162Q52 144 87 73Q53 99 57 130Q19 38 134 61Z',red) +
      line('M78 74Q60 82 58 103M112 71Q85 88 88 118M142 81Q120 97 125 127M191 64Q209 67 219 82',coral,7) +
      line('M149 158L166 145M139 157L161 141M136 151L153 138M135 145L145 137', '#f57646',3) +
      group(139,56,2,1.45,calyx) + line('M139 53Q139 33 123 13',dark,9),
    'LOT-03': () => group(150,122,5,1.23,leaf()) + group(136,129,-43,1.36,leaf(green,'#81a63b','#d3da76')) +
      group(150,133,45,1.34,leaf()) + group(134,145,-81,1.15,leaf()) + group(155,150,88,1.04,leaf(green,'#7d9e44')) +
      line('M146 184Q130 147 148 95',dark,7) + group(147,156,-14,.87,leaf('#406831','#769835','#f4d46a')),
    'LOT-04': () => group(91,104,-30,1.08,leaf()) + group(110,100,17,1.05,leaf(green,'#86a74a')) +
      line('M57 156Q120 78 200 30Q219 10 218 43',dark,5) +
      group(154,96,-23,1.04,pod) + group(164,125,-14,.99,pod) + group(146,157,1,.91,pod),
    'LOT-05': () => group(137,155,-57,.94,curl) + group(146,155,54,.95,curl) +
      group(139,151,-12,1.08,curl) + group(138,171,-55,.8,curl) + group(147,160,30,.95,curl) +
      group(141,182,-12,.84,curl) + group(144,183,71,.72,curl),
    'LOT-06': () => line('M145 190Q112 143 126 60M135 148L207 68M132 152L82 86',burgundy,6) +
      group(130,135,-52,1.35,leaf(wine,burgundy,'#ea5a74')) + group(135,124,45,1.33,leaf(burgundy,'#b83749','#ff9278')) +
      group(129,111,1,1.11,leaf(wine,'#a3274c','#f58878')) + group(133,164,-78,1.04,leaf(dark,burgundy,'#fc9285')) +
      group(143,166,75,1.05,leaf(burgundy,wine,'#f59968')) + group(145,168,-14,.84,leaf('#a61d42','#dd3a4b','#ffc46f'))
  };
  return '<svg aria-hidden="true" viewBox="0 0 280 196" stroke-linecap="round" stroke-linejoin="round">' + art[id]() + '</svg>';
}
