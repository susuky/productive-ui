'use strict';

// Decorative eyepiece illustrations. These patterns are not sky maps.
const portraits = new Map();
function drawEyepiece(canvas, target) {
  if (!portraits.has(target.id)) portraits.set(target.id, paint(target));
  if (canvas.dataset.target === target.id) return;
  canvas.dataset.target = target.id;
  canvas.width = 1080;
  canvas.height = 540;
  canvas.getContext('2d').drawImage(portraits.get(target.id), 0, 0);
}

function paint(target) {
  const image = document.createElement('canvas');
  const w = image.width = 1080, h = image.height = 540;
  const c = image.getContext('2d');
  const tau = Math.PI * 2;
  const random = Math.random;
  const galaxy = target.type === 'Galaxy';
  const nebula = target.type === 'Nebula';
  const color = ({'M 43':'251,154,182','M 1':'249,156,100','M 42':'200,140,228','M 31':'229,185,139','NGC 884':'194,143,245'})[target.id] || '106,154,255';

  function glow(x,y,r,col,alpha) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+col+','+alpha+')');
    g.addColorStop(.35,'rgba('+col+','+alpha*.35+')');
    g.addColorStop(1,'rgba('+col+',0)');
    c.fillStyle = g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }

  function star(x,y,size,warm = false) {
    if (size > 1.6) glow(x,y,size*7,warm ? '255,190,117' : '126,177,255',.62);
    if (size > 4) {
      c.save();
      c.translate(x,y);
      c.rotate(.16);
      for (let i=0; i<4; i++) {
        c.fillStyle = '#d8e8ffad';
        c.beginPath();
        c.moveTo(-1.9,0);
        c.lineTo(0,-size*(i%2 ? 4 : 6.8));
        c.lineTo(1.9,0);
        c.fill();
        c.rotate(Math.PI/2);
      }
      c.restore();
    }
    c.fillStyle = warm ? '#ffe2b7' : '#e2eeff';
    c.beginPath();
    c.arc(x,y,size,0,tau);
    c.fill();
  }

  c.fillStyle = '#101329';
  c.fillRect(0,0,w,h);
  c.translate(w/2,h/2+4);
  c.globalCompositeOperation = 'lighter';
  glow(0,0,465,'51,75,147',.53);
  // Layered low-frequency grain gives the background its dusty texture.
  const mist = document.createElement('canvas');
  const ink = mist.getContext('2d');
  for (let s=8; s<=1024; s*=2) {
    mist.width = s;
    mist.height = s/2;
    const layer = ink.createImageData(s,s/2);
    for (let i=0; i<layer.data.length; i+=4) {
      const n = random()**2 * (s < 128 ? 14 : 8);
      layer.data.set([n*.5,n*.62,n,255],i);
    }
    ink.putImageData(layer,0,0);
    c.drawImage(mist,-w/2,-h/2-4,w,h);
  }
  for (let i=0; i<1400; i++) {
    c.globalAlpha = .18 + random()*.65;
    star(random()*w-w/2,random()*h-h/2, .42 + random()**5 * 1.55, random()>.84);
  }
  c.globalAlpha = 1;
  for (let i=0; i<13; i++) {
    const x = random()*330-165;
    glow(x, -x*.32+random()*128-64, 65+random()*45,color,nebula ? .25 : .09);
  }
  if (galaxy) {
    c.save();
    c.rotate(-.53);
    c.scale(1,.41);
    glow(0,0,255,color,.6);
    for(let i=0; i<2300; i++) {
      const a = random()*tau;
      const r = (a*22 + random()*70);
      c.globalAlpha = random()*.58;
      star(Math.sin(a)*r,Math.cos(a)*r*(i%2 ? 1 : -1),random()*2,true);
    }
    c.globalAlpha = 1;
    glow(0,0,99,'255,221,166',1);
    c.restore();
  } else if (nebula) {
    for (let i=0; i<65; i++) {
      const a = random()*tau;
      const r = 95 + Math.sin(a*3)*28 + random()*30;
      glow(Math.cos(a)*r, Math.sin(a)*r*.85,random()*75+18, i%3 ? color : '109,186,239',.25);
    }
    star(-52,28,7);
    star(68,-57,5,true);
  } else if (target.id === 'M 45') {
    // Seven glints, composed for the silhouette of this lens.
    const gems = [[-139,43,6],[-83,-38,5],[-26,42,10],[27,-96,7],[75,-32,6],[127,-5,8],[85,81,6]];
    for (const [x,y,s] of gems) {
      glow(x,y,s*12,color,.25);
      star(x,y,s);
      star(x+16,y-11,2.1,true);
    }
  } else {
    for (const center of [-79,83]) {
      for (let i=0; i<130; i++) {
        const angle = random()*tau;
        const d = random()**.75 * 103;
        c.globalAlpha = .44+random()*.56;
        star(center + Math.sin(angle)*d,-center*.37+Math.cos(angle)*d,1+random()**4*4,random()>(target.id==='NGC 884' ? .64 : .87));
      }
    }
    c.globalAlpha = 1;
  }
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgba(5,8,27,.43)';
  c.beginPath();
  c.rect(-540,-274,w,h);
  c.arc(0,0,205,0,tau,true);
  c.fill('evenodd');
  for (const r of [206,213,239]) {
    c.strokeStyle = r===206 ? '#a7bde19c' : '#93a9e54d';
    c.lineWidth = r===206 ? 1.8 : 1;
    c.beginPath();
    c.arc(0,0,r,0,tau);
    c.stroke();
  }
  c.save();
  for(let i=0; i<120; i++) {
    c.fillStyle = i%10 ? '#aebcdb81' : '#ffdaae';
    c.fillRect(i%10 ? -1 : -1.7, -234, i%10 ? 2 : 3.4, i%10 ? 6 : 13);
    if (i%30===0) c.fillRect(-1.2,-203,2.4,24);
    c.rotate(tau/120);
  }
  c.restore();
  for (const side of [-1,1]) {
    c.fillStyle = '#e3c19c';
    c.fillRect(side*252,-1,side*49,2);
    c.fillRect(side*312,-1,side*14,2);
  }
  return image;
}
