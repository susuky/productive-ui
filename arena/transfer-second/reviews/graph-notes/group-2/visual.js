Object.assign(globalThis,{
  btn:(s,name)=>s.p.getByRole('button',{name,exact:typeof name==='string'}),
  aria:async s=>await s.p.locator('body').ariaSnapshot(),
  graphNode:(s,id)=>s.p.getByRole('img').getByRole('button',{name:new RegExp(id+'$')}),
  box:s=>s.p.getByRole('textbox',{name:/note/i}),
  act:async(s,l)=>{if(s.mobile)await l.tap();else await l.press('Enter')},
  setNote:async(s,val)=>{let b=box(s);if(s.mobile)await b.tap();else await b.focus();await s.p.keyboard.insertText(val);await delay(230);if(s.q!=='Q31'&&await btn(s,'Save note').isEnabled())await act(s,btn(s,'Save note'));await delay(650)},
  select:async (s,id)=>{await act(s,graphNode(s,id));await delay(400)},
  fresh:async(q,size=sizes[0],suffix='')=>{const s=await create(q+'/index.html?',size,q+suffix);s.q=q;return s},
  folder:s=>s.q+'/'+s.w+'x'+s.h,
  short:async(s,prep=true)=>{let stem=folder(s)
   try{
    if(prep){await snap(stem+'/initial',s.p);await select(s,'review_design')}
    put(stem+'/relations.txt',await aria(s))
    await setNote(s,notes.review_design)
    let val=await box(s).inputValue()
    await snap(stem+'/edited',s.p)
    put(stem+'/edited.txt',await aria(s));log('EDIT',stem,val===notes.review_design)
   }catch(e){log('FIRST',stem,e.message.slice(0,320));await snap(stem+'/attempt1',s.p);put(stem+'/attempt1.txt',await aria(s))}
  }
})
for(let a of qs) await short(all[a],false)
for(let sz of sizes.slice(1)){
 let run=[]
 for(let a of qs){let s=await fresh(a,sz,sz.join('x'));run.push(short(s))}
 await Promise.all(run)
}
