Object.assign(globalThis,{
  graphNode:(s,id)=>s.p.getByRole('img').getByRole('button',{name:new RegExp(id+'(?: · [0-9]+ notes)?$')}),
  folder:s=>s.q+'/'+s.w+'x'+s.h+(s.stage?'/'+s.stage:''),
  closeShare:async s=>{let l=btn(s,/^Close($| dialog| share dialog)/);if(await l.count())await act(s,l);await delay(250)},
  editGraph:async s=>{
   const kb=s.p.keyboard
   await editor(s).press('Control+Home')
   for(let i=0;i<6;i++)await kb.press('ArrowDown')
   await kb.press('End')
   for(let i=0;i<8;i++)await kb.press('ArrowLeft')
   await kb.press('Shift+ArrowRight');await kb.insertText('Copy r')
   await delay(900);await rec(s,'renamed',true)
   await editor(s).press('Control+Home');await kb.press('End');await kb.insertText(docComment);await delay(900)
   let a=await rec(s,'comment',true);log(s.q,'rename',a.split('\n').filter(l=>/button .*Copy review.*review_design|8 nodes/.test(l)))
  },
  direct:async(q,size=sizes[0],suffix='')=>{let s=await create(q,size,q+suffix);s.stage=suffix;return s},
  selectUp:async s=>{if(s.q==='Q11')await s.p.getByRole('combobox',{name:'Trace direction'}).press('ArrowDown');else await act(s,btn(s,s.q==='Q31'?'Incoming':'Upstream'));await delay(220)},
  makeNotes:async s=>{
    await select(s,'review_design')
    await setNote(s,notes.review_design)
    await continueWork(s)
    if(s.q==='Q11'){await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await act(s,btn(s,'Save changes'));await delay(650);await rec(s,'access',true)}
    await select(s,'review_design')
  },
  normal:async s=>{
   await makeNotes(s);await editGraph(s);await selectUp(s);await act(s,btn(s,'Zoom in'));await delay(800);await rec(s,'saved-view',true)
   let before=await readView(s);put(folder(s)+'/before.json',before)
   let originalURL=s.p.url();put(folder(s)+'/url.txt',originalURL)
   await share(s,'export-dialog');await exportWork(s);await closeShare(s)
   await reopen(s);let after=await readView(s);put(folder(s)+'/after.json',after)
   log(s.q,'saved',originalURL.slice(0,80),before.note===after.note,after.visible.join('; '),before.position?.width,after.position?.width)
   if(!after.note){await s.p.goto(originalURL);await stable(s.p,800);await rec(s,'reopen-url',true);log('URL recheck',s.q,await readView(s))}
  }
})
create=eval('('+create.toString().replace("+alias+'/'","+alias+'/index.html'")+')')
for(let a of qs){await all[a].ctx.close();let s=await direct(a,sizes[0],'desktop');await runOne(s,'normal',normal)}
