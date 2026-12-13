import {display,esc,signed} from './model.js';

const blue='#245bdb', orange='#df741d', faded='#798ba5', grid='#e2e9f4';
const at = n => Number(n.toFixed(2));
function scale(min,max,requested) {
  if(max===min){const margin=Math.abs(min)*.1||1;max+=margin; min-=margin;}
  const step=(max-min)/requested;
  const unit=10**Math.floor(Math.log10(step));
  const interval=([1,2,2.5,5,10].find(k=>k*unit>=step-.00001*step)||10)*unit;
  const ticks=[];
  const start=Math.ceil(min/interval-1e-8);
  for(let j=0;j<30;j++){
    const v=(start+j)*interval;
    if(v>max+1e-8*interval)break;
    ticks.push(v);
  }
  return {min,max,ticks};
}
function tickText(v,range){
  if(!v)return '0';
  if(Math.abs(v)>=1e6 || Math.abs(v)<.0001) return v.toExponential(2).replace(/\.?0+e/,'e');
  return display(v,Math.max(7,Math.min(14,Math.ceil(Math.log10(Math.abs(v)/(range.max-range.min)))+3)));
}
const path=(x1,y1,x2,y2,color,width=1,dash='')=>
  '<line x1="'+at(x1)+'" y1="'+at(y1)+'" x2="'+at(x2)+'" y2="'+at(y2)+'" stroke="'+color+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const label=(x,y,t,anchor='middle',cls='')=>
  '<text x="'+at(x)+'" y="'+at(y)+'" text-anchor="'+anchor+'" class="'+cls+'">'+esc(t)+'</text>';
const circle=(x,y,r,c,attrs='')=>'<circle cx="'+at(x)+'" cy="'+at(y)+'" r="'+r+'" fill="'+c+'" '+attrs+'/>';
const axis=(a,b,range)=>v=>a+((v-range.min)/(range.max-range.min))*(b-a);

export function draw(standards,fit){
  const graph=document.getElementById('curve'), errors=document.getElementById('residual');
  if (!standards.length || !graph.clientWidth)return;
  const width=graph.clientWidth, compact=width<405;
  let min=Infinity,max=-Infinity,lo=Infinity,hi=-Infinity;
  for(const r of standards){
    min=Math.min(min,+r.concentration);max=Math.max(max,+r.concentration);
    lo=Math.min(lo,+r.response);hi=Math.max(hi,+r.response);
  }
  const xs=scale(min,max,Math.max(3,Math.min(9,Math.max(5,Math.floor(width/70)))));
  if(fit.hasLine){
    lo=Math.min(lo,fit.predict(fit.minX),fit.predict(fit.maxX));
    hi=Math.max(hi,fit.predict(fit.minX),fit.predict(fit.maxX));
  }
  const spread=hi-lo||Math.abs(hi)*.1||1;
  const ys=scale(Math.min(lo,lo>=0 && lo<spread*.2?0:lo-spread*.06),hi+spread*.065,6);
  const maxResid=fit.maxIndex>=0?fit.max:0;
  const power=maxResid?10**Math.floor(Math.log10(maxResid)):1;
  const bound=maxResid?Math.ceil(maxResid/power*2)/2*power:0;
  const rs=bound?{min:-bound*1.15,max:bound*1.15,ticks:[-bound,0,bound]}:{min:-1,max:1,ticks:[0]};
  const longest=Math.max(...ys.ticks.map(t=>tickText(t,ys).length),...rs.ticks.map(t=>tickText(t,rs).length));
  const left=Math.min(width*.28,Math.max(compact?39:44,12+longest*(compact?6:7))), right=width-(compact?15:21);
  const X=axis(left,right,xs);
  const pointsVisible=standards.length<=Math.floor((right-left)/40);
  function paint(target,residual){
    const height=target.clientHeight;
    const top=residual?14:15, bottom=height-(residual?45:32);
    const yrange=residual?rs:ys;
    const Y=axis(bottom,top,yrange);
    let svg='<svg width="100%" height="100%" viewBox="0 0 '+width+' '+height+'" role="group" aria-label="'+(residual?'殘差圖':'校正曲線圖')+'">';
    if(residual && !fit.hasLine){
      target.innerHTML=svg+label(width/2,height/2,'完成擬合後顯示殘差')+'</svg>';return;
    }
    let lastX=-Infinity;
    for(const t of xs.ticks){
      const x=X(t);
      const text=tickText(t,xs);
      const half=text.length*(compact?3.1:3.6);
      if(x-half<lastX+5)continue;
      svg+=path(x,top,x,bottom,grid,1,'3 4');
      svg+=label(Math.min(width-half-2,x),bottom+20,text);
      lastX=x+half;
    }
    for(const t of yrange.ticks){
      const y=Y(t);
      svg+=path(left,y,right,y,t===0?'#a5b5ce':grid,t===0?1.2:1);
      svg+=label(left-10,y+4,tickText(t,yrange),'end');
    }
    if(residual)svg+=label((left+right)/2,height-3,'濃度 (mg/L)','middle','axis-title');
    if(!residual && fit.hasLine){
      svg+=path(X(fit.minX),Y(fit.predict(fit.minX)),X(fit.maxX),Y(fit.predict(fit.maxX)),blue,2.6);
    }
    const texts=[];
    let marks='';
    standards.forEach((row,i)=>{
      if(residual&&!row.included)return;
      const x=at(X(Number(row.concentration))), y=at(Y(residual?fit.residuals[i]:Number(row.response)));
      const peak=fit.maxIndex===i;
      const color=row.included?(peak?orange:blue):faded;
      const status=row.included?'排除':'恢復';
      const coords='濃度 '+row.concentration+' mg/L，響應 '+row.response+' AU';
      const aria=status+' '+row.id+' '+row.label+'，'+(residual?'殘差 '+signed(fit.residuals[i],fit)+' AU':coords);
      if(residual)svg+=path(x,Y(0),x,y,color,2.3);
      else if(fit.hasLine && row.included)svg+=path(x,y,x,Y(fit.predict(+row.concentration)),peak?orange:'#8ea9e6',1.6,'3 3');
      marks+='<g class="mark" data-point="'+i+'" role="button" tabindex="0" aria-label="'+esc(aria)+'" aria-pressed="'+row.included+'">';
      marks+=circle(x,y,14,color,'class="halo"');
      if(row.included){
        marks+=circle(x,y,residual?5.6:6.4,color,'stroke="white" stroke-width="2"');
        if(peak)marks+=circle(x,y,residual?8:9,'none','stroke="'+orange+'" stroke-width="1.25" opacity=".7"');
      }else {
        marks+=circle(x,y,8,'white')+path(x-5,y-5,x+5,y+5,color,2.3)+path(x-5,y+5,x+5,y-5,color,2.3);
      }
      marks+=circle(x,y,13,'transparent');
      if(!residual&&pointsVisible&&row.id.length<=9){
        const high=y<top+20;
        const low=y>bottom-25;
        const dy=high?4:(!low&&fit.residuals[i]<0?22:-14);
        const half=row.id.length*3.9;
        const tx=Math.min(width-half-3,Math.max(left+half,high?(x>width/2?x-16-half:x+16+half):x));
        const ty=dy+y;
        if(!texts.some(t=>Math.abs(t.tx-tx)<half+t.half+4 && Math.abs(t.ty-ty)<15)){
          marks+=label(tx,ty,row.id,'middle','point-id'+(peak?' peak-label':''));
          texts.push({tx,ty,half});
        }
      }
      marks+='</g>';
    });
    target.innerHTML=svg+marks+'</svg>';
  }
  paint(graph,false);
  paint(errors,true);
}
