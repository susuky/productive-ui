'use strict';
const color={line:'#3869dc',std:'#305ede',unk:'#029c88',peak:'#ed8b2b',light:'#e0e6ee',axis:'#aab7c7',muted:'#637087',dark:'#28364e',excluded:'#94a2b5'};
let formula='', plotWidth=0, plotHeight=0;
function showMetrics(){
  formula='';
  const hasLine=!!fit.fitted;
  if(hasLine){
    const intercept=Math.abs(fit.intercept)<=fit.noise?0:fit.intercept;
    formula=`y = ${fmt(fit.slope)}x ${intercept<0?'−':'+'} ${fmt(Math.abs(intercept))}`;
  }
  $('metrics').innerHTML=`<div class="formula" title="響應值 = 斜率 × 濃度 + 截距"><span>擬合方程式</span><strong>${formula||'—'}</strong></div>
   <div title="決定係數"><span>R²</span><strong>${Number.isFinite(fit.r2)?fit.r2.toFixed(5):'—'}</strong></div>
   <div title="均方根誤差（AU）"><span>RMSE <small>AU</small></span><strong>${hasLine?fit.rmse<=fit.noise?'0':fmt(fit.rmse,5):'—'}</strong></div>
   ${fit.error?`<p>${fit.error}</p>`:''}`;
  if(hasLine)$('metrics').querySelector('.formula').title='斜率 '+fit.slope+'，截距 '+fit.intercept;
  $('saveChart').disabled=!project.standards.length;
}
function extent(values){
  let lo=Infinity,hi=-Infinity;
  for(const n of values){if(Number.isFinite(n)){lo=Math.min(lo,n);hi=Math.max(hi,n);}}
  if(!Number.isFinite(lo))return [0,1];
  if(lo===hi){const d=Math.abs(lo)*0.1||1;return [lo-d,hi+d];}
  return [lo,hi];
}
function ticks([lo,hi],count){
  const raw=(hi-lo)/count, base=10**Math.floor(Math.log10(raw));
  const step=[1,2,2.5,5,10].reduce((a,b)=>Math.abs(Math.log(a*base/raw))<Math.abs(Math.log(b*base/raw))?a:b)*base;
  const vals=[];
  const first=Math.ceil(lo/step-1e-8);
  for(let i=0;i<count*2+1;i++){
    const value=(first+i)*step;
    if(value>hi+step*1e-8)break;
    vals.push(+value.toPrecision(13));
  }
  return {vals,step};
}
function drawChart(){
  const graph=$('graph'),area=$('plot'), w=area.clientWidth,h=area.clientHeight;
  if(!w||!h)return;
  plotWidth=w;plotHeight=h;
  const tiny=w<490;
  const standards=project.standards;
  const xs=standards.map(p=>+p.concentration);
  const ys=standards.map(p=>+p.response);
  for(let i=0;i<results.length;i++){
    if(Number.isFinite(results[i])){
      xs.push(results[i]);ys.push(+project.unknowns[i].response);
    }
  }
  let [x0,x1]=extent(xs);
  if(fit.fitted)ys.push(fit.fitted(x0),fit.fitted(x1));
  let [y0,y1]=extent(ys);
  if(y0>0&&y0<.3*(y1-y0))y0=0;
  if(y1<0&&-y1<.3*(y1-y0))y1=0;
  const xt=ticks([x0,x1],Math.min(10,Math.max(4,Math.floor(w/88))));
  const yt=ticks([y0,y1],Math.min(8,Math.max(4,Math.floor(h/77))));
  const low=Math.floor(y0/yt.step+1e-8)*yt.step,high=Math.ceil(y1/yt.step-1e-8)*yt.step;
  if(low<y0-yt.step*1e-8)yt.vals.unshift(+low.toPrecision(13));
  if(high>y1+yt.step*1e-8)yt.vals.push(+high.toPrecision(13));
  const maxResid=fit.peak>=0?Math.abs(fit.residuals[fit.peak]):0;
  const rStep=maxResid?ticks([0,maxResid],2).step:0;
  const rSize=rStep?Math.ceil(maxResid/rStep)*rStep:1;
  const rTicks=maxResid?[-rSize,0,rSize]:[0];
  const num=n=>fmt(n,7);
  const labelSize=Math.max(...yt.vals.concat(rTicks).map(n=>num(n).length),4);
  const left=Math.min(90,Math.max(46,labelSize*7.1+12)),right=w-(tiny?12:18);
  const top=tiny?54:43,bottom=h-54;
  const split=top+(bottom-top)*.64, rTop=split+52;
  const x=x=>left+10+(x-x0)/(x1-x0)*(right-left-20);
  const y=y=>split-9-(y-low)/(high-low)*(split-top-18);
  const ry=d=>(bottom+rTop)/2-d/rSize*((bottom-rTop)/2-7);
  let svg='';
  const line=(a,b,c,d,stroke,width=1,dash='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${stroke}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  const label=(px,py,text,anchor='start',colorVal=color.muted,size=12,weight=400)=>`<text x="${px}" y="${py}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="${colorVal}">${escapeHTML(text)}</text>`;
  const legend=[];
  if(fit.fitted)legend.push(['line','擬合線',color.line]);
  legend.push(['circle','標準品',color.std]);
  if(results.some(Number.isFinite))legend.push(['diamond','未知樣本',color.unk]);
  if(standards.some(p=>!p.included))legend.push(['x','已排除',color.excluded]);
  svg+=label(1,tiny?38:25,'響應值 (AU)','start',color.dark,13,600);
  let next=right;
  for(const [type,caption,c] of legend.reverse()){
    const cy=tiny?10:20;
    svg+=label(next,cy+4,caption,'end',color.muted,tiny?11:12,500);
    const cx=next-caption.length*(tiny?11:12)-11;
    if(type==='line')svg+=line(cx-9,cy,cx+9,cy,c,2.5);
    if(type==='circle')svg+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="${c}"/>`;
    if(type==='diamond')svg+=`<path transform="translate(${cx} ${cy})" d="M0 -5.5L5.5 0 0 5.5 -5.5 0Z" fill="${c}"/>`;
    if(type==='x')svg+=line(cx-4,cy-4,cx+4,cy+4,c,2)+line(cx-4,cy+4,cx+4,cy-4,c,2);
    next=cx-(tiny?16:25);
  }
  svg+=label(1,split+34,'殘差 (AU)','start',color.dark,13,600);
  if(maxResid>0){
    const caption='最大絕對殘差';
    svg+=label(right,split+34,caption,'end',color.muted,12);
    svg+=`<circle cx="${right-83}" cy="${split+30}" r="4.5" fill="${color.peak}"/>`;
  }
  svg+=label((left+right)/2,h-6,'濃度 (mg/L)','middle',color.dark,13,600);
  for(const n of xt.vals){
    const px=x(n);
    svg+=line(px,top,px,split,color.light,1,'3 4')+line(px,rTop,px,bottom,color.light,1,'3 4');
    svg+=label(px,bottom+19,num(n),'middle');
  }
  for(const n of yt.vals){
    svg+=line(left,y(n),right,y(n),color.light,1,'3 4');
    svg+=label(left-10,y(n)+4,num(n),'end');
  }
  for(const n of rTicks){
    svg+=line(left,ry(n),right,ry(n),n===0?color.axis:color.light,1,n===0?'':'3 4');
    svg+=label(left-10,ry(n)+4,num(n),'end');
  }
  svg+=line(left,top,left,split,color.axis)+line(left,split,right,split,color.axis);
  svg+=line(left,rTop,left,bottom,color.axis)+line(left,bottom,right,bottom,color.axis);
  if(fit.fitted){
    const segment=(a,b,dash)=>line(x(a),y(fit.fitted(a)),x(b),y(fit.fitted(b)),color.line,2.5,dash);
    svg+=segment(x0,fit.xmin,'5 5')+segment(fit.xmin,fit.xmax)+segment(fit.xmax,x1,'5 5');
  }
  function plotPoint(px,py,i,part){
    const standard=part!=='unknown', kind=standard?'standards':'unknowns', row=project[kind][i], excluded=standard&&!row.included, peak=standard&&fit.peak===i;
    const c=excluded?color.excluded:!standard?color.unk:peak?color.peak:color.std;
    const overlap=!standard&&standards.some(p=>Math.hypot(px-x(+p.concentration),py-y(+p.response))<5);
    const shape=excluded?'<path d="M-5-5L5 5M-5 5L5-5" stroke-width="2.6" stroke-linecap="round" stroke="currentColor"/>':
      overlap?'<path d="M0 -11L11 0 0 11 -11 0Z" fill="currentColor" stroke="white" stroke-width="1"/>':
      !standard?'<path d="M0 -8L8 0 0 8 -8 0Z" fill="currentColor" stroke="white" stroke-width="1.8"/>':
      `<circle r="${part==='residual'?5.4:6.3}" fill="currentColor" stroke="white" stroke-width="2"/>`;
    const aria=(standard?excluded?'納入 ':'排除 ':'查看樣本 ')+row.id;
    return `<g color="${c}" data-point="${kind}-${i}" data-kind="${kind}" data-i="${i}" data-part="${part}" role="button" aria-label="${escapeHTML(aria)}" tabindex="0" transform="translate(${px} ${py})">
      <circle r="12" fill="currentColor" opacity="${peak ? .14 : 0}"/>${shape}</g>`;
  }
  results.forEach((v,i)=>{if(Number.isFinite(v))svg+=plotPoint(x(v),y(+project.unknowns[i].response),i,'unknown');});
  standards.forEach((p,i)=>{
    const px=x(+p.concentration);
    svg+=plotPoint(px,y(+p.response),i,'standard');
    const d=fit.residuals?.[i];
    if(Number.isFinite(d)){
      const py=ry(Math.abs(d)<=fit.noise?0:d);
      svg+=line(px,ry(0),px,py,fit.peak===i?color.peak:color.std,2.5);
      svg+=plotPoint(px,py,i,'residual');
    }
  });
  graph.setAttribute('viewBox',`0 0 ${w} ${h}`);
  graph.setAttribute('font-family','Arial, sans-serif');
  graph.innerHTML=svg;
  $('tip').hidden=true;
}
function activatePoint(g){
  const {kind,i}=g.dataset;
  if(kind==='standards')toggle(+i);
  else{
    if(document.body.classList.contains('expanded'))expandChart();
    $('unknowns').querySelector(`[data-index="${i}"] input`).focus();
  }
}
function showTooltip(g,on){
  const {kind,i}=g.dataset,row=project[kind][i],standard=kind==='standards';
  const tip=$('tip');
  showRow(kind,i,on);
  tip.hidden=!on;
  if(!on)return;
  const d=fit.residuals?.[i],conc=standard?row.concentration:fmt(results[i],7);
  tip.innerHTML=`<b>${escapeHTML(row.id)}　${escapeHTML(row.label)}</b>
    <div>濃度 ${conc} mg/L</div>
    <div>實測 ${row.response} AU</div>
    ${standard&&Number.isFinite(d)?`<div>擬合 ${fmt(fit.fitted(+row.concentration),8)} AU</div>`:''}
    ${standard&&Number.isFinite(d)?`<div>殘差 ${Math.abs(d)<=fit.noise?0:signed(d,7)} AU</div>`:''}
    <span>${standard?row.included?'點一下排除此標準品':'點一下重新納入':'點一下編輯樣本'}</span>`;
  const rect=g.getBoundingClientRect(),root=$('plot').getBoundingClientRect();
  const px=rect.left-root.left+12,py=rect.top-root.top+12;
  tip.style.left=Math.max(0,Math.min(px-65,root.width-tip.offsetWidth))+'px';
  tip.style.top=(py>tip.offsetHeight+14?py-tip.offsetHeight-13:py+13)+'px';
}
for(const event of ['mouseover','mouseout','focusin','focusout','click','keydown']){
  document.getElementById('graph').addEventListener(event,e=>{
    const g=e.target.closest('[data-point]');
    if(!g)return;
    if(event==='click'||event==='keydown'&&['Enter',' '].includes(e.key)){
      e.preventDefault();activatePoint(g);
    }else if(event!=='keydown'&&!g.contains(e.relatedTarget))showTooltip(g,event==='mouseover'||event==='focusin');
  });
}
function exportGraph(){
  const info=fit.fitted?`${formula}    R² ${fmt(fit.r2,6)}    RMSE ${fit.rmse<=fit.noise?'0':fmt(fit.rmse,6)} AU`:fit.error;
  const width=Math.max(plotWidth+40,520);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${plotHeight+92}" font-family="Arial, sans-serif"><rect fill="white" width="100%" height="100%"/>
  <text x="21" y="32" font-size="19" font-weight="bold" fill="${color.dark}">${escapeHTML(project.name)} · 校正曲線</text>
  <text x="21" y="57" font-size="14" fill="${color.line}">${escapeHTML(info)}</text>
  <g transform="translate(${(width-plotWidth)/2} 72)">${$('graph').innerHTML}</g></svg>`;
  download('calibration.svg',svg,'image/svg+xml');
}
