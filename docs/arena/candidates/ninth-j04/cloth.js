import {size} from './warp.js';

const canvas = document.querySelector('#weave');
const ruler = document.querySelector('#ruler');
const markers = document.querySelector('#markers');
const context = canvas.getContext('2d');
let stripes = [], copies = 1, per = 1;
let texture, active = -1;
const stretch = (n, floor, ceiling) => Math.max(floor, Math.min(n, ceiling));

// Small variations in thread brightness and the length of the loose ends.
const yarnLight = Array.from({length: 2048}, () => Math.random() - .5);
const picks = Array.from({length: 1024}, () => Math.random() - .5);
const fibres = Array.from({length: 311}, () => Math.random() - .5);

function weaveTexture(width, height, pitch) {
  if (texture?.width === width && texture.height === height && texture.pitch === pitch) return texture;
  const data = new Float32Array(width*height);
  const tau = Math.PI*2;
  // Model each warp end passing over and under the next cross-thread.
  const along = new Float32Array(width);
  for (let x=0; x<width; x++) along[x] = Math.sin((x+.23)/pitch*tau);
  for (let y=0; y<height; y++) {
    const row = y/(pitch*.85);
    const shuttle = Math.floor(row);
    const cross = Math.cos(row*tau);
    const light = picks[shuttle % picks.length]*.088;
    for (let x=0; x<width; x++) {
      const thread = Math.floor(x/pitch);
      const onTop = (thread+shuttle)%2;
      const v = along[x];
      data[y*width+x] = (onTop ? v*.135-cross*.034 : v*.047-cross*.084)
        + light + yarnLight[thread%2048]*.13 + (Math.random()-.5)*.14;
    }
  }
  texture = {width, height, pitch, data};
  return texture;
}

export function chooseStripe(clientX) {
  const rect = canvas.getBoundingClientRect();
  let end = Math.floor(((clientX-rect.left)/rect.width * copies % 1)*per);
  for (let i=0; i<stripes.length; i++) {
    end -= stripes[i].ends;
    if (end < 0) return i;
  }
  return stripes.length-1;
}

export function mark(index=-1) {
  active = index;
  markers.replaceChildren();
  if (index < 0 || !stripes[index]) return;
  const left = stripes.slice(0,index).reduce((sum,s) => sum+s.ends,0) / per;
  const fraction = stripes[index].ends / per;
  for (let i=0; i<Math.min(copies, canvas.clientWidth); i++) {
    const strip = document.createElement('span');
    strip.style.left = (i+left)*100/copies + '%';
    strip.style.width = fraction*100/copies + '%';
    markers.append(strip);
  }
}

export function draw(card, result, yarns, single) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  stripes = card.stripes;
  per = result.per;
  copies = single ? 1 : card.repeat;
  const cm = per * copies / card.endsPerCm;
  const divisions = rect.width < 460 ? 2 : 4;
  ruler.replaceChildren();
  for (let i=0; i<=divisions; i++) {
    const tick = document.createElement('span');
    tick.textContent = size(cm*i/divisions) + (i===divisions ? ' cm' : '');
    tick.style.left = i*100/divisions + '%';
    ruler.append(tick);
  }
  const factor = 2;
  const width = canvas.width = Math.round(rect.width * factor);
  const height = canvas.height = Math.round(rect.height * factor);
  const fringe = rect.width < 460 ? 22 : 40;
  const h = height-fringe;
  markers.style.bottom = fringe/factor + 'px';
  const pitch = stretch(width / (per*copies), 3.6, 6.6);
  const pixels = context.createImageData(width,h);
  const texture = weaveTexture(width,h,pitch);
  const bands = stripes.map(s => {
    const color = parseInt(yarns[s.yarn].hex.slice(1),16);
    return {end:s.ends, r:color>>16, g:(color>>8)&255, b:color&255};
  });
  let finish=0;
  bands.forEach(b => b.end = finish += b.end);
  let current = 0;
  for (let x=0; x<width; x++) {
    const end = ((x+.5)/width*copies % 1)*per;
    if (current && end < bands[current-1].end) current = 0;
    while (current < bands.length-1 && end >= bands[current].end) current++;
    const {r,g,b} = bands[current];
    for (let y=0; y<h; y++) {
      const i = y*width+x;
      const l = texture.data[i];
      const offset = l*70;
      pixels.data[4*i] = r*(1+l*.70)+offset;
      pixels.data[4*i+1] = g*(1+l*.70)+offset;
      pixels.data[4*i+2] = b*(1+l*.70)+offset;
      pixels.data[4*i+3] = 255;
    }
    const t = Math.floor(x/pitch);
    const strandLength = (.7+fibres[t%311]*.5+fibres[(x+1)%311]*.12)*fringe;
    const dx = Math.sin(t*.62)*1.8+fibres[(x+8)%311]*3;
    context.strokeStyle = 'rgba('+r+','+g+','+b+','+(.76 + fibres[x%311]*.44)+')';
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(x,h-1);
    context.quadraticCurveTo(x,h+9,x+dx,h+strandLength);
    context.stroke();
  }
  context.putImageData(pixels,0,0);
  canvas.setAttribute('aria-label', (single ? 'One repeat' : 'Full warp')+', '+size(cm)+' cm, '+copies*per+' ends. '+
    stripes.map(s=>s.ends+' '+s.yarn).join(', ')+', repeated '+copies+' times.');
  mark(active);
}

