'use strict';
function axis(lo,hi,count){
  if(hi===lo){lo-=1;hi+=1}
  const raw=(hi-lo)/count,k=10**Math.floor(Math.log10(raw));
  const step=[1,2,2.5,5,10].find(v=>k*v>=raw*.99999)*k;
  const ticks=[];
  for(let i=0;i<40;i++){
    let v=(Math.ceil(lo/step-1e-10)+i)*step;
    if(v>hi+step*1e-9)break;
    ticks.push(+v.toPrecision(12));
  }
  return ticks;
}
function paint(){
  const host=$('#chart'), rec=selected(), set=state.standards;
  const side=state.active?.kind, isU=side==='unknowns';
  const accent=isU?'#4f57bc':rec&&!rec.included?'#657683':'#bc5211';
  if(!set.length){
    host.innerHTML='<div class="blank"><div>'+icon('chart')+'<h3>建立校正曲線</h3><p>匯入標準品與未知樣本的 CSV 檔。</p><button class="primary" data-action="import">'+icon('folder')+'匯入量測資料</button>'+(state.unknowns.length?'':'<button class="textButton" data-action="demo">載入示範資料</button>')+'</div></div>';
    host.removeAttribute('role');
    return;
  }
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  const font=parseFloat(getComputedStyle(host).fontSize),small=w<410;
  let xlo=Infinity,xhi=-Infinity,ylo=Infinity,yhi=-Infinity,dev=0;
  function include(x,y){xlo=Math.min(xlo,x);xhi=Math.max(xhi,x);ylo=Math.min(ylo,y);yhi=Math.max(yhi,y)}
  for(const r of set){
    include(+r.concentration,+r.response);
    if(r.included&&!fit.error)dev=Math.max(dev,Math.abs(fit.residual(r)));
  }
  const selectedX=isU?fit.inverse?.(+rec.response):+(rec?.concentration);
  const valid=Number.isFinite(selectedX);
  if(isU&&valid)include(selectedX,+rec.response);
  if(!fit.error){include(xlo,fit.predict(xlo));include(xhi,fit.predict(xhi))}
  if(xlo===xhi){xhi+=1;xlo-=1}
  if(ylo===yhi){yhi+=1;ylo-=1}
  if(ylo>0&&ylo<.3*(yhi-ylo))ylo=0;
  if(dev<1e-14*Math.max(Math.abs(yhi),Math.abs(ylo)))dev=0;
  const unit=dev?10**Math.floor(Math.log10(dev)):1;
  const rmax=dev?Math.ceil(dev/unit)*unit:0;
  const top=2.4*font,bottom=h-4.2*font,zero=bottom-Math.max(33,h*.105);
  const resH=bottom-zero,base=zero-resH-3.1*font;
  const yticks=axis(ylo,yhi,Math.max(2,Math.min(6,(base-top)/(2.5*font))));
  const tick=v=>Number(v.toPrecision(8)).toString().replace('e+','e').replace('-','−');
  const longest=Math.max(...yticks.map(t=>tick(t).length),rmax?tick(-rmax).length:1);
  const left=Math.min(w*.37,Math.max(font*3.4,longest*font*.59+14)),right=w-font*1.4;
  const xticks=axis(xlo,xhi,Math.max(2,Math.min(8,(right-left)/(font*3.1))));
  const X=x=>left+(x-xlo)/(xhi-xlo)*(right-left);
  const Y=y=>base-6-(y-ylo)/(yhi-ylo)*(base-top-10);
  const R=r=>rmax?zero-fit.residual(r)/rmax*resH:zero;
  const text=(x,y,t,align='start',color='#526772',weight=450)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" dominant-baseline="central" fill="'+color+'" font-weight="'+weight+'">'+esc(t)+'</text>';
  const line=(x,y,x2,y2,c='#dce6e8',sw=1,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'" />';
  const dot=(x,y,r,c,edge='none',sw=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+sw+'"/>';
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" style="font-size:'+font+'px" aria-hidden="true">';
  if(valid)svg+='<rect x="'+(X(selectedX)-12)+'" y="'+top+'" width="24" height="'+(bottom-top+7)+'" fill="'+accent+'" opacity=".055" rx="5"/>';
  for(const x of xticks){
    svg+=line(X(x),top,X(x),base,'#e2ebeb',1,'3 4')+line(X(x),zero-resH-3,X(x),bottom+5,'#e2ebeb',1,'3 4');
    svg+=text(X(x),bottom+font*1.65,tick(x),X(x)+tick(x).length*font*.32>w?'end':'middle');
  }
  for(const y of yticks)svg+=line(left-6,Y(y),right+6,Y(y))+text(left-13,Y(y),tick(y),'end');
  svg+=text(5,font,'響應 (AU)','start','#354e58',600);
  svg+=text(5,base+1.45*font,'殘差 (AU)','start','#354e58',600);
  svg+=text((left+right)/2,h-font*.78,'濃度 (mg/L)','middle','#354e58',600);
  svg+=line(left-6,zero,right+6,zero,'#7f939c',1.2)+text(left-13,zero,0,'end');
  if(rmax)for(const sign of [-1,1]){
    const yy=zero-sign*resH;
    svg+=line(left-6,yy,right+6,yy,'#dfe8ea',1,'3 3')+text(left-13,yy,tick(sign*rmax),'end');
  }
  if(!fit.error){
    svg+=line(left,Y(fit.predict(xlo)),right,Y(fit.predict(xhi)),'#008675',2.7);
    for(const r of set){
      if(!r.included)continue;
      const x=X(+r.concentration),y=Y(+r.response),v=R(r);
      const c=rec===r?accent:'#498088';
      svg+=line(x,y,x,Y(fit.predict(+r.concentration)),c,rec===r?2:1.4,'3 2');
      svg+=line(x,zero,x,v,c,rec===r?3.5:2.5);
    }
  }
  let activeMark='',marks='';
  for(const [i,r] of set.entries()){
    const x=X(+r.concentration),y=Y(+r.response),active=r===rec;
    const c=active?accent:'#006c66',title=r.id+' '+r.label+' • '+r.response+' AU';
    let part='<g data-mark="'+i+'"><title>'+esc(title)+'</title>';
    if(active)part+=dot(x,y,13,c+'23');
    if(!r.included)part+=dot(x,y,8,'#fff')+line(x-4,y-4,x+4,y+4,'#677782',2.5)+line(x-4,y+4,x+4,y-4,'#677782',2.5);
    else {
      part+=dot(x,y,active?7:6,c,'white',2.3);
      if(!fit.error)part+=dot(x,R(r),active?5.8:4.7,active?c:'#498088','#fff',1.3)+dot(x,R(r),19,'transparent');
    }
    part+=dot(x,y,19,'transparent')+'</g>';
    if(active)activeMark=part;else marks+=part;
  }
  svg+=marks+activeMark;
  if(valid){
    const x=X(selectedX),y=Y(+rec.response);
    if(isU)svg+=line(left-4,y,x,y,accent,1.6,'5 4')+line(x,y,x,base,accent,1.6,'5 4')+dot(x,y,14,accent+'24')+'<rect x="'+(x-6)+'" y="'+(y-6)+'" width="12" height="12" rx="1" transform="rotate(45 '+x+' '+y+')" fill="'+accent+'" stroke="#fff" stroke-width="2"/>';
    const flip=x>(left+right)/2,align=flip?'end':'start',lx=x+(flip?-14:14);
    if(rec.id.length<=Math.max(4,w/(font*5)))svg+=text(lx,Math.max(top-3,y-font*.75),rec.id,align,accent,700);
    if(!isU&&rec.included&&!fit.error){
      const label=signed(fit.residual(rec),4);
      svg+=text(lx,Math.min(bottom+4,Math.max(zero-resH-3,R(rec)+(R(rec)>zero?-.7:.7)*font)),label,align,accent,700);
    }
  }
  if(fit.error)svg+=text((left+right)/2,zero-1.2*font,'尚無擬合值','middle');
  host.setAttribute('role','img');
  host.setAttribute('aria-label','響應與殘差對濃度，'+fit.n+' 筆納入。可於標準品表逐筆選取量測值。');
  host.innerHTML=svg+'</svg>';
}
