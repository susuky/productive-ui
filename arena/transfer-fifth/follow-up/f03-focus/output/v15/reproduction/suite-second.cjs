const {add,run,close,eq,fs}=require('./base.cjs')
add('document',async({t,same,check,stat,fresh,enter,save,hist,act,p,settle,shot,target,K,fixture,music})=>{
 const z=await fresh(),a=await enter(fixture,'tile')
 const sig=o=>[o.doc,o.title,Object.keys(o.shape)]
 same('opened A title',a.title,fixture);same('undo open A',sig(await hist()),sig(z));same('redo open A',sig(await hist(true)),sig(a))
 await save('A',false)
 const b=await enter(music,'pad')
 same('opened B title',b.title,music);await shot('openB');await save('B')
 same('restore A',sig(await hist()),sig(a));await save('restored-A')
 same('restore B',sig(await hist(true)),sig(b));let file=await save('restored-B',false)
 await act('#main_button');const choice=p().waitForEvent('filechooser');await act('#tool_open');await (await choice).setFiles([]);await settle()
 let post=await stat('cancel chooser');same('cancel leaves doc',sig(post),sig(b));same('cancel history',post.hist,b.hist)
 same('download names',t.downloads.map(x=>x.name),[fixture,music,fixture,music])
 let read=await fresh(file,'pad');same('reopened B dimensions & layers',read.doc,b.doc)
 await target('pad');await K('ArrowRight');let after=await stat('continued');same('continued edit',after.shape.pad.bbox[0],12);await save('continued')
})
add('IME',async({t,same,check,fresh,edit,stat,ime,K,type,hist,focus,shot,act,save,fixture,settle,target})=>{
 await fresh(fixture,'code');await edit('code');await K('End');await type('zor');await K('ArrowLeft','ArrowLeft');await type('q');let typed=await stat('fast and caret')
 same('existing rapid typing',typed.shape.code.text,'Luazqor');same('caret index',typed.input[1],5)
 await K('End');let before=await stat('before cancel')
 await ime(['ㄐ','ㄐㄧ','ㄐㄧㄥ'],null);let cancel=await stat('cancel');same('cancel text',cancel.shape.code.text,before.shape.code.text);same('cancel count',cancel.hist,before.hist)
 let val=before.shape.code.text
 await ime(['ㄌ','ㄌㄚ','ㄌㄚˊ'],'藍');await ime(['ㄍ','ㄍㄨ','ㄍㄨㄤ'],'光')
 let q=await stat('two commits');same('two successive IME',q.shape.code.text,val+'藍光');same('two commands',q.hist[0],before.hist[0]+2);await shot('composed')
 const keySeq=async(prefix,keys,where)=>{for(let [op,str] of keys){await K(prefix+'+'+op);let st=await stat(where+' '+prefix+' '+op);same(where+' '+prefix+'+'+op,st.shape.code?.text,val+str)}}
 for(let mod of ['Control','Meta'])await keySeq(mod,[['z','藍'],['y','藍光'],['z','藍'],['z',''],['Shift+z','藍'],['Shift+z','藍光']],'in-text')
 await K('Escape');await settle();let focusOut=await stat('exit text');check('focus off text',focusOut.f!=='text',focusOut.f)
 for(let mod of ['Control','Meta'])await keySeq(mod,[['z','藍'],['y','藍光'],['z','藍'],['Shift+z','藍光']],'canvas')
 let u=await hist();same('toolbar undo commit',u.shape.code?.text,val+'藍');same('toolbar redo commit',(await hist(true)).shape.code?.text,val+'藍光')
 let file=await save('compose');let reopened=await fresh(file,'code');same('reopen text',reopened.shape.code.text,val+'藍光');await edit('code');await K('Home');await type('A');same('continued typing',(await stat('continue')).shape.code.text,'A'+val+'藍光')
})
add('newText',async({stat,check,same,fresh,origin,K,act,at,type,ime,focus,save,fixture,music,hist,shot,settle})=>{
 await fresh(music,'pad');await act('#tool_text');await at(68,143);same('new text focus',await focus(),'text');await type('Vibe');await K('Home','ArrowRight');await type('3');await K('End')
 await ime(['ㄕ','ㄕㄣ'],'深');await ime(['ㄏ','ㄏㄞ'],'海')
 let state=await stat('new fast');let id=state.sel[0],cur=s=>s.shape[id]?.text
 same('new fast + caret + IME',cur(state),'V3ibe深海')
 await K('Control+z');same('new text undo',cur(await stat('undo')),'V3ibe深');await K('Control+y');same('new text redo',cur(await stat('redo')),'V3ibe深海');await K('Escape');await settle();await shot('created');let f=await save('new-label',false);if(id)same('new text persisted',cur(await fresh(f,id)),'V3ibe深海')
})
add('arrowList',async({stat,check,same,fresh,target,K,drag,origin,act,hist,save,field,music,shot,settle,get,S})=>{
 let a=await fresh(music,'sax'),xy=o=>o.shape.sax.glyphs
 let start=[[15,24],[42,32],[81,19],[127,29]]
 same('start positions',xy(a),start);await target('sax',false,{x:5,y:13});same('select',(await stat('selected')).sel,['sax'])
 const delta=(pts,x,y)=>pts.map(([a,b])=>[a+x,b+y])
 const roundtrip=async (l,before,x,y)=>{let after=await stat(l);same(l,xy(after),delta(before,x,y));same('undo '+l,xy(await hist()),before);same('redo '+l,xy(await hist(true)),xy(after));return xy(after)}
 await K('ArrowDown');let b=await roundtrip('arrow',start,0,1)
 let [x,y]=await origin();await drag(x+b[0][0]+4,y+b[0][1]-7,x+b[0][0]+18,y+b[0][1]+5);let c=await roundtrip('drag',b,14,12)
 await target('sax',false,{x:5,y:13});await field('selected_x','23','Tab');let d=await roundtrip('set X',c,23-c[0][0],0)
 await target('sax',false,{x:5,y:13});await field('selected_y','33','Enter');let g=await roundtrip('set Y',d,0,33-d[0][1]);await shot('moved')
 let file=await save('positions');let r=await fresh(file,'sax');same('reopened lists',xy(r),g);await target('sax',false,{x:5,y:13});await K('ArrowLeft');same('reopened arrow',xy(await stat('continue')),delta(g,-1,0));await save('continued')
})
for(const [kind,id,hit] of [['explicit','lyric','note2'],['relative','rhyme','rh2']])add(kind,async({stat,check,same,fresh,target,K,edit,act,hist,save,music,shot,type,settle})=>{
 let original=await fresh(music,'sax');let source=await save('readback',false);let a=await fresh(source,id)
 const sig=o=>[o.shape[id].text,o.shape[id].glyphs]
 same('reopen untouched layout',sig(a),sig(original))
 await edit(hit);let start=await stat('entered');await K('Home','End','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End');let after=await stat('after navigation')
 same('navigation layout',sig(after),sig(a));same('navigation history',after.hist,a.hist);await type('z');let changed=await stat('new char');check('actual edit',changed.shape[id].text.endsWith('z'),changed.shape[id].text)
 await K('Escape');await settle();let u=await hist();same('undo restores layout',sig(u),sig(a));let r=await hist(true);same('redo restores edit',sig(r),sig(changed));await hist();await shot('restored')
 await target(hit);await K('ArrowRight');let moved=await stat('move');same('move all glyphs',moved.shape[id].glyphs,a.shape[id].glyphs.map(([x,y])=>[x+1,y]));same('undo movement',sig(await hist()),sig(a));await hist(true)
 let f=await save('multiline');let next=await fresh(f,id);same('reopen moved text',sig(next),sig(moved));await edit(hit);await K('End');await type('X');check('continued edit',(await stat('continued')).shape[id].text.endsWith('X'))
})
if(require.main===module)run()
