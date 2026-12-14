const {launch,Case,products}=require('./browser.cjs')
const path=require('node:path')
/* Independent read-only observations of the existing controls offered for H's first entry. */
launch(async test=>{
 for(const a of products){
  const c=new Case(test,a,1440,process.env.FOLDER||'inspect')
  try{
   await c.fresh('inspect received H')
   await c.receive(path.join(__dirname,'core',a,'1440','main','PM07-H.json'))
   await c.observe('received',3650)
   if(a==='W15')await c.click('#view')
   const target=c.loc({W17:'.transaction',W06:'button.entry',W36:'.match-line',W15:'#matchList article'}[a]).filter({hasText:'$123.45'})
   let e=await target.boundingBox()
   for(let i=0;i<7;i++){
    const area=await target.evaluate(el=>{
     let box=el.parentElement
     while(box!==document.body&&!['scroll','auto'].includes(getComputedStyle(box).overflowY))box=box.parentElement
     const b=box.getBoundingClientRect()
     const top=box===document.body?0:Math.max(0,b.top)
     const bottom=box===document.body?innerHeight:Math.min(innerHeight,b.bottom)
     return {x:b.left+b.width/2,top,bottom}
    })
    if(e.y>=area.top&&e.y+e.height<=area.bottom)break
    const x=area.x,y=(area.bottom+area.top)/2
    await c.p.mouse.move(x,y)
    const dy=Math.min(380,Math.ceil(e.y+e.height-area.bottom)+18)
    await c.p.mouse.wheel(0,dy)
    c.log.actions.push({step:'mouse wheel',x,y,dy})
    await c.p.waitForTimeout(200)
    e=await target.boundingBox()
   }
   await c.observe('older-entry')
   if(a!=='W15'){await c.click(target);await c.observe('older-entry-controls')}
   if(a==='W36'){await c.click('#close');await c.click('#historyButton');await c.observe('history')}
   console.log(a,await c.loc('dialog[open]').innerText())
  }catch(e){c.log.blocked=String(e);console.error(a,e.message.slice(0,400));await c.observe('blocked').catch(()=>{})}
  finally{await c.end()}
 }
})
