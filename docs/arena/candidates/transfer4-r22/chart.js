"use strict";
function number(x,places=6) {
  if(x==null || !Number.isFinite(x))return '—';
  if(x!==0 && (Math.abs(x)<10**-places || Math.abs(x)>=1e7))return x.toExponential(4);
  return String(+x.toFixed(places));
}
function signed(x,places=4) {
  const n=Math.abs(x)<1e-13?0:x;
  return (n>0?'+':n<0?'−':'')+number(Math.abs(n),places);
}
function extent(values) {
  let min=0,max=0;
  for(const n of values){if(n<min)min=n;if(n>max)max=n}
  if(min===max)max=1;
  return [min,max];
}
function makeAxis([a,b],capacity,exactEnds=false){
  const rough=(b-a)/Math.max(2,capacity);
  const unit=10**Math.floor(Math.log10(rough));
  const step=unit*([1,2,2.5,5,10].find(c=>c*unit>=rough)||10);
  const start=exactEnds?a:Math.floor(a/step)*step,end=exactEnds?b:Math.ceil(b/step)*step;
  const ticks=[];
  for(let i=Math.ceil(start/step),k=0;k<=capacity+2 && i*step<=end+step*1e-8;i++,k++)ticks.push(i*step);
  if(exactEnds && ticks.length && end-ticks.at(-1)>step*.72)ticks.push(end);
  return {start,end,ticks};
}
function drawChart(node,rows,fit,current,isStd) {
  if(!rows.length){
    node.innerHTML='<div class="empty"><h2>建立校正曲線</h2><p>匯入標準品的濃度與反應值</p><button class="primary" data-action="import">匯入 CSV</button></div>';
    return;
  }
  const w=node.clientWidth,h=node.clientHeight;
  if(!w || !h)return;
  const scale=Math.max(1,parseFloat(getComputedStyle(node).fontSize)/15);
  const inverse=(!isStd && current && fit.slope)?fit.invert(current):null;
  const X=makeAxis(extent(rows.map(r=>+r.concentration).concat(Number.isFinite(inverse)?[inverse]:[])),Math.max(2,Math.round((w-45)/(55*scale))),true);
  const ys=rows.map(r=>+r.response);
  if(inverse!==null)ys.push(+current.response);
  if(fit.predict)ys.push(fit.predict(X.start),fit.predict(X.end));
  const Y=makeAxis(extent(ys),h/scale<310?3:h/scale<410?4:5);
  let largest=fit.largest?Math.abs(fit.residual(fit.largest)):0;
  if(largest<1e-13)largest=0;
  const maximum=largest===0?1:makeAxis([0,largest],2).end;
  const labels=[...Y.ticks.map(v=>number(v)),largest?'−'+number(maximum):'0'];
  const left=Math.max(47,Math.max(...labels.map(s=>s.length))*7.8*scale+14);
  const right=w-Math.max(22,number(X.end).length*4*scale+8);
  const top=(h/scale>350?33:28)*scale,base=h-46*scale;
  const span=Math.max(22,Math.min(66*scale,(h-97*scale)*.148));
  const mid=base-span,low=mid-span-(h/scale>=350?47:36)*scale;
  const cx=v=>left+(v-X.start)/(X.end-X.start)*(right-left);
  const cy=v=>low-(v-Y.start)/(Y.end-Y.start)*(low-top);
  const cr=r=>mid-(largest?fit.residual(r)/maximum:0)*span;
  const line=(x,y,a,b,color='var(--grid)',width=1,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
  const label=(x,y,t,anchor='start',cls='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+t+'</text>';
  const circle=(x,y,r,fill,stroke='none',size=0,attr='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+size+'" '+attr+'/>';
  const choice=isStd?current:null;
  const selectedX=choice?cx(+choice.concentration):inverse!==null?cx(inverse):null;
  const grid='#e1e7ef',zero='#899aaf',blue='#16385f',gold='var(--orangeMark)';
  let out=label(7,15*scale,'反應值 (AU)','start','axis');
  if(scale<1.3 && rows.length>1 && rows.length<=Math.floor((w-45)/35)+1){
    const coords=[...new Set(rows.map(r=>+r.concentration))].sort((a,b)=>a-b);
    if(coords[0]===X.start && coords.at(-1)===X.end && coords.every((v,i)=>!i||cx(v)-cx(coords[i-1])>Math.max(33,number(v).length*8)))X.ticks=coords;
  }
  for(const x of X.ticks){
    out+=line(cx(x),top,cx(x),low,grid)+line(cx(x),mid-span,cx(x),base,grid);
    out+=label(cx(x),base+18*scale,number(x),'middle');
  }
  for(const y of Y.ticks){
    out+=line(left,cy(y),right,cy(y),y?grid:zero);
    out+=label(left-9,cy(y)+4,number(y),'end');
  }
  if(selectedX!==null)out+=line(selectedX,top,selectedX,base,'#dc9150',1.45,'4 4');
  out+=label((right+left)/2,h-4,'濃度 (mg/L)','middle','axis');
  out+=label(7,low+(h/scale>=350?27:18)*scale,'殘差 (AU)','start','axis');
  out+=line(left,mid,right,mid,zero,1.25)+label(left-9,mid+4,'0','end');
  if(largest)for(const i of [-1,1]){
    out+=line(left,mid-i*span,right,mid-i*span,grid,1,'3 3');
    out+=label(left-9,mid-i*span+4,(i>0?'+':'−')+number(maximum),'end');
  }
  if(fit.predict){
    let x1=Infinity,x2=-Infinity;
    rows.forEach(r=>{if(r.included){x1=Math.min(x1,+r.concentration);x2=Math.max(x2,+r.concentration)}});
    const segment=(a,b,dash)=>line(cx(a),cy(fit.predict(a)),cx(b),cy(fit.predict(b)),'var(--fit)',2.75,dash);
    out+=segment(x1,x2,'')+segment(X.start,x1,'6 5')+segment(x2,X.end,'6 5');
  }
  let front='';
  for(let i=0;i<rows.length;i++){
    const r=rows[i],selected=choice===r;
    const x=cx(+r.concentration),y=cy(+r.response);
    const color=selected?gold:blue;
    const halo=(xx,yy)=>circle(xx,yy,12,'#fbe0bb99',gold,1.5);
    let marks='<g data-point="'+i+'">';
    if(fit.predict && r.included){
      const ry=cr(r);
      marks+=line(x,y,x,cy(fit.predict(+r.concentration)),selected?gold:'#6d819f',selected?2.5:1.6);
      marks+=line(x,mid,x,ry,selected?gold:'#3969ca',w<400?6:9);
      marks+=circle(x,ry,selected?5:3.8,selected?gold:'#3969ca');
      marks+=circle(x,ry,15,'transparent');
      if(selected&&w/scale>195){
        const spaceRight=right-x>80;
        marks+=label(x+(spaceRight?12:-12),ry+4,signed(fit.residual(r)),spaceRight?'start':'end','value');
      }
    }
    if(selected)marks+=halo(x,y);
    if(r.included)marks+=circle(x,y,selected?7.5:6.4,color,'white',2,'class="tip"');
    else marks+=line(x-5,y-5,x+5,y+5,'#576576',3)+line(x+5,y-5,x-5,y+5,'#576576',3);
    if(selected&&w/scale>195){
      const spaceRight=right-x>92;
      marks+=label(x+(spaceRight?15:-15),y-(y<top+22||!spaceRight&&fit.slope<0?-5:10),number(+r.response),spaceRight?'start':'end','value');
    }
    marks+=circle(x,y,16,'transparent')+'</g>';
    if(selected)front=marks;else out+=marks;
  }
  if(inverse!==null && Number.isFinite(inverse)){
    const x=cx(inverse),y=cy(+current.response);
    out+=line(left,y,x,y,gold,1.5,'4 4')+circle(x,y,9,'white',gold,2.5)+circle(x,y,4,gold);
    if(w/scale>195)out+=label(x+(right-x>100?12:-12),y>top+20?y-12:y+24,number(inverse),right-x>100?'start':'end','value');
  }
  node.innerHTML='<svg width="'+w+'" height="'+h+'" aria-hidden="true">'+out+front+'</svg>';
}
