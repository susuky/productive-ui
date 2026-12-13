'use strict';
const SVG = 'http://www.w3.org/2000/svg';
function add(parent, tag, attrs, content) {
  const element = document.createElementNS(SVG,tag);
  for (const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  if (content !== undefined) element.textContent = content;
  parent.append(element);
  return element;
}
function graph(element) {
  const w = element.clientWidth, h = element.clientHeight;
  element.replaceChildren();
  const svg = add(element,'svg',{viewBox:'0 0 '+w+' '+h,role:'group','aria-label':element.getAttribute('aria-label')});
  const line = (x1,y1,x2,y2,stroke='#e5eaf2',width=1,dash='')=>add(svg,'line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash});
  const label = (x,y,text,anchor='middle',name=false)=>add(svg,'text',{x,y,'text-anchor':anchor,class:name?'axis-name':'axis'},text);
  return {svg,w,h,line,label};
}
function extent(values) {
  let low=Infinity, high=-Infinity;
  for (const v of values) {
    if (v<low) low=v;
    if (v>high) high=v;
  }
  if (low===Infinity) return [0,1];
  return [low,high];
}
function niceStep(value) {
  const power=10**Math.floor(Math.log10(value));
  const m=value/power;
  return (m<1.4?1:m<2.9?2:m<3.7?2.5:m<7?5:10)*power;
}
function axis(values, count) {
  let [lo,hi] = extent(values);
  if (lo===hi) {
    const gap = Math.abs(lo)*.1 || 1;
    lo -= gap;
    hi += gap;
  }
  if (lo>0 && lo < (hi-lo)*.18) lo=0;
  if (hi<0 && -hi < (hi-lo)*.18) hi=0;
  const step = niceStep((hi-lo)/count);
  const start = Math.floor(lo/step+1e-10), end=Math.ceil(hi/step-1e-10);
  const ticks = [];
  for (let i=0;i<=end-start && i<24;i++) ticks.push((start+i)*step);
  return {min:start*step, max:end*step, ticks, step};
}
function tick(value,step) {
  if (!value) return '0';
  if (Math.abs(value)>=1e5 || Math.abs(value)<.001) return Number(value.toPrecision(4)).toExponential();
  const places=Math.max(0,Math.min(9,1-Math.floor(Math.log10(step))));
  return String(Number(value.toFixed(places)));
}
function mark(svg,kind,index,x,y,color,excluded=false,residual=false,overlap=false) {
  const row=(kind==='s'?state.standards:state.unknowns)[index];
  const g=add(svg,'g',{
    transform:'translate('+x+' '+y+')',class:'point','data-group':kind,'data-index':index,
    tabindex:residual?-1:0,role:'button','aria-label':kind==='s' ?
      (excluded?'納入':'排除')+'標準品 '+row.id+' '+row.label :
      '查看未知樣本 '+row.id+' '+row.label
  });
  add(g,'circle',{r:12,class:'halo'});
  if(!overlap) add(g,'circle',{r:10,fill:'transparent'});
  if (kind==='s') {
    add(g,'circle',{r:residual?5:6,fill:excluded?'#fff':color,stroke:excluded?'#97a3b8':'white','stroke-width':excluded?2.3:1.8});
    if (excluded) add(g,'path',{d:'M-3.7 3.7l7.4 -7.4',stroke:'#97a3b8','stroke-width':1.7});
  } else if (overlap) {
    add(g,'path',{d:'M0 -11 11 0 0 11 -11 0Z',fill:'none',stroke:color,'stroke-width':2.1});
  } else {
    add(g,'path',{d:'M0 -8.5 8.5 0 0 8.5 -8.5 0Z',fill:color,stroke:'white','stroke-width':1.6});
  }
}
function draw() {
  const a=graph(byId('curve')), b=graph(byId('residual'));
  if (a.w<45 || a.h<30) return;
  const compact=a.w<420;
  const standards=state.standards, fit=analysis;
  const xs=standards.map(row=>+row.concentration);
  const shown=state.showUnknowns && fit.invertible?fit.results.filter(Number.isFinite):[];
  const domain=axis([...xs,...shown],compact?4:6);
  const yValues=standards.map(r=>+r.response);
  if (state.showUnknowns && fit.invertible) for (const row of state.unknowns) yValues.push(+row.response);
  if (fit.valid) yValues.push(fit.line(domain.min),fit.line(domain.max));
  const range=axis(yValues,Math.max(3,Math.min(7,Math.round((a.h-40)/50))));
  const errors=fit.residuals.filter(v=>v!==null).map(v=>Math.abs(v));
  const largest=extent(errors)[1];
  const cap=fit.valid && largest>noise ? niceStep(largest) : .1;
  const yLimit=cap<largest && fit.valid ? cap*2 : cap;
  const residualRange={min:-yLimit,max:yLimit,ticks:[-yLimit,0,yLimit],step:yLimit};
  const maxWidth=Math.max(...[...range.ticks.map(v=>tick(v,range.step)),...residualRange.ticks.map(v=>tick(v,yLimit))].map(t=>t.length));
  const left=(compact?27:37)+maxWidth*(compact?5.5:6.7);
  const right=a.w-Math.max(compact?13:20,tick(domain.max,domain.step).length*3.5+3);
  const x=v=>left+(v-domain.min)/(domain.max-domain.min)*(right-left);
  function grid(graph,yAxis,residual) {
    const top=residual?15:19, bottom=graph.h-(residual?42:28);
    const y=v=>bottom-(v-yAxis.min)/(yAxis.max-yAxis.min)*(bottom-top);
    for (const v of domain.ticks) {
      graph.line(x(v),top,x(v),bottom,'#edf0f6');
      graph.label(x(v),bottom+18,tick(v,domain.step));
    }
    for (const v of yAxis.ticks) {
      const zero=residual && !v;
      graph.line(left,y(v),right,y(v),zero?'#8798b1':'#e4eaf3',zero?1.25:1,zero?'5 4':'');
      graph.label(left-9,y(v)+4,tick(v,yAxis.step),'end');
    }
    const name=residual?'殘差 (AU)':'響應 (AU)';
    const center=(top+bottom)/2;
    const labelX=compact?10:14;
    graph.label(labelX,center,name,'middle',true).setAttribute('transform','rotate(-90 '+labelX+' '+center+')');
    if (residual) graph.label((left+right)/2,graph.h-4,'濃度 (mg/L)','middle',true);
    return y;
  }
  const y=grid(a,range,false), yr=grid(b,residualRange,true);
  if (fit.valid) {
    const [min,max]=extent(standards.filter(r=>r.included).map(r=>+r.concentration));
    const segment=(from,to,dashed)=>a.line(x(from),y(fit.line(from)),x(to),y(fit.line(to)),dashed?'#88a7ef':'#3866df',dashed?2:2.6,dashed?'6 5':'');
    if (domain.min<min) segment(domain.min,min,true);
    segment(min,max,false);
    if (domain.max>max) segment(max,domain.max,true);
    for (const [index,row] of standards.entries()) {
      if (!row.included) continue;
      const px=x(+row.concentration);
      const d=fit.residuals[index];
      const color=Math.abs(d)<=noise?'#687fa5':d>0?'#119476':'#ca5c47';
      a.line(px,y(+row.response),px,y(fit.line(+row.concentration)),'#91a4c7',1.5,'3 3');
      b.line(px,yr(0),px,yr(d),color,2.5);
      mark(b.svg,'s',index,px,yr(d),color,false,true);
    }
  }
  const position=(x,y)=>x.toFixed(1)+','+y.toFixed(1);
  const positions=new Set();
  for (const [index,r] of standards.entries()) {
    const sx=x(+r.concentration),sy=y(+r.response);
    positions.add(position(sx,sy));
    mark(a.svg,'s',index,sx,sy,'#2752da',!r.included);
  }
  if (state.showUnknowns && fit.invertible) {
    for (const [index,r] of state.unknowns.entries()) {
      if (!Number.isFinite(fit.results[index])) continue;
      const ux=x(fit.results[index]),uy=y(+r.response);
      mark(a.svg,'u',index,ux,uy,'#e18122',false,false,positions.has(position(ux,uy)));
    }
  }
}
function highlight(group,index) {
  for (const el of document.querySelectorAll('.active')) el.classList.remove('active');
  if (group) for (const el of document.querySelectorAll('[data-group="'+group+'"][data-index="'+index+'"]')) el.classList.add('active');
}
function pointInfo(p,event) {
  const kind=p.dataset.group, i=Number(p.dataset.index);
  const row=kind==='s'?state.standards[i]:state.unknowns[i];
  highlight(kind,i);
  const tooltip=byId('tooltip');
  const lines=[row.id+'  '+row.label];
  const c=kind==='s'?row.concentration:format(analysis.results[i],9);
  lines.push('濃度 '+c+' mg/L   響應 '+row.response+' AU');
  if (kind==='s') {
    if (row.included && analysis.valid) {
      lines.push('擬合值 '+format(analysis.line(+row.concentration),8)+' AU');
      lines.push('殘差 '+deviation(analysis.residuals[i],8)+' AU');
    }
    lines.push(row.included?'點選排除這筆標準品':'點選重新納入');
  }
  tooltip.textContent=lines.join('\n');
  tooltip.hidden=false;
  const rect=p.getBoundingClientRect();
  const px=event.clientX??rect.left, py=event.clientY??rect.top;
  const w=tooltip.offsetWidth, h=tooltip.offsetHeight;
  tooltip.style.left=Math.max(8,px+w+20>byId('chart').getBoundingClientRect().right ? px-w-14 : px+14)+'px';
  tooltip.style.top=Math.max(8,Math.min(py+10,innerHeight-h-12))+'px';
}
function clearHover() {
  byId('tooltip').hidden=true;
  highlight();
}
function enableChart() {
  const chart=byId('chart');
  for(const type of ['pointerover','focusin']) chart.addEventListener(type,e=>{
    const p=e.target.closest('.point');
    if(p) pointInfo(p,e);
  });
  for(const type of ['pointerout','focusout']) chart.addEventListener(type,e=>{
    if(e.target.closest('.point') && e.target.closest('.point')!==e.relatedTarget?.closest?.('.point')) clearHover();
  });
  function choose(event) {
    const p=event.target.closest('.point');
    if (!p) return;
    const i=Number(p.dataset.index), group=p.dataset.group;
    clearHover();
    if (group==='s') {
      toggle(i);
      if (event.type==='keydown') byId('curve').querySelector('[data-group="s"][data-index="'+i+'"]')?.focus();
    } else byId('u').rows[i]?.querySelector('input')?.focus();
  }
  chart.addEventListener('click',choose);
  chart.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' ') {
      event.preventDefault();
      choose(event);
    }
  });
  new ResizeObserver(draw).observe(chart);
  window.addEventListener('scroll',clearHover,{passive:true});
}
