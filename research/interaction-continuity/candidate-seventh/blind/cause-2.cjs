const {chromium,page,point,gesture,state,trace,fs,path}=require('./driver.cjs')
const rows=[]
async function test(browser,id,mode,w,h,end,delay){
 const p=await page(browser,id,w,h)
 try{
 if(mode==='outer')await p.addStyleTag({content:'#paper{touch-action:none}'})
 if(mode==='child')await p.addStyleTag({content:'#paper{touch-action:auto}#paper [data-id]{touch-action:none}'})
 const pt=await point(p,49,35)
 const scope=await p.evaluate(({x,y})=>{const list=[];for(let el=document.elementFromPoint(x,y);el;el=el.parentElement)list.push([el.tagName,el.id,getComputedStyle(el).touchAction]);return list},pt)
 await trace(p)
 const stages=[]
 await gesture(p,[49,35],end,8,false,async t=>{let s=await state(p);stages.push([t,s.props.x,s.props.y,s.undo,s.status,s.paper])})
 const result={id,mode,w,h,end,delay,scope,stages,expected:[end[0]-49+12,end[1]-35+12]}
 await p.waitForTimeout(delay)
 if(await p.locator('#undo').isEnabled())await p.tap('#undo')
 const after=await state(p)
 await p.waitForTimeout(600)
 const settled=await state(p)
 result.undo=[after.props.x,settled.props.x]
 result.events=await p.evaluate(()=>stream)
 rows.push(result)
 console.log(id,mode,w,end.join(','),delay,'requested',result.expected.join(','),'landed',stages.at(-1).slice(1,3).join(','),'undo',result.undo.join('/'),'events',result.events.filter(e=>['click','pointercancel'].includes(e[0])).map(e=>e[0]).join(','))
 }finally{await p.context().close()}
}
;(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{
 for(const [id,mode] of [['Y17','as-is'],['Y17','outer'],['Y33','as-is'],['Y33','child'],['Y21','as-is'],['Y11','as-is']]){
  await Promise.all([[390,780,[112,36],0],[320,568,[84,126],450],[390,780,[84,126],450]].map(a=>test(b,id,mode,...a)))
 }
 }finally{fs.writeFileSync(path.join(__dirname,'cause-2.json'),JSON.stringify(rows,null,1));await b.close()}
})()
