'use strict'
const {table,screens}=require('./harness.cjs')
const widths=process.argv[4]?process.argv[4].split(',').map(Number):screens.map(s=>s[0])
const version=process.argv[3]||'candidate'
const variants=(process.argv[5]||'0,200,900').split(',')
const choices=widths.flatMap(w=>variants.map(v=>[w,version,v]))
table('timing-'+version,choices,async ({start,act,key,state,check,save,open,touchPoint,note,args})=>{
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
  const back=await p.locator('#svgcontent #back').boundingBox()
  await touchPoint(Math.round(back.x+120),Math.round(back.y+128))
  const [time,mode]=args[2].split('_')
  await p.waitForTimeout(Number(time))
  note('input method',{time,mode})
  if(mode==='ime'){
    const cd=await p.context().newCDPSession(p)
    for(const text of ['春','春風'])await cd.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
    await cd.send('Input.insertText',{text:'春風'})
    await cd.detach()
  }else if(mode==='paste')await p.keyboard.insertText('Lime')
  else await p.keyboard.type('Lime',{delay:60})
  await p.waitForTimeout(300)
  const s=await state('after-input',true)
  const expected=mode==='ime'?'春風':'Lime'
  const txt=s.text.find(t=>t.id!=='caption')
  check('English or IME new text',s.text.length===2&&txt?.txt===expected,txt?.txt)
  note('events',{events:events.slice()})
  if(txt?.txt===expected.slice(1)){
    await key('Home')
    await p.keyboard.type(expected[0],{delay:70})
    await p.waitForTimeout(130)
    const a=await state('after-Home-and-retype',true)
    check('Recovery by Home + missing character',a.text.find(t=>t.id===txt.id)?.txt===expected,a.text.map(t=>[t.id,t.txt]))
  }
  await act('#tool_select')
  await save('native.svg')
})

