import {STD,UNK,esc,fmt,signed} from './model.js'
const ticks=(a,b,target)=>{
 const unit=(b-a)/Math.max(target,1)||1
 const mag=10**Math.floor(Math.log10(unit))
 const step=([1,2,2.5,5,10].find(n=>n*mag>=unit-.0000001*mag)||10)*mag
 let ts=[]
 const start=Math.ceil(a/step-1e-10)*step
 for(let i=0;i<30&&start+step*i<=b+step*1e-8;i++)ts.push(+(start+step*i).toPrecision(10))
 return ts
}
const text=(x,y,value,attr='')=>'<text x="'+x+'" y="'+y+'" '+attr+'>'+esc(value)+'</text>'
const line=(x,y,u,v,color,width=1,attr='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+width+'" '+attr+'/>'
const dot=(x,y,r,color,a='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" '+a+'/>'
const txtEnd='text-anchor="end"',center='text-anchor="middle"'
const blue='#3266f2',teal='#008779',navy='#173d98',grid='#e1e8f0',base='#aab9cc',amber='#d65326'
const label='fill="#3e526c" font-weight="600"'
const axisLabel=v=> Math.abs(v)<1e-14?'0':String(+v.toPrecision(5))
const dash='stroke-dasharray="5 4"'
export function paint(el,work,f,active){
 const obs=work.standards
 if(!obs.length){
  el.innerHTML='<div class="blankPlot"><b>從標準品開始建立曲線</b><button class="primary" id="blankImport">匯入量測 CSV</button></div>'
  return
 }
 const W=el.clientWidth,H=el.clientHeight,size=parseFloat(getComputedStyle(el).fontSize)
 if(!W||!H)return
 const small=W<430, gap=size*(small?1.9:2.2)
 const unknown=work.selection?.kind===UNK,ux=unknown&&active?f.invert(active.response):null
 let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
 for(const r of obs){
  a=Math.min(a,+r.concentration);b=Math.max(b,+r.concentration)
  c=Math.min(c,+r.response);d=Math.max(d,+r.response)
 }
 const project=Number.isFinite(ux)
 if(project){a=Math.min(a,ux);b=Math.max(b,ux);c=Math.min(c,+active.response);d=Math.max(d,+active.response)}
 if(a===b){a-=1;b+=1}
 if(f.predict){
  c=Math.min(c,f.predict(f.low),f.predict(f.high));d=Math.max(d,f.predict(f.low),f.predict(f.high))
 }
 if(c===d){c-=.5;d+=.5}
 if(c>0&&c<(d-c)*.4)c=0
 const residualMax=f.residuals.reduce((n,v)=>Math.max(n,Math.abs(v)),0)
 const extent=residualMax<1e-13 ? .01 : Math.ceil(residualMax/(10**Math.floor(Math.log10(residualMax))))*10**Math.floor(Math.log10(residualMax))
 const upper=gap,lower=H-size*3.15,mid=upper+(lower-upper)*.64
 const yTicks=ticks(c,d,Math.floor((mid-upper)/(size*2.1)))
 const chars=Math.max(3,...yTicks.map(n=>axisLabel(n).length),axisLabel(extent).length+1)
 const left=Math.max(size*3.1,Math.min(W*.27,size*(.65*chars+.75)))
 const right=W-size*1.45
 const width=right-left
 const xTicks=ticks(a,b,Math.min(10,Math.floor(width/(size*3.3))))
 const X=x=>left+width*(x-a)/(b-a)
 const Y=y=>mid-(mid-upper)*(y-c)/(d-c)
 const baseR=mid+gap*1.42,zero=(baseR+lower)/2
 const R=r=>zero-r/extent*(lower-baseR)/2
 const p=[]
 p.push(text(0,size*1.19,'響應 (AU)',label))
 const rTitleY=mid+gap*.92
 p.push(text(0,rTitleY,'殘差 (AU)',label))
 p.push(text((left+right)/2,H-2,'濃度 (mg/L)',center+' '+label))
 for(const t of xTicks){
  p.push(line(X(t),upper,X(t),mid,grid,1,dash))
  if(baseR<lower)p.push(line(X(t),baseR,X(t),lower,grid,1,dash))
  p.push(text(X(t),lower+size*1.22,axisLabel(t),center))
 }
 for(const t of yTicks){
  p.push(line(left,Y(t),right,Y(t),grid))
  p.push(text(left-9,Y(t)+size*.33,axisLabel(t),txtEnd))
 }
 p.push(line(left,mid,right,mid,base),line(left,upper,left,mid,base))
 if(f.predict&&baseR<lower){
  for(const n of [-extent,0,extent]){
   p.push(line(left,R(n),right,R(n),n===0?base:grid,n===0?1.3:1))
   if(n===0||zero-baseR>size)p.push(text(left-9,R(n)+size*.34,axisLabel(n),txtEnd))
  }
  if(f.peak>=0) {
   const hot=obs[f.peak],v=f.residuals[f.peak]
   const caption='最大絕對殘差  '+hot.id+'   '+signed(v)
   if(caption.length*size*.72<right-size*5.5)p.push(text(right,rTitleY,caption,txtEnd+' fill="#ad3918" font-weight="500"'))
  }
  const lw=Math.min(small?11:17,Math.max(3,width/obs.length*.28))
  obs.forEach((r,i)=>{
   if(!r.included)return
   const x=X(+r.concentration),y=Y(+r.response),v=f.residuals[i]
   const ry=R(v),hot=i===f.peak
   const color=hot?amber:r===active?navy:'#7295ee'
   p.push(line(x,y,x,Y(f.predict(+r.concentration)),hot?amber:'#88a3dd',1.65,'stroke-dasharray="3 3"'))
   const h=Math.max(2,Math.abs(ry-zero))
   p.push('<g data-point="'+i+'"><title>'+esc(r.id)+' · '+signed(v)+' AU</title><rect class="symbol" x="'+(x-lw/2)+'" y="'+(v>=0?zero-h:zero)+'" rx="2" width="'+lw+'" height="'+h+'" fill="'+color+'"/><rect x="'+(x-12)+'" y="'+baseR+'" width="24" height="'+(lower-baseR)+'" fill="transparent"/></g>')
  })
  p.push(line(X(f.low),Y(f.predict(f.low)),X(f.high),Y(f.predict(f.high)),blue,small?2.4:3.1,'stroke-linecap="round"'))
  if(project&&f.outside(ux)){
   const edge=ux<f.low?f.low:f.high
   p.push(line(X(edge),Y(f.predict(edge)),X(ux),Y(+active.response),blue,2,dash))
  }
 }else p.push(text((left+right)/2,zero,'擬合後顯示殘差',center))
 for(const [i,r] of obs.entries()){
  const x=X(+r.concentration),y=Y(+r.response)
  p.push('<g data-point="'+i+'"><title>'+esc(r.id+' '+r.label)+' · '+esc(r.concentration)+' mg/L · '+esc(r.response)+' AU</title>')
  if(r===active||i===f.peak)p.push(dot(x,y,small?9:12,i===f.peak?'#fce1d4':'#d9e5ff'))
  if(r===active)p.push(dot(x,y,small?9:12,'none','stroke="'+blue+'" stroke-width="1.5"'))
  if(r.included)p.push(dot(x,y,small?5:6.4,i===f.peak?amber:navy,'class="symbol" stroke="white" stroke-width="1.8"'))
  else p.push(dot(x,y,small?6:7,'#fff','stroke="#8d9bb2" stroke-width="1.5"'),line(x-3,y-3,x+3,y+3,'#657694',1.6),line(x-3,y+3,x+3,y-3,'#657694',1.6))
  p.push(dot(x,y,13,'transparent'),'</g>')
 }
 if(project){
  const x=X(ux),y=Y(+active.response)
  const sz=small?6:8
  p.push('<g pointer-events="none">',line(left,y,x,y,teal,1.8,dash),line(x,y,x,mid,teal,1.8,dash))
  p.push(line(left-3,y-4,left-3,y+4,teal,3),line(x-4,mid+2,x+4,mid+2,teal,3))
  p.push('<path d="M'+x+' '+(y-sz)+' l'+sz+' '+sz+' l-'+sz+' '+sz+' l-'+sz+' -'+sz+'Z" stroke="white" stroke-width="1.6" fill="'+teal+'"/>')
  let id=active.id.length>10?active.id.slice(0,8)+'…':active.id
  const bw=Math.max(37,(id.length*.75+1.4)*size),bh=size*1.68
  const bx=x>left+bw+8?x-bw-7:x+7,by=y>upper+bh+12?y-bh-6:y+8
  p.push('<rect x="'+bx+'" y="'+by+'" rx="5" width="'+bw+'" height="'+bh+'" fill="#e3f7f2" stroke="#62b6a7"/>',text(bx+bw/2,by+bh*.7,id,center+' font-weight="600" fill="#006258"'),'</g>')
 }
 el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="校正曲線與標準品殘差，資料詳見標準品與未知樣本表格" fill="#4e6179">'+p.join('')+'</svg>'
}
