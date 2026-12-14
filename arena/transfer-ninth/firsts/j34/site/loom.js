// A plain-weave swatch: the longitudinal yarns alternate over and under a fine weft.
export function geometry(p,m,single) {
  const repeats=single?1:p.repeat;
  let cursor=0;
  const bands=p.stripes.map(s=>{
    const start=cursor;
    cursor+=s.ends/m.cycle;
    return {start,stop:cursor,share:s.ends/m.cycle};
  });
  function hit(x) {
    const phase=x*repeats%1;
    const index=bands.findIndex(b=>phase<b.stop);
    return index<0?bands.length-1:index;
  }
  return {bands,repeats,hit};
}

export function weave(canvas,p,m,single,cones) {
  const {width,height}=canvas.getBoundingClientRect();
  if (!width || !height) return;
  const ctx=canvas.getContext('2d'), scale=2;
  const w=canvas.width=Math.round(width*scale), h=canvas.height=Math.round(height*scale);
  const {repeats,hit}=geometry(p,m,single);
  const rgb=p.stripes.map(s=>cones.get(s.yarn).hex.slice(1).match(/../g).map(t=>parseInt(t,16)));
  const pitch=Math.max(2.6,w/(m.cycle*repeats));
  const thread=pitch>14?pitch/Math.ceil(pitch/10):pitch, weft=thread*.8;
  const pixels=ctx.createImageData(w,h),data=pixels.data;
  const rows=Array.from({length:h},(_,y)=>{
    const fy=(y+.5)/weft;
    return [Math.floor(fy),Math.sin((fy%1)*Math.PI),Math.random()*8-4];
  });
  const edge=Math.min(10,.045*h);
  for(let x=0;x<w;x++){
    const u=(x+.5)/thread, ix=Math.floor(u),f=u%1;
    const face=Math.sin(f*Math.PI),spin=Math.cos(f*Math.PI*2);
    const [r,g,b]=rgb[hit((x+.5)/w)];
    const coarse=Math.sin(ix*12.4)*.026 + Math.random()*.035-.017;
    const end=Math.round(edge*(.24+.38*(1+Math.sin(ix*9.2))));
    const tail=h-Math.round(edge*(.24+.38*(1+Math.cos(ix*17.8))));
    for(let y=end;y<tail;y++) {
      const [iy,cross,fuzz]=rows[y];
      const above=(ix+iy)%2 || y<edge*1.5 || y>h-edge*1.5;
      const t=(above?face:cross)*.24+(above?cross:face)*.09;
      const v=.78+t+coarse;
      const shine=above?Math.max(0,face+spin*.22-.52)*36:-4;
      const light=shine+fuzz+(Math.random()-.5)*23;
      const i=(y*w+x)*4;
      data[i]=r*v+light;
      data[i+1]=g*v+light;
      data[i+2]=b*v+light;
      data[i+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
}
