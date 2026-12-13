"use strict";
const green="#007e70",violet="#7452bd",orange="#c15a1c",muted="#879aa5";
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const safe=t=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const tickLabel=n=> Math.abs(n)>=100000 || (n!==0&&Math.abs(n)<0.001)?n.toExponential(1):fmt(n,6);
function stepSize(ideal) {
  const factor=10**Math.floor(Math.log10(ideal)) || 1;
  return ([1,2,2.5,5,10].find(k=>k>=ideal/factor-1e-10)||10)*factor;
}
function scaleRange(values,intervals){
  let low=Infinity,high=-Infinity;
  for(const v of values){if(Number.isFinite(v)){low=Math.min(low,v);high=Math.max(high,v)}}
  if(low===high){low-=Math.abs(low)*.1||.5;high+=Math.abs(high)*.1||.5}
  const size=stepSize((high-low)/intervals);
  const first=Math.floor(low/size+1e-10);
  const last=Math.ceil(high/size-1e-10);
  const ticks=[];
  for(let i=0;i<=last-first&&i<=40;i++)ticks.push((first+i)*size);
  return {low:first*size,high:last*size,ticks};
}
function makeScale(domain,start,end){
  return value=>start+(end-start)*(value-domain.low)/(domain.high-domain.low);
}
function chartData(state,fit){
  const raw=state.standards.map((r,i)=>({key:"standards",i,x:+r.concentration,y:+r.response,inc:r.included}));
  const unknowns=state.showUnknown?state.unknowns.map((r,i)=>({key:"unknowns",i,x:fit.results[i],y:+r.response,inc:true})).filter(d=>d.x!=null):[];
  return raw.concat(unknowns);
}
function chart(state,fit){
  const points=chartData(state,fit);
  const w=$("#fit").clientWidth, h=$("#fit").clientHeight;
  if(!w||!h)return;
  const xRange=scaleRange(points.map(d=>d.x),Math.min(8,Math.max(4,Math.floor(w/60))));
  const ys=points.map(d=>d.y);
  if(fit.line)ys.push(fit.line(xRange.low),fit.line(xRange.high));
  const yRange=scaleRange(ys,Math.min(8,Math.max(4,Math.floor(h/43))));
  const resStep=stepSize((fit.max||.02)/2);
  const errSize=resStep*Math.max(1,Math.ceil((fit.max||.02)/resStep-1e-10));
  const errs={low:-errSize,high:errSize,ticks:[-errSize,0,errSize]};
  const maxLabel=Math.max(...yRange.ticks.concat(errs.ticks).map(n=>tickLabel(n).length),4);
  const left=Math.max(w<430?38:48,maxLabel*6.5+15);
  const right=w-Math.max(w<430?21:29,6*tickLabel(xRange.high).length/2+9);
  const sx=makeScale(xRange,left,right);
  function draw(el,res){
    const height=el.clientHeight;
    if(!points.length||res&&!fit.line){
      el.innerHTML='<div class="block">'+(res?(points.length?fit.message:"擬合後顯示殘差"):"匯入標準品 CSV 開始分析")+'</div>';
      return;
    }
    const range=res?errs:yRange;
    const top=13,bottom=height-(w<420?44:49);
    const sy=makeScale(range,bottom,top);
    const path=(x1,y1,x2,y2,stroke,width=1,extra="")=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>';
    const text=(x,y,t,anchor="middle")=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+safe(t)+'</text>';
    let body="";
    xRange.ticks.forEach((v,i)=>{
      const x=sx(v);
      body+=path(x,top,x,bottom,"#e4ecf0");
      const space=(right-left)/(xRange.ticks.length-1);
      if(space>Math.max(23,tickLabel(v).length*7+7)||i%2===0) body+=text(x,bottom+19,tickLabel(v));
    });
    range.ticks.forEach(v=>{
      const y=sy(v);
      body+=path(left,y,right,y,res&&v===0?"#98aeb7":"#e4ecf0",res&&v===0?1.25:1);
      body+=text(left-10,y+4,tickLabel(v),"end");
    });
    body+=path(left,top,left,bottom,"#bccbd0");
    body+=path(left,bottom,right,bottom,"#bccbd0");
    body+=text((left+right)/2,height-10,"濃度 (mg/L)");
    if(!res&&fit.line){
      body+=path(sx(fit.low),sy(fit.line(fit.low)),sx(fit.high),sy(fit.line(fit.high)),green,2.4);
      for(const [a,b] of [[xRange.low,fit.low],[fit.high,xRange.high]]){
        if(a<b) body+=path(sx(a),sy(fit.line(a)),sx(b),sy(fit.line(b)),green,1.6,'stroke-dasharray="5 5" opacity=".6"');
      }
    }
    let dots="",stems="";
    const shown=res?points.filter(d=>d.inc&&d.key==="standards"):points;
    for(const d of shown){
      const {key,i,x,y,inc}=d;
      const row=state[key][i], sample=key==="unknowns";
      const xx=sx(x),yy=sy(res?fit.residuals[i]:y);
      const peak=!sample&&fit.peak===i;
      const color=!inc?muted:sample?violet:peak?orange:green;
      const attrs='data-kind="'+key+'" data-index="'+i+'"';
      const title=row.id+" "+row.label+"，"+display(x)+" mg/L，"+display(res?fit.residuals[i]:y)+" AU"+(sample?"":inc?"，點選排除":"，點選納入");
      if(res) stems+=path(xx,sy(0),xx,yy,color,2.4);
      dots+='<g class="point '+(sample?'sample':'standard')+'" '+attrs+' transform="translate('+xx+' '+yy+')" role="'+(sample?'img':'button')+'" aria-label="'+safe(title)+'" tabindex="0">';
      if(!res) stems+='<path class="guide" '+attrs+' transform="translate('+xx+' '+yy+')" d="M'+(left-xx)+' 0H0V'+(bottom-yy)+'" fill="none" stroke="'+color+'" stroke-dasharray="4 4" pointer-events="none"/>';
      dots+='<circle class="halo" r="13" fill="'+color+'" pointer-events="none"/>';
      if(sample){
        const overlap=points.some(p=>p.key==="standards" && Math.hypot(xx-sx(p.x),yy-sy(p.y))<10);
        dots+=overlap?'<path d="M0 -10L10 0 0 10 -10 0Z" fill="none" stroke="'+color+'" stroke-width="2.3"/>':'<path d="M0 -7.5L7.5 0 0 7.5 -7.5 0Z" fill="'+color+'" stroke="white" stroke-width="1.8"/>';
        if(!overlap)dots+='<circle r="10" fill="transparent"/>';
      } else {
        if(peak) dots+='<circle r="10" fill="'+color+'" opacity=".13"/>';
        dots+=inc?'<circle r="6.2" stroke="white" stroke-width="2" fill="'+color+'"/>':'<circle r="6" stroke="'+muted+'" stroke-width="1.7" fill="white"/><path d="m-3 3 6-6" stroke="'+muted+'" stroke-width="1.7"/>';
        dots+='<circle r="11" fill="transparent"/>';
      }
      dots+='</g>';
    }
    el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+height+'" viewBox="0 0 '+w+' '+height+'">'+body+stems+dots+'</svg>';
  }
  draw($("#fit"),false);
  draw($("#residual"),true);
}
function unselect(){
  all(".selected").forEach(n=>n.classList.remove("selected"));
  $("#tip").hidden=true;
}
function selectPoint(el,state,fit,tooltip=false){
  unselect();
  const {kind,index}=el.dataset;
  const row=state[kind][index];
  all('[data-kind="'+kind+'"][data-index="'+index+'"]').forEach(n=>n.classList.add("selected"));
  if(!tooltip)return;
  const sample=kind==="unknowns",x=sample?fit.results[index]:+row.concentration;
  const info=(key,value,unit)=>'<div><span>'+key+'</span><span>'+safe(value)+' '+unit+'</span></div>';
  const tip=$("#tip");
  tip.innerHTML='<strong>'+safe(row.id)+' · '+safe(row.label)+'</strong>'+info("濃度",display(x),"mg/L")+info("響應值",row.response,"AU")+
    (!sample&&fit.residuals[index]!=null?info("擬合值",display(fit.line(x)),"AU")+info("殘差",display(fit.residuals[index]),"AU"):"")+
    (sample?"":'<em>'+(row.included?"點選排除此標準品":"已排除 · 點選重新納入")+'</em>');
  tip.hidden=false;
  const box=el.getBoundingClientRect();
  const x0=box.left+box.width/2,y0=box.top+box.height/2;
  tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,x0+18+tip.offsetWidth>innerWidth?x0-tip.offsetWidth-18:x0+18))+"px";
  tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-6,y0-tip.offsetHeight/2))+"px";
}