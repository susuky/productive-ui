// Each seed lot has its own packet paper and woodcut. The small prints share
// the full-size drawing so the same variety is easy to recognise at the desk.
const pigments = {
  'LOT-01':'#f6df84', 'LOT-02':'#f8d9ba', 'LOT-03':'#d7eab6',
  'LOT-04':'#ebd5e4', 'LOT-05':'#f0eab3', 'LOT-06':'#e6dfb4'
};
const ink = '#143e2f', green = '#367345', pale = '#eff8c4';
const cut = (d, fill) => '<path fill="' + fill + '" d="' + d + '"/>';
const vein = (d, stroke=ink, w=3) => '<path fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="' + stroke + '" stroke-width="' + w + '" d="' + d + '"/>';
const place = (shape,x,y,angle=0,s=1,flip=1) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + s*flip + ' ' + s + ')">' + shape + '</g>';
const oval = (x,y,a,b,colour) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + colour + '"/>';
function leaf(tone, shade, centre) {
  return cut('M0 0C-26-6-39-18-39-42C-39-62-24-80-7-94L5-107C7-93 33-85 37-55C44-27 27-5 0 0',tone) +
    cut('M0 0Q9-57 5-107L-7-94C-24-80-39-62-39-42Q-39-8 0 0',shade) +
    (centre ? cut('M0 0C-6-6-27-18-28-40L-11-31Q-25-54-18-69L-8-59Q-6-80 4-91L14-63L23-72L15-40L27-47Q27-21 0 0',centre) : '') +
    vein('M0 1Q4-35 4-91M2-22Q-16-29-30-47M3-45Q-13-52-22-69M3-69L-9-82M2-27Q16-32 29-54M3-49Q14-55 21-70M4-71L12-82',pale,1.9);
}

const stemLeaf = cut('M0 0Q6-30 29-39L26-28Q45-45 73-38L66-32Q92-33 108-20L119-16L97-10L87 0L84-6Q67 10 48 9L57 1Q25 15 0 0',green) +
  cut('M0 0Q37-20 119-16L97-10L87 0L84-6Q67 10 48 9L57 1Q25 15 0 0',ink) +
  vein('M0 0Q44-23 102-17M26-9L48-31M48-15L69-4M71-17L83-25',pale,2);

const calyx = cut('M0 1Q-20-5-39 4Q-23-12-6-9Q-20-18-18-27L0-13Q14-29 28-25Q17-20 8-8Q32-14 42 4Q27-2 11 2Q16 16 8 27Q5 11 0 4Q-8 18-25 19Q-19 7 0 1',ink) +
  vein('M-26-3L-9-6M4-5L17-17M-2 0Q-8 9-15 11M8 0L24-4','#9bb652',2.1);
function cherry(a,b) {
  return cut('M0-47C28-50 51-31 53 0Q57 40 21 53C-6 64-47 48-52 13C-58-24-37-52 0-47',a) +
    cut('M-46 23C-21 52 26 42 35 9Q43-26 16-45Q57-35 53 9C48 55 1 69-31 46Q-43 37-46 23',b) +
    cut('M-42 0Q-41-21-22-25Q-13-23-22-17Q-34-8-35 1Q-40 6-42 0','#ffad79') +
    oval(-38,11,2,3,'#ffd6a1') +
    vein('M34 16L27 30M42 12L32 34M21 34L18 39M38 33L34 39M9 44L7 47M-9 47L-11 50',a,2.7) +
    place(calyx,0,-38,0,1.03);
}
function blackCherry() {
  return place(stemLeaf,146,49,202,.97) + place(stemLeaf,139,49,170,.74) +
    place(stemLeaf,152,47,-8,1.08) + place(stemLeaf,160,50,38,.79) +
    vein('M42 117Q91 63 144 52Q171 42 171 9M144 52Q140 74 155 133M145 52Q189 54 213 103',ink,7) +
    vein('M56 104Q108 59 141 56M146 66L150 102M164 38L170 17','#8fa542',2) +
    place(cherry('#b53e39','#702945'),70,130,-19,1.06) +
    place(cherry('#962d3c','#60223a'),223,127,18,1.1) +
    place(cherry('#c9433f','#7a213a'),152,167,-6,1.14);
}
function brandywine() {
  return place(stemLeaf,150,55,-10,1.05) + place(stemLeaf,151,53,197,.87) +
    cut('M144 57Q209 29 234 77C296 77 301 179 252 189Q237 228 189 216Q149 243 105 218Q61 226 48 190C-13 163 18 68 70 78Q87 40 144 57','#d43e34') +
    cut('M70 80Q12 145 73 193Q93 211 116 204Q139 222 177 210Q211 179 204 101Q246 149 215 197Q264 168 257 102Q288 169 252 189Q237 228 189 216Q149 243 105 218Q61 226 48 190Q9 176 19 126Q37 89 70 80','#aa2b33') +
    cut('M142 83Q89 103 108 192Q68 111 142 83M175 83Q219 122 174 196Q198 111 175 83M88 77Q39 117 63 168Q17 112 88 77','#f77556') +
    vein('M58 99L49 113M44 124L43 128M111 91L101 99M98 102L92 111M230 97L237 105','#ffdbaa',6) +
    place(calyx,148,73,-5,1.95) + vein('M148 69Q147 28 126 13',ink,10);
}
function basil() {
  const basilLeaf = leaf('#518d40','#28663c');
  return vein('M133 224Q145 99 161 64M148 141L218 83M139 178L74 146',ink,7) +
    place(basilLeaf,153,116,-18,1.1) + place(basilLeaf,149,134,45,1.44) +
    place(basilLeaf,145,155,-55,1.39) + place(basilLeaf,146,156,97,1.30) +
    place(basilLeaf,145,167,-113,1.03) + place(leaf('#75a33c','#417737'),148,151,145,.86);
}
function dragon() {
  const pod = cut('M0 0Q16 83-56 161L-83 188L-63 177Q45 120 19-2Z','#708d37') +
    cut('M4 3Q26 83-70 174Q48 106 17 0','#e8e171') +
    cut('M4 18L20 8L22 18L5 26M8 42L24 22L24 31L14 46L24 40L11 59L7 69L22 56L15 69L2 80L-2 95L14 85L-4 107L-16 119L-25 135L-4 115L-15 132L-37 146L-55 166L-33 139L-43 146L-23 115L-13 93L1 54','#913457') +
    cut('M-7 7L-4-10L16-15L27 8L10 3Z',ink);
  return place(leaf(green,ink),172,53,-62,.91) + place(leaf('#739435',green),166,49,65,1.02) +
    vein('M67 79Q91 24 154 44Q182 56 186 8M170 44L193 67',ink,6) +
    place(pod,100,55,-7,.93) + place(pod,168,54,-48,.97) + place(pod,144,44,-22,.98);
}
function oakleaf() {
  function frill(a,b) {
    return cut('M0 0C-26-9-55-48-40-59Q-67-86-41-94Q-46-118-22-113C-28-147 18-141 19-119Q41-133 45-104Q67-97 49-79C74-60 32-43 37-32L23-16Q5-3 0 0',a) +
      cut('M0 0C-26-9-55-48-40-59Q-67-86-41-94Q-46-118-22-113C-28-147 18-141 19-119Q41-133 45-104Q67-97 49-79C74-60 32-43 37-32L27-21Q15-65 35-81L15-75Q2-92 1-117Q-5-104-5-89Q-21-82-32-94Q-35-79-14-63L-28-63Z',b) +
      vein('M0-2Q4-42 0-97M2-34L-23-60M2-42Q15-48 26-67M2-56L-22-81M2-73L16-94',pale,2.1);
  }
  return place(frill('#63853f','#942f45'),149,187,-7,1.27) +
    place(frill('#649b43','#ae3c46'),145,193,-45,1.13) +
    place(frill('#739732','#993445'),157,197,48,1.16) +
    place(frill('#90ae48','#bc4a4a'),147,212,-10,1.02) +
    place(frill('#60892e','#742840'),137,219,-72,.85) +
    place(frill('#759937','#90293b'),162,220,70,.9);
}
function amaranth() {
  const redLeaf = leaf('#598549',green,'#932347');
  return vein('M171 235Q129 112 136 39M146 157L89 102M149 154L211 63M156 187L217 145','#8a2542',7) +
    place(redLeaf,139,121,-9,1.11) + place(redLeaf,140,143,-43,1.39) +
    place(redLeaf,142,142,32,1.31) + place(redLeaf,147,172,69,1.4) +
    place(redLeaf,139,166,-78,1.18) + place(redLeaf,150,180,-120,.98) +
    place(redLeaf,160,193,104,1.03) + place(leaf('#6e853d',ink,'#bf2650'),146,162,8,.89);
}
function illustration(id) {
  const plant = {'LOT-01':blackCherry,'LOT-02':brandywine,'LOT-03':basil,'LOT-04':dragon,'LOT-05':oakleaf,'LOT-06':amaranth}[id];
  return '<svg viewBox="0 0 300 240" aria-hidden="true" class="plant">' + plant() + '</svg>';
}
