import {fmt,signed} from './analysis.js'
const palette={ink:'#183650',soft:'#50647d',grid:'#dbe3ee',line:'#2363e5',point:'#164290',selected:'#c24b15',out:'#687687',unknown:'#007366'}
const svg=(tag,properties,content='')=>'<'+tag+' '+Object.entries(properties).map(([key,val])=>key+'="'+val+'"').join(' ')+'>'+content+'</'+tag+'>'
const segment=(x1,y1,x2,y2,stroke,width=1,extra={})=>svg('line',{x1,y1,x2,y2,stroke,'stroke-width':width,...extra})
const circle=(cx,cy,r,fill,extra={})=>svg('circle',{cx,cy,r,fill,...extra})
const label=(x,y,str,anchor='start',fill=palette.soft,bold=400)=>svg('text',{x,y,'text-anchor':anchor,fill,'font-weight':bold},str)
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function ticks(min,max,amount){
  const wanted=(max-min)/amount
  const unit=10**Math.floor(Math.log10(wanted))
  const step=unit*([1,2,2.5,5,10].find(x=>x>=wanted/unit)||10)
  const result=[]
  for(let i=0;i<amount+2;i++){
    const x=(Math.ceil(min/step-1e-10)+i)*step
    if(x>max+step*1e-9)break
    result.push(Number(x.toPrecision(12)))
  }
  return result
}
const tick=t=>t===0?'0':Math.abs(t)>1e5||Math.abs(t)<.0001?Number(t.toPrecision(4)).toExponential():String(Number(t.toPrecision(7)))
const dashed={'stroke-dasharray':'4 4'}
const brush=document.createElement('canvas').getContext('2d')
export function plot(box,data,fit,chosen){
  const points=data.standards
  if(!points.length){box.replaceChildren();return}
  const width=box.clientWidth,height=box.clientHeight
  if(!width||!height)return
  const f=parseFloat(getComputedStyle(box).fontSize)
  brush.font=f+'px Arial'
  const measure=s=>brush.measureText(s).width
  const compact=width<37*f
  const isUnknown=data.selected?.kind==='unknowns'
  const u=isUnknown&&fit.slope&&Number.isFinite(fit.inverse(chosen.response))?fit.inverse(chosen.response):null
  let min=Infinity,max=-Infinity,bot=Infinity,top=-Infinity,range=0
  for(const r of points){
    min=Math.min(min,+r.concentration);max=Math.max(max,+r.concentration)
    bot=Math.min(bot,+r.response);top=Math.max(top,+r.response)
    if(!fit.error&&r.included)range=Math.max(range,Math.abs(fit.residual(r)))
  }
  if(u!=null){min=Math.min(min,u);max=Math.max(max,u);bot=Math.min(bot,+chosen.response);top=Math.max(top,+chosen.response)}
  if(!fit.error){
    bot=Math.min(bot,fit.predict(min),fit.predict(max))
    top=Math.max(top,fit.predict(min),fit.predict(max))
  }
  if(min===max){min-=1;max+=1}
  if(bot===top){bot-=.1;top+=.1}
  if(bot>0 && bot/(top-bot)<.6)bot=0
  if(min>0 && min/(max-min)<.3)min=0
  const scale=Math.max(Math.abs(bot),Math.abs(top))
  if(range<scale*1e-14)range=0
  const bound=range?Math.ceil(range/(10**Math.floor(Math.log10(range))))*(10**Math.floor(Math.log10(range))):0
  const yticks=ticks(bot,top,compact?4:6)
  const maxText=Math.max(...yticks.map(t=>measure(tick(t))),measure('−'+tick(bound)),1.7*f)
  const left=Math.min(width*.33,Math.ceil(maxText)+f*.8)
  const right=width-12
  const xStart=left+f*.85,xEnd=right-f*.7
  const x=v=>xStart+(v-min)/(max-min)*(xEnd-xStart)
  const plotTop=f*2.35,plotBot=fit.error?height-f*3.1:Math.round(height*(height/f < 24 ? .54 : .61))
  const y=v=>plotBot-(v-bot)/(top-bot)*(plotBot-plotTop)
  const rStart=plotBot+f*3.2,rEnd=height-f*2.8
  const zero=(rStart+rEnd)/2
  const ry=v=>zero-(bound?v/bound:0)*(zero-rStart)
  const maxTickWidth=Math.max(measure(tick(min)),measure(tick(max)),measure('000'))
  const xticks=ticks(min,max,Math.max(2,Math.min(9,Math.floor((xEnd-xStart)/(maxTickWidth+f*1.25)))))
  let axis=label(1,f*1.18,'響應 (AU)','start',palette.ink,600),lines='',selected='',marks='',bars=''
  for(const v of yticks){
    const Y=y(v)
    axis+=segment(left,Y,right,Y,palette.grid)+label(left-f*.7,Y+.35*f,tick(v),'end')
  }
  let lastEnd=-Infinity
  for(const v of xticks){
    const X=x(v)
    const tw=measure(tick(v))
    const tx=Math.min(width-tw/2-1,Math.max(tw/2+1,X))
    if(tx-tw/2<lastEnd+.55*f)continue
    lastEnd=tx+tw/2
    axis+=segment(X,plotTop-6,X,plotBot+6,palette.grid,1,dashed)+label(tx,height-1.33*f,tick(v),'middle')
    if(!fit.error)axis+=segment(X,rStart,X,rEnd,palette.grid,1,dashed)
  }
  axis+=label((left+right)/2,height-.13*f,'濃度 (mg/L)','middle',palette.ink,500)
  if(!fit.error){
    const note='實測 − 擬合'
    axis+=label(1,plotBot+2.17*f,'殘差 (AU)','start',palette.ink,600)
    if(width>13*f)axis+=label(width-1,plotBot+2.17*f,note,'end')
    axis+=segment(left,zero,right,zero,'#7790aa',1.3)+label(left-.7*f,zero+.35*f,'0','end')
    if(bound&&zero-rStart>1.1*f){
      axis+=label(left-.7*f,rStart+.35*f,'+'+tick(bound),'end')+label(left-.7*f,rEnd+.35*f,'−'+tick(bound),'end')
      axis+=segment(left,rStart,right,rStart,palette.grid,1,dashed)+segment(left,rEnd,right,rEnd,palette.grid,1,dashed)
    }
    const path=(a,b,dash={})=>segment(x(a),y(fit.predict(a)),x(b),y(fit.predict(b)),palette.line,2.6,dash)
    lines+=path(fit.low,fit.high)+path(min,fit.low,dashed)+path(fit.high,max,dashed)
  }
  function annotate(X,Y,id,col){
    const text=escapeText(id)
    const towardLeft=X>(xStart+xEnd)/2
    if(measure(id)>Math.min(width*.27,9*f))return ''
    return label(X+(towardLeft?-1:1)*f*1.08,Y-f*.67,text,towardLeft?'end':'start',col,700)
  }
  let coords=[]
  const barWidth=Math.max(3,Math.min(compact?11:16,(xEnd-xStart)/(points.length*1.8)))
  points.forEach((r,i)=>{
    const X=x(+r.concentration),Y=y(+r.response),active=r===chosen
    const col=active?palette.selected:r.included?palette.point:palette.out
    const name=escapeText(r.id+' · '+r.label+' · '+r.concentration+' mg/L · '+r.response+' AU')
    let mark=''
    if(active){
      mark+=circle(X,Y,11,col,{'fill-opacity':.14})
      if(!fit.error && r.included)lines+=segment(X,plotTop-5,X,rEnd,'#d37b52',1.1,{'stroke-dasharray':'3 5'})
      mark+=annotate(X,Y,r.id,col)
    }
    if(!fit.error&&r.included){
      const R=ry(fit.residual(r)),distance=Math.abs(zero-R)
      const residual=signed(fit.residual(r),Math.max(Math.abs(+r.response),Math.abs(fit.predict(+r.concentration))))
      lines+=segment(X,Y,X,y(fit.predict(+r.concentration)),active?col:'#6380a6',active?2.8:1.6)
      const bar=svg('rect',{x:X-barWidth/2,y:Math.min(R,zero)-(distance<3?(3-distance)/2:0),width:barWidth,height:Math.max(3,distance),rx:2,fill:active?col:palette.line})
      bars+=svg('g',{'data-point':i},svg('title',{},name+' · 殘差 '+residual+' AU')+bar+svg('rect',{x:X-11,y:Math.min(R,zero)-10,width:22,height:distance+20,fill:'transparent'}))
      coords.push({x:X,y:R,i})
    }
    if(r.included)mark+=circle(X,Y,active?6.8:5.9,col,{stroke:'white','stroke-width':1.9})
    else mark+=segment(X-5,Y-5,X+5,Y+5,col,2.7)+segment(X+5,Y-5,X-5,Y+5,col,2.7)
    mark=svg('g',{'data-point':i},svg('title',{},name)+mark+circle(X,Y,14,'transparent'))
    coords.push({x:X,y:Y,i})
    if(active)selected=mark
    else marks+=mark
  })
  if(u!=null){
    const X=x(u),Y=y(+chosen.response),c=palette.unknown
    selected+=segment(left,Y,X,Y,c,1.8,dashed)+segment(X,Y,X,plotBot+5,c,1.8,dashed)+svg('path',{d:'M'+X+' '+(Y-8)+'l8 8 -8 8 -8 -8Z',fill:c,stroke:'white','stroke-width':2})+annotate(X,Y,chosen.id,c)
  }
  box.innerHTML=svg('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'標準品的實測響應與濃度。'+(fit.error||'藍線為線性擬合，下方為納入點的殘差。各筆數值見標準品表。')},axis+lines+bars+marks+selected)
  box.coords=coords
}

