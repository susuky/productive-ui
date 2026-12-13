'use strict'
const {table,screens}=require('./harness.cjs')
const widths=process.argv[4]?process.argv[4].split(',').map(Number):screens.map(s=>s[0])
const version=process.argv[3]||'candidate'
const variants=(process.argv[5]||'existing,new,chinese').split(',')
const choices=widths.flatMap(w=>variants.map(v=>[w,version,v]))
table('loss-'+version,choices,async ({start,act,key,state,check,save,open,touchPoint,note,args})=>{
  const {page:p}=await start()
  await open('../native-text.svg','back')
  const events=[]
  p.on('console',msg=>{if(msg.text().startsWith('editor-event '))events.push(JSON.parse(msg.text().slice(13)))})
  await p.evaluate(()=>{
    for(const kind of ['touchstart','touchend','mousedown','mouseup','click','dblclick','focusin','focusout','beforeinput','selectionchange','input','keydown','keyup','compositionstart','compositionend'])document.addEventListener(kind,e=>{
      const t=document.getElementById('text')
      console.debug('editor-event '+JSON.stringify({at:Math.round(performance.now()),kind,id:e.target.id,key:e.key,data:e.data,focus:document.activeElement.id,input:t?.value,sel:[t?.selectionStart,t?.selectionEnd],items:[...document.querySelectorAll('#svgcontent text')].map(o=>[o.id,o.textContent])}))
    },true)
  })
  await act('#tool_text')
  const existing=args[2]==='existing',ime=args[2]==='chinese'
  if(existing)await act('#svgcontent #caption')
  else{
    const back=await p.locator('#svgcontent #back').boundingBox()
    await touchPoint(Math.round(back.x+120),Math.round(back.y+128))
  }
  if(existing)await key('End')
  await p.waitForTimeout(80)
  if(ime){
    const cd=await p.context().newCDPSession(p)
    await cd.send('Input.imeSetComposition',{text:'繁中',selectionStart:2,selectionEnd:2})
    await cd.send('Input.insertText',{text:'繁中'})
    await cd.detach()
    await p.waitForTimeout(330)
    await p.keyboard.type('Q',{delay:65})
  }else await p.keyboard.type('Lime',{delay:130})
  await p.waitForTimeout(220)
  const s=await state('observed',true)
  const expected=ime?'繁中Q':existing?'HarborLime':'Lime'
  const target=existing?'caption':'svg_1'
  const t=s.text.find(x=>x.id===target)
  check('expected text '+expected,s.text.length===(existing?1:2)&&t?.txt===expected,s.text.map(x=>[x.id,x.txt]))
  note('events',{events:events.slice()})
  await act('#tool_select')
  const saved=await save('observed.svg')
  await p.context().close()
  if(!t||t.txt===expected||!expected.endsWith(t.txt)||args[1]==='original')return
  const second=await start()
  await open(saved,'back')
  const after=await state('reopened',true)
  check('reopen keeps actual text',after.text.find(o=>o.id===target)?.txt===t.txt,after.text.map(o=>[o.id,o.txt]))
  await act('#tool_text')
  await act('#svgcontent #'+target)
  await pDelay(second.page,650)
  await key('Home')
  const missing=expected.slice(0,expected.length-t.txt.length)
  note('repair by Home and typing missing prefix',{missing})
  if(ime)await second.page.keyboard.insertText(missing)
  else await second.page.keyboard.type(missing,{delay:65})
  await act('#tool_select')
  const recovered=await state('recovered',true)
  check('same ID after manual restoration',recovered.text.find(t=>t.id===target)?.txt===expected,recovered.text.map(o=>[o.id,o.txt]))
  await save('restored.svg','#tool_save')
})
async function pDelay(page,ms){await page.waitForTimeout(ms)}

