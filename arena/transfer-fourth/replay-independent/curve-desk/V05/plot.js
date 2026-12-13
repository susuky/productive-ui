'use strict';
const curve=$('#curve'),residualPlot=$('#deviations'),tip=$('#tooltip');
const colors={ink:'#455f73',measured:'#009786',line:'#294d80',muted:'#758c9c',grid:'#dde7ed'};
function extent(values) {
 let min=Infinity,max=-Infinity;
 for(const value of values){min=Math.min(min,value);max=Math.max(max,value)}
 return [min,max];
}
function stepFor(span,count){
 if(span<=0||!Number.isFinite(span))return 1;
 const raw=span/count,scale=10**Math.floor(Math.log10(raw));
 const k=raw/scale;
 return (k<=1?1:k<=2?2:k<=2.5?2.5:k<=4?4:k<=5?5:10)*scale;
}
function ticks(lo,hi,n,round=false){
 if(lo===hi){const margin=Math.abs(lo)*.1||1;lo-=margin;hi+=margin}
 let step=stepFor(hi-lo,n);
 if(!Number.isFinite(step)||!step)return {lo,hi,values:[lo,hi]};
 if(round){lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step}
 const values=[];
 const start=Math.ceil(lo/step-1e-10);
 for(let i=0;i<30;i++){
   const t=Number(((start+i)*step).toPrecision(14));
   if(t>hi+Math.abs(step)*1e-8)break;
   values.push(t);
 }
 return {lo,hi,values};
}
function tickText(value) {
 if(Math.abs(value)>=100000||value!==0&&Math.abs(value)<.0001)return value.toExponential(1).replace('e+','e');
 return nice(value,6);
}
function line(x,y,x2,y2,stroke=colors.grid,width=1,style='') {
 return '<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="'+width+'" '+style+'/>';
}
function label(x,y,str,anchor='middle',attrs='') {
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" '+attrs+'>'+esc(str)+'</text>';
}
function circle(x,y,r,fill,attr=''){
 return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+attr+'/>';
}
function point(i,row,x,y,small,labelPos){
 const included=row.included,title=row.id+' '+row.label+'，'+row.concentration+' mg/L，'+row.response+' AU'+
   (fit.valid&&included?'，殘差 '+signedResidual(fit.residual(row))+' AU':'')+'。點選'+(included?'排除':'納回');
 const color=included?colors.measured:colors.muted;
 let html='<g class="point" tabindex="0" data-idx="'+i+'" role="button" aria-pressed="'+included+'" aria-label="'+esc(title)+'">';
 html+=circle(x,y,14,'transparent')+circle(x,y,12,included?'#9ce3d477':'#a4b3be66','class="halo"');
 if(included)html+=circle(x,y,small?5.5:6.6,color,'stroke="white" stroke-width="2"');
 else html+=circle(x,y,8,'white')+line(x-4.8,y-4.8,x+4.8,y+4.8,color,2.5)+line(x+4.8,y-4.8,x-4.8,y+4.8,color,2.5);
 if(labelPos)html+=label(x,labelPos,row.id,'middle','class="ptname" fill="'+(included?'#355971':colors.muted)+'" stroke="#fff" stroke-width="4" paint-order="stroke"');
 return html+'</g>';
}
function draw(){
 tip.hidden=true;
 const rows=project.standards;
 if(!rows.length){
   curve.innerHTML='<div class="chartnote"><button class="primary" onclick="document.querySelector(\'#stdfile\').click()">'+icon('up')+'匯入標準品 CSV</button></div>';
   residualPlot.innerHTML='<div class="chartnote">納入標準品後顯示殘差</div>';
   return;
 }
 const w=curve.clientWidth,h=curve.clientHeight,bh=residualPlot.clientHeight;
 if(!w||!h||!bh)return;
 let [lo,hi]=extent(rows.map(r=>Number(r.concentration)));
 const xAxis=ticks(lo,hi,Math.max(3,Math.min(9,Math.floor((w-50)/69))));
 const ys=rows.map(r=>Number(r.response));
 if(fit.valid)ys.push(fit.predict(lo),fit.predict(hi));
 const [bottom,top]=extent(ys);
 const yAxis=ticks(bottom>=0 && bottom<(top-bottom)*.4?0:bottom,top,Math.max(3,Math.min(7,Math.floor((h-35)/44))),true);
 const maxResidual=fit.valid?rows.reduce((m,r)=>r.included?Math.max(m,Math.abs(fit.residual(r))):m,0):0;
 const zero=fit.valid&&maxResidual<=fit.tolerance;
 const maxR=zero ? .01 : stepFor(maxResidual,1);
 const resTicks=[-maxR,0,maxR];
 const chars=[...yAxis.values,...resTicks].map(t=>tickText(t).length);
 const left=Math.max(w<420?40:48,Math.max(...chars)*7.4+12);
 const right=w-Math.max(18,Math.max(...xAxis.values.map(t=>tickText(t).length),2)*3.8+6);
 const yMin=18,yMax=h-29,xPad=Math.min(18,(right-left)*.05);
 const mapX=v=>left+xPad+(v-xAxis.lo)/(xAxis.hi-xAxis.lo)*(right-left-2*xPad);
 const mapY=v=>yMax-(v-yAxis.lo)/(yAxis.hi-yAxis.lo)*(yMax-yMin);
 const mapR=v=>14+(maxR-v)/(2*maxR)*(bh-41);
 const dash='stroke-dasharray="3 4"';
 function frame(height,vertical,toY,low,high,isResidual){
   let html='<svg viewBox="0 0 '+w+' '+height+'" role="group" aria-label="'+(isResidual?'響應殘差圖':'實測響應與擬合線')+'" font-family="var(--mono)" font-size="'+(w<405?11.5:12.5)+'" fill="'+colors.ink+'">';
   vertical.forEach(value=>{
     const y=toY(value);
     html+=line(left,y,right,y,isResidual&&value===0?'#7992a5':colors.grid,isResidual&&value===0?1.4:1);
     html+=label(left-9,y+4,(isResidual&&value>0?'+':'')+tickText(value),'end');
   });
   xAxis.values.forEach(value=>{
     const x=mapX(value);
     html+=line(x,low,x,high,'#e2e9ee',1,dash)+label(x,high+20,tickText(value));
   });
   return html;
 }
 let html=frame(h,yAxis.values,mapY,yMin,yMax,false);
 let below=fit.valid?frame(bh,resTicks,mapR,14,bh-27,true):'';
 if(fit.valid) {
   const segment=(a,b,outside)=>line(mapX(a),mapY(fit.predict(a)),mapX(b),mapY(fit.predict(b)),colors.line,outside?1.7:2.6,outside?'stroke-dasharray="5 5" opacity=".65"':'stroke-linecap="round"');
   if(lo<fit.min)html+=segment(lo,fit.min,true);
   html+=segment(fit.min,fit.max,false);
   if(hi>fit.max)html+=segment(fit.max,hi,true);
   rows.forEach(r=>{
     if(!r.included)return;
     const x=mapX(+r.concentration),d=fit.residual(r);
     html+=line(x,mapY(+r.response),x,mapY(fit.predict(r.concentration)),'#55b2a6',1.4,'stroke-dasharray="3 3"');
     below+=line(x,mapR(0),x,mapR(zero?0:d),'#56b9ad',2.7);
   });
 }
 const labelled=[];
 rows.forEach((r,i)=>{
   const x=mapX(+r.concentration),y=mapY(+r.response);
   const delta=fit.valid?fit.residual(r):0;
   let labelY=delta>=0?y-13:y+22;
   if(labelY<10)labelY=y+22;
   if(labelY>yMax+2)labelY=y-13;
   const wide=r.id.length>Math.min(8,(right-left)/(rows.length*8));
   if(wide||rows.length>12||labelled.some(([u,v])=>Math.abs(u-x)<40&&Math.abs(v-labelY)<14))labelY=0;
   else labelled.push([x,labelY]);
   html+=point(i,r,x,y,false,labelY);
   if(fit.valid&&r.included)below+=point(i,r,x,mapR(zero?0:delta),true,0);
 });
 curve.innerHTML=html+'</svg>';
 residualPlot.innerHTML=fit.valid?below+'</svg>':'<div class="chartnote">擬合完成後顯示殘差</div>';
}
function highlight(index,on){
 $$('#standards tr[data-i="'+index+'"],.point[data-idx="'+index+'"]').forEach(el=>el.classList.toggle('lit',on));
}
function hoverPoint(el,on){
 const i=Number(el.dataset.idx),r=project.standards[i];
 highlight(i,on);
 tip.hidden=!on;
 if(!on)return;
 tip.innerHTML='<strong>'+esc(r.id)+'　'+esc(r.label)+'</strong>濃度 '+esc(r.concentration)+' mg/L　響應 '+esc(r.response)+' AU'+
   (r.included&&fit.valid?'<br>擬合 '+nice(fit.predict(r.concentration))+' AU<br>殘差 '+signedResidual(fit.residual(r))+' AU':'')+
   '<br>點選'+(r.included?'排除':'納回');
 const dot=el.querySelector('circle').getBoundingClientRect(),panel=$('.plot').getBoundingClientRect();
 const x=dot.x+dot.width/2-panel.x,y=dot.y+dot.height/2-panel.y;
 tip.style.left=Math.min(panel.width-tip.offsetWidth-8,Math.max(8,x-tip.offsetWidth/2))+'px';
 tip.style.top=(y>tip.offsetHeight+28?y-tip.offsetHeight-18:y+18)+'px';
}
for(const area of [curve,residualPlot]){
 function target(e){return e.target.closest('.point')}
 area.addEventListener('click',e=>{
   const el=target(e);
   if(!el)return;
   const i=Number(el.dataset.idx);
   highlight(i,false);
   includePoint(i,!project.standards[i].included,e.detail===0?'curve':'');
 });
 area.addEventListener('keydown',e=>{
   const el=target(e);
   if(!el)return;
   if(e.key==='Enter'||e.key===' '){
     e.preventDefault();
     el.dispatchEvent(new MouseEvent('click',{bubbles:true}));
   }
 });
 for(const name of ['pointerover','pointerout','focusin','focusout']){
   area.addEventListener(name,e=>{
     const el=target(e);
     if(!el||el.contains(e.relatedTarget))return;
     hoverPoint(el,name==='pointerover'||name==='focusin');
   });
 }
}
for(const name of ['pointerover','pointerout','focusin','focusout']){
 $('#standards tbody').addEventListener(name,e=>{
   const row=e.target.closest('tr');
   if(!row||row.contains(e.relatedTarget))return;
   highlight(row.dataset.i,name==='pointerover'||name==='focusin');
 });
}
start();
const resizeObserver=new ResizeObserver(()=>draw());
resizeObserver.observe(curve);
resizeObserver.observe(residualPlot);
