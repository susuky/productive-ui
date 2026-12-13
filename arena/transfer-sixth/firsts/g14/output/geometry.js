// Geometry stays in unrounded A4 millimetres. Editor marks are a separate SVG group.
const canvas = $('#canvas'), main = $('main'), mobile = matchMedia('(max-width:720px)');
const eps=1e-7;
let zoom=1, scale=1, panX=0, panY=0, hand=false, currentAlerts, pageMemory=new Map();
let dirty=false, storedProject, canResume=true, selectedIndex=0;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const dot=([x,y],[u,v])=>x*u+y*v;
const polygon=box=>[0,1,3,2].map(i=>box.corners[i]);
const span=(box,axis)=>{
  const values=box.corners.map(c=>dot(c,axis));
  return [Math.min(...values),Math.max(...values)];
};
function inspect(){
  const boxes=sheet.stickers.map(bounds);
  const alerts=boxes.map(b=>({
    edges:b.corners.some(([x,y])=>x<5-eps || x>205+eps || y<5-eps || y>292+eps),
    others:[]
  }));
  boxes.forEach((box,i)=>{
    for(let j=0;j<i;j++) if(intersects(box,boxes[j])){
      alerts[i].others.push(j);
      alerts[j].others.push(i);
    }
  });
  return {boxes,alerts};
}
const flagged=a=>a.edges || a.others.length>0;
function clipped(a,b){
  let points=polygon(a);
  for(const axis of b.axes){
    const [lo,hi]=span(b,axis);
    for(const [bound,sign] of [[lo,1],[hi,-1]]){
      const next=[];
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length];
        const dp=(dot(p,axis)-bound)*sign,dq=(dot(q,axis)-bound)*sign;
        if(dp>=0)next.push(p);
        if((dp>=0)!==(dq>=0))next.push(p.map((v,k)=>v+(q[k]-v)*dp/(dp-dq)));
      });
      points=next;
    }
  }
  return points;
}
function separation(a,b){
  let d=Infinity;
  for(const [p,q] of [[polygon(a),polygon(b)],[polygon(b),polygon(a)]])
    for(const [x,y] of p)q.forEach(([u,v],i)=>{
      const dx=q[(i+1)%4][0]-u,dy=q[(i+1)%4][1]-v;
      const r=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy),0,1);
      d=Math.min(d,Math.hypot(x-u-r*dx,y-v-r*dy));
    });
  return d;
}

// A shortest legal move ends on a contact line, or at the intersection of two.
// Contacts include the safe inset and projections of both stickers' local axes.
function nearestClear(){
  const {boxes}=currentAlerts, a=boxes[selectedIndex];
  const [l,r]=span(a,[1,0]), [t,b]=span(a,[0,1]);
  const lines=[[1,0,5-l],[1,0,205-r],[0,1,5-t],[0,1,292-b]];
  const others=[];
  boxes.forEach((box,i)=>{
    if(i===selectedIndex)return;
    others.push([...a.axes,...box.axes].map(axis=>{
      const [low,high]=span(a,axis), [min,max]=span(box,axis);
      lines.push([...axis,min-high],[...axis,max-low]);
      return [axis,min-high,max-low];
    }));
  });
  let best=Infinity, move;
  function consider(x,y){
    const d=x*x+y*y;
    if(d>=best || l+x<5-eps || r+x>205+eps || t+y<5-eps || b+y>292+eps)return;
    if(others.some(axes=>axes.every(([[u,v],min,max])=>{
      const shift=x*u+y*v; return shift>min+eps && shift<max-eps;
    })))return;
    best=d;move=[x,y];
  }
  lines.forEach(([x,y,d],i)=>{
    consider(x*d,y*d);
    for(let j=0;j<i;j++){
      const [u,v,e]=lines[j],det=x*v-y*u;
      if(Math.abs(det)>1e-12)consider((d*v-e*y)/det,(x*e-u*d)/det);
    }
  });
  if(!move)return notify('No room at this size. Reduce the width or height.');
  change({x:+(item.x+move[0]).toFixed(9),y:+(item.y+move[1]).toFixed(9)},'Move clear');
  reveal();
}
function labelOf(s){return s.text||'Untitled'}
function detailOf(s){return s.date||s.width+' × '+s.height+' mm'}
function identity(s,i){return '#'+(i+1)+' '+labelOf(s)+(s.date?' · '+s.date:'')}
function describe(a){
  return [a.edges?'Outside the 5 mm safe area.':'',...a.others.map(j=>'Overlaps '+identity(sheet.stickers[j],j)+'.')].filter(Boolean).join(' ');
}
function el(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function icon(d){
  const n=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  n.append(svg('path',{d}));return n;
}
function chip(s){
  const n=svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  n.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));return n;
}
function makeCopy(s,i,selected=false){
  const title=el('span',labelOf(s)),copy=el('div',undefined,'copy');
  if(selected){
    const number=el('b','#'+(i+1));number.id='number';title.prepend(number);
  }
  copy.append(title,el('span',detailOf(s),'detail'));
  return copy;
}
function draw(){
  if(!sheet||!scale)return;
  const {boxes,alerts}=currentAlerts;
  const layer=svg('g'), guides=svg('g',{'pointer-events':'none','aria-hidden':'true',fill:'none'});
  const pattern=svg('pattern',{id:'collision',width:7/scale,height:7/scale,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});
  pattern.append(svg('rect',{width:7/scale,height:7/scale,fill:'#fff',opacity:.50}),
    svg('rect',{width:3/scale,height:7/scale,fill:'#cf2a11',opacity:.86}));
  const defs=svg('defs');defs.append(pattern);
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8995ab','stroke-width':1/scale,'stroke-dasharray':3/scale+' '+2/scale}));
  sheet.stickers.forEach((s,i)=>{
    const art=artwork(s);
    art.setAttribute('data-id',s.id);art.setAttribute('role','img');
    art.setAttribute('aria-label',identity(s,i)+' '+describe(alerts[i]));
    layer.append(art);
    for(const j of alerts[i].others)if(j<i){
      const points=clipped(boxes[i],boxes[j]);
      guides.append(svg('polygon',{points:points.map(p=>p.join(',')).join(' '),fill:'url(#collision)',stroke:'#ce3711','stroke-width':1/scale}));
    }
    if(flagged(alerts[i])){
      const edge={transform:transform(s),width:s.width,height:s.height,stroke:'#ce3513','stroke-width':2/scale,'stroke-dasharray':4/scale+' '+2/scale};
      guides.append(svg('rect',{...edge,stroke:'white','stroke-width':3/scale}),svg('rect',edge));
    }
  });
  const pad=2.5/scale;
  const frame={transform:transform(item),x:-pad,y:-pad,width:item.width+2*pad,height:item.height+2*pad,rx:3/scale};
  guides.append(svg('rect',{...frame,stroke:'white','stroke-width':4/scale}),
    svg('rect',{...frame,stroke:'#253bd6','stroke-width':2/scale}));
  const [x,y]=boxes[selectedIndex].corners.reduce((p,q)=>p[1]+p[0]*.4<q[1]+q[0]*.4?p:q);
  const num='#'+(selectedIndex+1), w=num.length*7+8;
  const bx=clamp(x*scale-4,1,210*scale-w-1),by=clamp(y*scale-17,1,297*scale-19);
  const badge=svg('g',{transform:'translate('+bx/scale+' '+by/scale+') scale('+1/scale+')'});
  badge.append(svg('rect',{width:w,height:17,rx:4,fill:'#253bd6',stroke:'#fff','stroke-width':1}),
    svg('text',{x:w/2,y:12,'text-anchor':'middle',fill:'white','font-size':12,'font-weight':700,'font-family':'Arial, sans-serif'},num));
  if(boxes[selectedIndex].corners.some(([u,v])=>u>=0&&u<=210&&v>=0&&v<=297))guides.append(badge);
  paper.replaceChildren(defs,layer,guides);
}
