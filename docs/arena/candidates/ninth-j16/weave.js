import {cones,widthText} from './model.js';

export function stripeAt(p,m,reps,ratio) {
  const position=Math.min(1-Number.EPSILON,Math.max(0,ratio))*reps%1*m.unit;
  return m.positions.findLastIndex(x=>x<=position);
}

// A light and a dark face to each warp thread. The crossing thread alternates
// over and under. Narrow bands keep their proportional width at any density.
export function weave(canvas,p,m,reps){
  const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
  if(w<2||h<2)return;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(w,h),data=pixels.data;
  const thread=w/(m.unit*reps);
  const palette=p.stripes.map(({yarn})=>cones.get(yarn).hex.slice(1).match(/../g).map(v=>parseInt(v,16)));
  const yarnSize=Math.max(2.25*dpr,Math.min(thread,9*dpr)),cross=Math.max(2.6*dpr,Math.min(yarnSize,4.5*dpr));
  const pad=Math.round(5*dpr);
  for(let x=0;x<w;x++){
    const color=palette[stripeAt(p,m,reps,(x+.5)/w)];
    const phase=(x+.5)/yarnSize, yarn=Math.floor(phase);
    const top=pad*(1+Math.sin(yarn*45)*.28+Math.sin(yarn*2.17)*.48);
    const bottom=h-pad*(1+Math.cos(yarn*16)*.3+Math.cos(yarn*2.61)*.44);
    const profile=Math.cos(2*Math.PI*(phase%1-.44)), edge=phase%1;
    const tint=.02*Math.sin(yarn*1.8)+.016*Math.sin(yarn*35);
    for(let y=0;y<h;y++){
      const fringe=y<pad*1.65 || y>h-pad*1.65;
      if(y<top || y>bottom || (fringe && (edge<.14||edge>.88)))continue;
      const pick=(y+.5)/cross;
      const over=(Math.floor(pick)+yarn)%2===1;
      const fill=Math.cos(2*Math.PI*(pick%1-.4));
      const texture=over||fringe ? .103*profile+.033*fill : .055*profile+.057*fill;
      const twist=Math.sin(phase*10+y*1.9/dpr)*.012 + Math.cos(y*1.36/dpr)*.012;
      const factor=1+tint+texture+twist;
      const glint=Math.max(0,(over?8:12)+texture*40);
      const i=(y*w+x)*4;
      for(let c=0;c<3;c++)data[i+c]=color[c]*factor+(1-color[c]/255)*glint;
      data[i+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  // A fine tie on either end of the sample.
  ctx.fillStyle='rgba(37,28,19,.18)';
  for(const y of [pad*1.8,h-pad*1.8])ctx.fillRect(0,y,w,dpr);
}

export function ruler(el,p,m,reps) {
  const actual=m.unit*reps/p.endsPerCm;
  const pixels=el.clientWidth;
  const maxLabels=Math.max(1,Math.floor(pixels/72));
  const groups=reps>1 && reps<=maxLabels ? reps : Math.max(1,Math.min(maxLabels,4));
  const label=widthText(actual);
  let html='';
  for(let n=0;n<=groups;n++){
    if(n>0 && n<groups && (label.length>6||actual<.01)) continue;
    const text=n===0?'0':n===groups?label+' cm':widthText(actual*n/groups);
    html+='<span style="left:'+100*n/groups+'%">'+text+'</span>';
  }
  el.innerHTML=html;
  el.style.setProperty('--tick',100/groups/10+'%');
}
export function indicate(el,p,m,reps,index){
  if(index<0||index>=p.stripes.length){el.replaceChildren();return}
  const size=p.stripes[index].ends/m.unit;
  const offset=m.positions[index]/m.unit;
  el.innerHTML=Array.from({length:Math.min(96,reps)},(_,i)=>'<span style="left:'+100*(i+offset)/reps+'%;width:'+100*size/reps+'%"></span>').join('');
}
