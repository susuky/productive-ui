import {$,esc,num,short,residual,sig,icon} from './ui.js'
import {standards,unknowns} from './model.js'

function nice(raw) {
  let scale=10**Math.floor(Math.log10(raw))
  if(!scale)return raw
  return ([1,2,2.5,5,10].find(t=>t*scale>=raw)||10)*scale
}
function axis(points,steps) {
  let lo=0,hi=0
  for(const n of points)if(Number.isFinite(n)){lo=Math.min(lo,n);hi=Math.max(hi,n)}
  if(lo===hi)hi=1
  const step=nice((hi-lo)/steps)
  let start=Math.floor(lo/step+1e-10),end=Math.ceil(hi/step-1e-10)
  const ticks=[]
  for(let i=start;i<=end && ticks.length<32;i++)ticks.push(+(i*step).toPrecision(11))
  return {lo:start*step,hi:end*step,ticks}
}
export function draw(state,f) {
  const el=$('#plot'),width=el.clientWidth,height=el.clientHeight
  if(!width || !state.standards.length){el.innerHTML='';return}
  const fs=parseFloat(getComputedStyle(el).fontSize)
  const sel=state.selection||{}, rows=state.standards
  const selIndex=state[sel.kind]?.findIndex(r=>r.id===sel.id)??-1
  const u=sel.kind===unknowns?state.unknowns[selIndex]:null
  const ux=u ? f.invert?.(u.response) : null
  const markU=ux!=null && Number.isFinite(ux)
  let xs=rows.map(r=>+r.concentration),ys=rows.map(r=>+r.response)
  const includedXs=xs.filter((x,i)=>rows[i].included)
  let x1=Infinity,x2=-Infinity
  for(let x of includedXs){x1=Math.min(x1,x);x2=Math.max(x2,x)}
  if (f.line) ys.push(f.line(x1),f.line(x2))
  if(markU){xs.push(ux);ys.push(+u.response)}
  const re=rows.map((r,i)=>residual(f,r,i))
  let peak=0
  for(let n of re) peak=Math.max(peak,Math.abs(n))
  const bound=peak?nice(peak):0
  const rTicks=bound ? [-bound,0,bound] : [0]
  const bottom=height-2.95*fs, rTop=height*.713,rMid=(bottom+rTop)/2
  const mainTop=fs*2.3, mainBottom=rTop-fs*3.7
  const yAxis=axis(ys,Math.max(2,Math.floor((mainBottom-mainTop)/(2.85*fs))))
  const yLen=Math.max(...[...rTicks,...yAxis.ticks].map(t=>short(t).length))
  const left=Math.max(2.4*fs,(yLen*.57+1.05)*fs),right=width-fs*1.7
  const xAxis=axis(xs,Math.max(2,Math.min(8,Math.floor((right-left)/(3.3*fs)))))
  const X=x=>left+(x-xAxis.lo)/(xAxis.hi-xAxis.lo)*(right-left)
  const Y=y=>mainBottom-(y-yAxis.lo)/(yAxis.hi-yAxis.lo)*(mainBottom-mainTop)
  const R=e=>rMid-(bound?e/bound:0)*(bottom-rTop)/2
  let g='',html=''
  const line=(x,y,a,b,c='grid')=>{g+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" class="'+c+'"/>'}
  const label=(x,y,t,align='start',cl='')=>{g+='<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" class="'+cl+'">'+esc(t)+'</text>'}
  const tip=(x,y,t,place='')=>{
    const w=width-8
    const end=x>width/2
    const side=(end?'right:'+Math.max(0,width-x+15):'left:'+Math.max(0,x+15))+'px'
    html+='<span class="plot-tip '+place+'" style="'+side+';top:'+Math.max(fs*2.01,y)+'px;max-width:'+Math.min(w*.50,Math.max(x,width-x)-20)+'px">'+esc(t)+'</span>'
  }
  const mark=(x,y,cl,alt,index,which)=>{
    html+='<button data-action="pick" data-kind="standards" data-index="'+index+'" data-point="'+which+'" class="point '+cl+' '+which+'" style="left:'+x+'px;top:'+y+'px" aria-label="'+esc(alt)+'" title="'+esc(alt)+'" aria-pressed="'+cl.includes('active')+'"></button>'
  }
  label(1,fs*1.08,'響應 (AU)','start','axis-name')
  label(1,rTop-fs*1.34,'殘差 (AU)','start','axis-name')
  if(width>fs*14)label(width-1,rTop-fs*1.34,'實測 − 擬合','end','note')
  label((left+right)/2,height-2,'濃度 (mg/L)','middle','axis-name')
  for(const t of yAxis.ticks){
    const y=Y(t)
    line(left,y,right,y,t===0?'base':'grid')
    label(left-.68*fs,y+.33*fs,short(t),'end')
  }
  for(const t of rTicks){
    const y=R(t)
    line(left,y,right,y,t===0?'base':'grid')
    label(left-.68*fs,y+.33*fs,short(t),'end')
  }
  let last=-Infinity
  for(const t of xAxis.ticks) {
    const x=X(t),s=short(t),half=s.length*fs*.30
    line(x,mainTop,x,mainBottom,'fine')
    line(x,rTop,x,bottom,'fine')
    const center=Math.min(width-half-1,x)
    if(center-half>last+fs*.6){
      label(center,bottom+1.30*fs,s,'middle')
      last=center+half
    }
  }
  if(f.line){
    line(X(x1),Y(f.line(x1)),X(x2),Y(f.line(x2)),'fit')
    if(markU && (ux<x1 || ux>x2)) {
      const edge=ux<x1?x1:x2
      line(X(edge),Y(f.line(edge)),X(ux),Y(+u.response),'fit extension')
    }
  }
  for(const [i,r] of rows.entries()){
    const x=X(xs[i]),y=Y(ys[i])
    const active=sel.kind===standards && i===selIndex
    const cl=(active?'active ':'')+(!r.included?'excluded':'')
    const id=r.id+' '+r.label+'，濃度 '+r.concentration+' mg/L'
    if(active) {
      if(re[i]!=null){
        line(x,y,x,Y(f.line(xs[i])),'offset')
        line(x,Math.max(y,Y(f.line(xs[i])))+8,x,mainBottom,'guide')
      }
      tip(x,y-1.18*fs,r.id+' · '+r.response+(r.included?'':' 已排除'),r.included?'':'gray')
    }
    mark(x,y,cl,id+'，響應 '+r.response+' AU'+(r.included?'':'，已排除'),i,'measurement')
    if(re[i]!=null) {
      const ry=R(re[i])
      line(x,rMid,x,ry,'stem '+cl)
      mark(x,ry,cl,id+'，殘差 '+sig(re[i])+' AU',i,'resid')
      if(active)tip(x,ry,sig(re[i]),'r-tip')
    }
  }
  if(markU) {
    const x=X(ux),y=Y(+u.response)
    line(left,y,x,y,'guide sample')
    line(x,y,x,mainBottom,'guide sample')
    html+='<i class="unknown-point" style="left:'+x+'px;top:'+y+'px"></i>'
    tip(x,y-fs*1.2,u.id+' · '+num(ux)+' mg/L','project')
  }
  el.innerHTML='<svg width="'+width+'" height="'+height+'" aria-hidden="true">'+g+'</svg>'+html
}
export function renderCurve(state,f) {
  const empty=!state.standards.length
  const s=state.selection, k=s?.kind,i=state[k]?.findIndex(r=>r.id===s.id),r=state[k]?.[i]
  $('#curve').classList.toggle('blank',empty)
  $('#legend').innerHTML=empty?'':'<span><i class="dot"></i>標準品</span>'+(f.line?'<span><i class="stroke"></i>擬合線</span>':'')+
    (k===unknowns?'<span><i class="rhomb"></i>未知樣本</span>':f.n<state.standards.length?'<span><i class="ring"></i>已排除</span>':'')
  $('#formula').className=f.error?'missing':''
  const sign=f.intercept<0?' − ':' + '
  $('#formula').innerHTML=empty?'<div class="start"><span>'+icon('inspect')+'</span><h3>建立校正曲線</h3><p>匯入兩種以上濃度的標準品，開始擬合。</p><button class="primary" data-action="import" data-kind="standards">'+icon('upload')+'匯入標準品 CSV</button><button data-action="example">載入範例分析</button></div>':f.error?esc(f.error):
    '<span class="equation" title="斜率 '+f.slope+'，截距 '+f.intercept+'"><var>y</var> = '+short(f.slope)+'<var>x</var>'+sign+short(Math.abs(f.intercept))+'</span><span class="r2" title="決定係數 '+(f.r2??'未定義')+'"><var>R</var>² = '+num(f.r2)+'</span>'
  const panel=$('#selected')
  panel.hidden=!r || empty
  if(r && !empty){
    const std=k===standards, x=std?r.concentration:num(f.invert?.(r.response))
    const cmd=std?'toggle':'edit'
    panel.className=std?(r.included?'chosen':'off'):'projection'
    const active=std?(r.included?'排除':'納入'):'編輯'
    panel.innerHTML='<div class="selection"><div><b>'+esc(r.id)+'</b> <strong>'+esc(r.label)+'</strong></div><span>'+esc(x)+' mg/L <i>·</i> '+esc(r.response)+' AU</span></div><button data-action="'+cmd+'" data-kind="'+k+'" data-index="'+i+'" aria-label="'+active+(std?'此點 ':'樣本 ')+esc(r.id)+'">'+icon(std?(r.included?'minus':'plus'):'pen')+active+(std?'此點':'樣本')+'</button>'
  }
  draw(state,f)
}
