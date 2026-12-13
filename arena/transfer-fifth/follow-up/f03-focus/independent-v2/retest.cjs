'use strict'
const {table,screens}=require('./harness.cjs')
const widths=process.argv[4]?process.argv[4].split(',').map(Number):screens.map(s=>s[0])
const version=process.argv[3]||'candidate'
const choices=widths.flatMap(w=>(w===1440?['tool','new','double']:['tool','new']).map(mode=>[w,version,mode]))
const filter=process.argv[5]
table('text-'+version,choices.filter(a=>!filter||a[2]===filter),async ({start,act,key,state,check,save,open,touchPoint,note,args})=>{
  const mode=args[2]
  let target=mode==='new'?null:'caption',expected=mode==='new'?'Lime':'Harbor'
  let ref
  for(const cycle of [1,2]){
    const prefix='step-'+cycle+'-'
    const {page:p,settle}=await start()
    await open(cycle===1?'../native-text.svg':ref,'back')
    const initial=await state(prefix+'initial',true)
    const create=mode==='new'&&cycle===1
    const index=t=>t.id===target
    const original=initial.text.find(index)
    const count=mode==='new'?2:1
    if(!create)check(prefix+'opened text and id',original?.txt===expected&&initial.text.length===count,initial.text.map(o=>[o.id,o.txt]))
    if(mode==='double'){
      note('native double click',{target})
      await p.locator('#svgcontent #'+target).dblclick()
      await settle()
    }else{
      await act('#tool_text')
      if(create){
        const back=await p.locator('#svgcontent #back').boundingBox()
        await touchPoint(Math.round(back.x+120),Math.round(back.y+128))
      }else{
        await act('#svgcontent #'+target)
      }
    }
    await p.waitForTimeout(900)
    let before=await state(prefix+'activated',true)
    check(prefix+'native text input active',before.focus[0]==='text',before.focus)
    if(create){
      note('type',{s:'Lime'})
      await p.keyboard.type('Lime',{delay:60})
      before=await state(prefix+'typed-en',true)
      target=before.text.find(o=>o.id!=='caption')?.id
      check(prefix+'created English text',!!target&&before.text.find(index)?.txt==='Lime',before.text.map(o=>[o.id,o.txt]))
      if(!target){await act('#tool_select');await save('first-error.svg');return}
    }
    const idSummary=s=>s.text.map(i=>[i.id,i.txt])
    const textOk=(s,expected)=>s.text.length===count&&s.text.find(index)?.txt===expected&&
      (mode!=='new'||s.text.find(x=>x.id==='caption')?.txt==='Harbor')
    check(prefix+'edit same text',textOk(before,expected),idSummary(before))
    await key('End')
    await key('ArrowLeft')
    if(cycle===1)await key('ArrowLeft')
    const off=expected.length-(cycle===1?2:1)
    const moved=await state(prefix+'caret-left',true)
    check(prefix+'caret before composition',moved.focus[0]==='text'&&moved.input?.[1]===off&&moved.input?.[2]===off,moved.input)
    const middle=cycle===1?'繁中':'港灣',later=cycle===1?'Q':'B'
    const session=await p.context().newCDPSession(p)
    note('IME compose and commit',{middle})
    for(const text of [middle[0],middle]){
      await session.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
      await settle()
    }
    await session.send('Input.insertText',{text:middle})
    await session.detach()
    await p.waitForTimeout(90)
    expected=expected.slice(0,off)+middle+expected.slice(off)
    const ime=await state(prefix+'ime',true)
    check(prefix+'IME string',textOk(ime,expected),idSummary(ime))
    await key('ArrowLeft')
    const left=await state(prefix+'caret-between-Chinese')
    check(prefix+'caret between Chinese characters',left.input?.[1]===off+1&&left.input?.[2]===off+1,left.input)
    note('type',{s:later})
    await p.keyboard.type(later,{delay:60})
    await p.waitForTimeout(100)
    expected=expected.slice(0,off+1)+later+expected.slice(off+1)
    const after=await state(prefix+'mixed',true)
    check(prefix+'insert English between Chinese',textOk(after,expected),idSummary(after))
    if(!create){
      const anchor=t=>['x','y'].map(k=>t.xml.match(new RegExp(' '+k+'="([^"]+)"'))?.[1])
      const a=anchor(original),b=anchor(after.text.find(index))
      check(prefix+'anchor coordinates stable',JSON.stringify(a)===JSON.stringify(b),[a,b])
    }
    await act('#tool_select')
    const final=await state(prefix+'committed',true)
    check(prefix+'unique committed text',textOk(final,expected),idSummary(final))
    ref=await save(prefix+'saved.svg',cycle===1?'#tool_save_as':'#tool_save')
    await p.context().close()
    if(!final.text.find(index))return
  }
})

