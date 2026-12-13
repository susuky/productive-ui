'use strict';
const plot=el('plot');
const teal='#00786e',amber='#ba451c',violet='#6745bc',grey='#60777d';
function extent(values){
 return values.reduce(([low,high],v)=>[Math.min(low,v),Math.max(high,v)],[Infinity,-Infinity]);
}
function stride(range,count){
 const raw=range/Math.max(count,1),base=10**Math.floor(Math.log10(raw));
 if(!base)return 1;
 return ([1,2,2.5,4,5,10].find(v=>v*base>=raw*(1-1e-12))||10)*base;
}
function ticks(min,max,step){
 const from=Math.ceil(min/step-1e-12),to=Math.floor(max/step+1e-12);
 return Array.from({length:Math.max(0,Math.min(80,to-from+1))},(_,i)=>+((i+from)*step).toPrecision(13));
}
function drawPlot(){
 const W=plot.clientWidth,H=plot.clientHeight;
 if(!W||!H)return;
 if(!data.standards.length){
  plot.innerHTML='<div class="empty"><button class="mainbtn" data-action="import">'+icon('upload')+'匯入 CSV</button></div>';
  return;
 }
 const active=chosen(),std=data.selection.kind==='standards';
 const cx=std||!fit.slope?null:fit.inverse(active.response);
 const sample=Number.isFinite(cx);
 const font=parseFloat(getComputedStyle(plot).fontSize),lh=font*1.5;
 const label=n=>n===0?'0':Math.abs(n)>=1e5||Math.abs(n)<.0001?n.toExponential(2):String(+n.toPrecision(7));
 const xdata=data.standards.map(r=>+r.concentration);
 const ydata=data.standards.map(r=>+r.response);
 if(sample){xdata.push(cx);ydata.push(+active.response)}
 let [xMin,xMax]=extent(xdata);
 if(xMin===xMax){const p=Math.abs(xMax)*.1||1;xMax+=p;xMin-=p}
 if(!fit.error)ydata.push(fit.predict(xMin),fit.predict(xMax));
 let [lo,hi]=extent(ydata);
 if(hi===lo){const p=Math.abs(hi)*.1||1;lo-=p;hi+=p}
 if(lo>0&&lo<(hi-lo)*.45)lo=0;
 if(hi<0&&-hi<(hi-lo)*.45)hi=0;
 const bottom=H-2.85*lh;
 const top=lh*1.75,base=Math.min(top+(bottom-top)*.623,bottom-lh*2.15-font*2.95);
 const rTop=base+lh*2.15,rZero=(rTop+bottom)/2;
 const step=stride(hi-lo,Math.max(2,Math.min(6,Math.floor((base-top)/(1.95*font)))));
 let yMin=Math.floor(lo/step+1e-12)*step,yMax=Math.ceil(hi/step-1e-12)*step;
 if(yMax===yMin)yMax+=step;
 const yTicks=ticks(yMin,yMax,step);
 const maxRes=fit.extreme?Math.abs(fit.residual(fit.extreme)):0;
 const bound=maxRes?stride(maxRes,1):1;
 const resTicks=maxRes?[-bound,0,bound]:[0];
 const axisChars=Math.max(3,...[...yTicks,...resTicks].map(n=>label(n).length));
 const xChars=Math.max(2,label(xMin).length,label(xMax).length);
 const L=Math.min(W*.34,Math.max(font*(axisChars*.59+1.15),font*3.5));
 const R=W-Math.max(font*1.7,Math.min(.21*W,font*xChars*.32+5));
 const dx=stride(xMax-xMin,Math.min(8,Math.floor((R-L)/(font*Math.max(2.6,.62*xChars+1)))));
 const xTicks=ticks(xMin,xMax,dx);
 const X=t=>L+(t-xMin)/(xMax-xMin)*(R-L);
 const Y=v=>base-(v-yMin)/(yMax-yMin)*(base-top);
 const Z=v=>rZero-v/bound*(bottom-rTop)/2;
 let content='';
 function text(x,y,t,anchor='start',cls='',color='#526970'){
  content+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" dominant-baseline="middle" class="'+cls+'" fill="'+color+'">'+esc(t)+'</text>';
 }
 function line(x,y,a,b,color='#dce6e7',w=1,dash=''){
  content+='<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+color+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
 }
 function dot(x,y,r,c,stroke='none',width=0){
  content+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 }
 function caption(x,y,id,color){
  const short=id.length>10?id.slice(0,9)+'…':id,typelen=Array.from(short).reduce((n,l)=>n+(l.charCodeAt(0)>127?1:.61),0);
  const width=Math.min(W-8,font*(typelen+1.25)),height=1.65*font;
  let left=x>W*.58?x-width-font:x+font;
  left=Math.max(0,Math.min(W-width,left));
  const posY=Math.max(top-height*.55,Math.min(base-height*.45,y-height/2-font*.65));
  content+='<rect x="'+left+'" y="'+posY+'" width="'+width+'" height="'+height+'" rx="5" fill="#fff" stroke="'+color+'"/>';
  text(left+width/2,posY+height/2+.7,short,'middle','tagtext',color);
 }
 const selectedX=std?X(+active.concentration):sample?X(cx):null;
 const selectedColor=std?(!active.included?grey:active===fit.extreme?amber:teal):violet;
 const shade=selectedColor+'0d';
 if(std&&Number.isFinite(selectedX)){
  content+='<rect x="'+(selectedX-13)+'" y="'+(top-8)+'" width="26" height="'+(base-top+16)+'" rx="6" fill="'+shade+'"/>';
  content+='<rect x="'+(selectedX-13)+'" y="'+(rTop-7)+'" width="26" height="'+(bottom-rTop+14)+'" rx="6" fill="'+shade+'"/>';
 }
 for(const x of xTicks){
  line(X(x),top,X(x),base,'#dae4e6',1,'3 4');
  if(!fit.error)line(X(x),rTop,X(x),bottom,'#dae4e6',1,'3 4');
  text(X(x),bottom+lh*.99,label(x),'middle');
 }
 text((L+R)/2,H-lh*.36,'濃度 (mg/L)','middle','axis','#314d54');
 text(0,lh*.56,'反應值 (AU)','start','axis','#314d54');
 for(const y of yTicks){
  line(L,Y(y),R,Y(y));
  text(L-font*.92,Y(y),label(y),'end');
 }
 text(0,base+lh*1.2,'殘差 (AU)','start','axis','#314d54');
 if(!fit.error){
  for(const res of resTicks){
   line(L,Z(res),R,Z(res),res===0?'#8ca1a6':'#e2eaec',res===0?1.2:1,res===0?'':'3 4');
   text(L-font*.92,Z(res),label(res),'end');
  }
  const minX=fit.min,maxX=fit.max;
  line(X(minX),Y(fit.predict(minX)),X(maxX),Y(fit.predict(maxX)),teal,2.5);
  if(minX>xMin)line(X(xMin),Y(fit.predict(xMin)),X(minX),Y(fit.predict(minX)),teal,2,'5 5');
  if(maxX<xMax)line(X(maxX),Y(fit.predict(maxX)),X(maxX),Y(fit.predict(maxX)),teal,2,'5 5');
 }else text((L+R)/2,rZero,'尚無擬合結果','middle');
 const marks=[];
 for(const [i,r] of data.standards.entries()){
  const x=X(+r.concentration),y=Y(+r.response),sel=r===active;
  const color=!r.included?grey:r===fit.extreme?amber:teal;
  const name=r.id+' · '+r.label+' · '+r.concentration+' mg/L · '+r.response+' AU';
  if(!fit.error&&r.included){
   const resid=fit.residual(r),z=Z(resid);
   line(x,y,x,Y(fit.predict(+r.concentration)),color,sel?2.5:1.8,'3 3');
   line(x,rZero,x,z,color,sel?3.5:2.5);
   if(sel)dot(x,z,10,color+'26');
   dot(x,z,sel?5.6:4.6,color,'#fff',1.35);
   marks.push({x,y:z,i,label:name+' · 殘差 '+measure(resid,true)+' AU'});
  }
  if(sel)dot(x,y,13,color+'25');
  if(r.included){
   dot(x,y,sel?7.4:6.2,color,'white',2);
  }else{
   dot(x,y,7,'white');
   line(x-4.5,y-4.5,x+4.5,y+4.5,grey,2.5);
   line(x-4.5,y+4.5,x+4.5,y-4.5,grey,2.5);
  }
  marks.push({x,y,i,label:name});
 }
 if(std)caption(selectedX,Y(+active.response),active.id,selectedColor);
 if(sample){
  const x=X(cx),y=Y(+active.response);
  line(L,y,x,y,violet,1.8,'4 4');line(x,y,x,base,violet,1.8,'4 4');
  content+='<path d="M'+x+' '+(y-7)+' l7 7 -7 7 -7 -7Z" fill="'+violet+'" stroke="white" stroke-width="1.8"/>';
  caption(x,y,active.id,violet);
 }
 for(const m of marks){
  content+='<circle class="hit" cx="'+m.x+'" cy="'+m.y+'" data-point="'+m.i+'" r="13" fill="transparent"><title>'+esc(m.label)+'</title></circle>';
 }
 plot.innerHTML='<svg width="'+W+'" height="'+H+'" role="img" aria-label="標準品濃度與反應值的線性擬合圖，以及共用濃度軸的殘差圖。點選標準品或下方資料列以查看量測值。">'+content+'</svg>';
}
plot.addEventListener('click',e=>{
 const point=e.target.closest('[data-point]');
 if(point)choose('standards',data.standards[point.dataset.point].id);
});
init();
new ResizeObserver(drawPlot).observe(plot);
