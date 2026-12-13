Object.assign(globalThis,{
 editor:s=>s.p.getByRole('textbox').first(),
 reopen:async(s,k='reopened')=>{await s.p.close();s.p=await s.ctx.newPage();s.p.setDefaultTimeout(2600);s.p.on('dialog',async d=>{log(s.q,d.type(),d.message().slice(0,190));await d.accept()});await s.p.goto(url+'/'+s.q+'/index.html');await stable(s.p,950);await rec(s,k,true)},
 docComment:' // Proof 02 – 保留',
 readView:async s=>{let ar=await aria(s),o={visible:ar.split('\n').filter(l=>/button.*\[pressed\]|code: review_|Saved|status: \d+%|button "\d+%|option .*selected|Notes [12]|nodes ·/.test(l)).map(l=>l.trim()),note:await noteValue(s).catch(()=>null),position:await graphNode(s,'review_design').boundingBox({timeout:450}).catch(()=>null)};return o},
 finishWork:async s=>{
 if(s.q==='Q11'){await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await act(s,btn(s,'Save changes'));await delay(650);await rec(s,'access',true)}
 log(s.q,'access corrected',await noteValue(s))
 await select(s,'review_design');log(s.q,'design',await noteValue(s))
 let kb=s.p.keyboard
 await editor(s).press('Control+Home');for(let i=0;i<6;i++)await kb.press('ArrowDown');await kb.press('End');for(let i=0;i<8;i++)await kb.press('ArrowLeft');await kb.insertText('Copy ');await delay(800);await rec(s,'renamed',true)
 await editor(s).press('Control+Home');await kb.press('End');await kb.insertText(docComment);await delay(900)
 let renamed=await rec(s,'comment',true);log(s.q,'graph',renamed.split('digraph exhibit').pop().slice(0,250),renamed.split('\n').filter(l=>/Copy review.*review_design|8 nodes/.test(l)))
 if(s.q==='Q11')await s.p.getByRole('combobox',{name:'Trace direction'}).press('ArrowDown')
 else await act(s,btn(s,s.q==='Q31'?'Incoming':'Upstream'))
 await delay(180)
 await act(s,btn(s,'Zoom in'));await delay(600);await rec(s,'saved-view',true)
 let before=await readView(s);put(folder(s)+'/before.json',before)
 await reopen(s)
 let after=await readView(s);put(folder(s)+'/after.json',after);log(s.q,'view',before.position,after.position,'notes',after.note,after.visible)
 await share(s,'export-dialog');await exportWork(s)
 }
})
for(let a of qs)await runOne(all[a],'close-reopen',finishWork)
