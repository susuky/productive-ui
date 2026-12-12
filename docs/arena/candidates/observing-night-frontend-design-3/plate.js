/* Decorative illustrations for the club's sample objects.
   All dimensions are canvas pixels. The compositions are hand-arranged. */
function paintPlate(canvas, id) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const plates = {
    'M 45': [45,[57,116,218], [[290,260,6],[416,185,8],[535,311,11],[590,199,7],[652,310,6],[748,163,9],[793,221,5]]],
    'NGC 869': [869,[116,84,206], [[345,264,6],[520,190,6],[745,215,4],[552,387,4]]],
    'NGC 884': [884,[41,133,167], [[484,156,6],[634,249,4],[606,333,6],[747,319,5]]],
    'M 42': [42,[197,73,139], [[574,250,9],[612,279,4],[859,195,4],[389,324,5]]],
    'M 43': [43,[193,111,77], [[466,203,6],[578,264,6],[784,188,5]]],
    'M 31': [31,[116,127,191], [[283,157,5],[855,281,4],[693,390,3]]],
    'M 1': [1,[203,90,55], [[244,215,4],[604,266,5],[865,316,3]]]
  };
  const [seed, tint, stars] = plates[id] || plates['M 45'];
  let sequence = seed;
  const rand = () => (sequence = sequence * 16807 % 2147483647) / 2147483647;
  // Layers of soft grain make the diffuse light look like a photographic plate.
  const sheet = document.createElement('canvas');
  sheet.width=w; sheet.height=h;
  const ink=sheet.getContext('2d',{willReadFrequently:true});
  const grain=document.createElement('canvas');
  const brush=grain.getContext('2d');
  ink.fillStyle='black';
  ink.fillRect(0,0,w,h);
  ink.globalCompositeOperation='lighter';
  for (let layer=0; layer<9; layer++) {
    grain.width=6*2**layer;
    grain.height=4*2**layer;
    const texture=brush.createImageData(grain.width,grain.height);
    const pixels=texture.data;
    for (let p=0;p<pixels.length;p+=4) {
      pixels[p]=rand()*255;
      pixels[p+3]=255;
    }
    brush.putImageData(texture,0,0);
    ink.globalAlpha=.24*Math.pow(.79,layer);
    ink.drawImage(grain,0,0,w,h);
  }
  const cloud=ink.getImageData(0,0,w,h);
  const data=cloud.data;
  const galaxy=id==='M 31', crab=id==='M 1';
  const angle=galaxy ? -.35 : -.18;
  const sin=Math.sin(angle),cos=Math.cos(angle);
  for (let i=0;i<data.length;i+=4) {
    const x=(i/4)%w-568, y=Math.floor(i/4/w)-248;
    const a=(x*cos+y*sin)/390, b=(y*cos-x*sin)/165;
    const noise=(data[i]-118)/38;
    let light, core=0;
    if (galaxy) {
      const r=Math.sqrt(a*a+b*b*4);
      light=Math.exp(-2*r)*(.92+.24*Math.cos(40*r+noise*3)+noise*.24);
      core=240*Math.exp(-9*r);
    } else if (crab) {
      const r = Math.sqrt(a*a*2.8+b*b*.83);
      light=Math.pow(Math.abs(Math.sin(r*14+noise*4)),4)*Math.exp(-1.4*r*r)*1.7;
      core=85*Math.exp(-3*r*r);
    } else {
      const r=a*a+b*b;
      const haze=Math.max(0, .64+noise*.48);
      light=Math.pow(haze,2.2)*Math.exp(-.8*r);
      if (id==='M 42'||id==='M 43') core=Math.exp(-7*r)*haze*147;
    }
    const dust=rand()*9 + noise*4;
    data[i]=8+dust+light*tint[0]+core;
    data[i+1]=16+dust+light*tint[1]+core*.91;
    data[i+2]=39+dust*1.45+light*tint[2]+core*.67;
    data[i+3]=255;
  }
  ctx.putImageData(cloud,0,0);
  ctx.globalCompositeOperation='lighter';
  const white='193,222,255', gold='255,171,111';
  function glow(x,y,r,color,strength) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+color+','+strength+')');
    g.addColorStop(.24,'rgba('+color+','+strength*.41+')');
    g.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(x,y,size,color) {
    if (size>2) {
      glow(x,y,size*17,color===white ? '68,137,249' : gold,.45);
      glow(x,y,size*4,color,.82);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.16);
      for(let j=0;j<4;j++) {
        ctx.rotate(Math.PI/2);
        ctx.beginPath();
        ctx.moveTo(-size*.53,0);
        ctx.quadraticCurveTo(-1,size*.65,0,size*(j%2 ? 5.5 : 7.6));
        ctx.quadraticCurveTo(1,size*.65,size*.53,0);
        ctx.closePath();
        ctx.fillStyle='rgba('+color+',.72)';
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle='rgba('+color+','+Math.min(1,size*.6)+')';
    ctx.beginPath(); ctx.arc(x,y,size,0,Math.PI*2); ctx.fill();
  }
  for(let i=0;i<3250;i++) {
    star(rand()*w,rand()*h,.34+Math.pow(rand(),5)*1.27,rand()<.12?gold:white);
  }
  for(let i=0;i<35;i++) {
    star(rand()*w,rand()*h,2.02+rand()*1.25,rand()<.15?gold:white);
  }
  if (id.startsWith('NGC')) {
    for(let i=0;i<670;i++) {
      const x=seed===869 ? 495 : 593;
      const angle=rand()*Math.PI*2, width=rand()**1.4*254;
      star(x+Math.cos(angle)*width,248+Math.sin(angle)*width*.6,.75+rand()**4*1.94,rand()<.22?gold:white);
    }
  }
  for(const [x,y,r] of stars) star(x,y,r,white);
  ctx.globalCompositeOperation='source-over';
}
