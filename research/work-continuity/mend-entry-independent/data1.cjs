const run=require('./runner.cjs'),fs=require('fs'),assert=require('assert').strict
const HOLD='HOLD\n先留一張便箋。\n還在等下一位。', EXT=HOLD+'\n第二次接手。', PAD='  首行多兩格。  \n\n中行\n  最末行。  \n  ', ORIG='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.'
const out=process.argv[2]||'run'
fs.mkdirSync(out)
const observations={cases:{},issues:[],downloads:[],actions:[]}
const record=(...args)=>{observations.actions.push(args);fs.writeFileSync(out+'/observations.json',JSON.stringify(observations,null,2));console.log(...args)}
const role=(p,name)=>p.getByRole('button',{name}), note=p=>role(p,/^Edit notes for Chairs/), main=p=>role(p,/^(Edit Chairs|Resume draft for Chairs)/), header=p=>role(p,/^Resume [12] draft/), undo=p=>role(p,/^Undo last/), hand=p=>p.getByRole('textbox',{name:'Handover notes'}), starts=p=>p.getByRole('textbox',{name:'Starts'}), ends=p=>p.getByRole('textbox',{name:'Ends'}), close=p=>role(p,/^Close (editor|notes)/), row=p=>p.getByRole('article').filter({has:p.getByRole('heading',{name:/^Chairs/})}), files=p=>p.getByText('Files',{exact:true}).first(), dlg=p=>p.getByRole('dialog')
const value=async(loc,v)=>assert.equal(await loc.inputValue(),v)
const selection=(j)=>j.sessions.find(s=>s.id==='s4')
const check=(test,reason)=>{if(!test){observations.issues.push(reason);record('ISSUE',reason)}}
const eq=(x,y,msg)=>{try{assert.deepEqual(x,y)}catch(e){check(false,msg+' '+String(e.message).slice(0,460))}}
const drafts=(j,s='',n='',m='drafts')=>{eq(j.noteDrafts,n?[['s4',n]]:[],m+' note');eq(j.sessionDrafts,s?[['s4',{start:s}]]:[],m+' time')}
const count=async(p,n)=>{const text=await p.getByRole('banner').getByRole('status').innerText();check(n?text.includes(String(n)):/Saved/.test(text),'header '+text+' expected '+n);record('count',text)}
const exportW=async(p,name)=>{
 await files(p).click();const [dl]=await Promise.all([p.waitForEvent('download'),role(p,/^Save workspace/).click()]);const file=out+'/'+name+'.json';await dl.saveAs(file)
 const data=JSON.parse(fs.readFileSync(file));observations.downloads.push({name,suggested:dl.suggestedFilename()});record('file',name,[data.history.length,selection(data).start,selection(data).notes,data.sessionDrafts,data.noteDrafts])
 if(await role(p,/^Save workspace/).isVisible())await files(p).click()
 return data
}
const importW=async(p,name)=>{
 await files(p).click();const [chooser]=await Promise.all([p.waitForEvent('filechooser'),role(p,/Open workspace/).click()]);await chooser.setFiles(out+'/'+name+'.json');await dlg(p).getByRole('button',{name:'Open workspace',exact:true}).click();await dlg(p).waitFor({state:'hidden'})
}
run(async({page,context,ss,errors})=>{
 let base,both,last,ctx
 const fresh=async(...args)=>{ctx=await context(...args);last=await page(ctx);return last}
 const shot=async(p,key)=>ss(p,out+'/'+key)
 const job=async(id,fn)=>{let n=observations.issues.length; record('START',id)
 try{await fn();observations.cases[id]=n===observations.issues.length?'pass':'issue'}
 catch(e){observations.cases[id]='error';observations.issues.push(id+' '+String(e.stack));console.error(e.stack);if(last){await shot(last,id+'-failure').catch(()=>{});fs.writeFileSync(out+'/'+id+'-failure.txt',await last.locator('body').ariaSnapshot().catch(()=>''))}}
 finally{await ctx?.close();record('END',id,observations.cases[id])}}
 const checkBase=(j,id)=>{eq(j.sessions,base.sessions,id+' sessions');eq(j.history,base.history,id+' history')}
 const verifyState=(j,start,notes,id)=>{let all=structuredClone(base.sessions);Object.assign(all[3],{start,notes});eq(j.sessions,all,id+' sessions')}
 await job('entrance',async()=>{
 const p=await fresh();base=await exportW(p,'base');eq(base.sessions.length,6,'six');eq(selection(base).volunteers,['p4'],'volunteer');eq(selection(base).notes,ORIG,'original');eq(base.history.length,1,'history')
 await note(p).click();await value(hand(p),ORIG);await hand(p).fill(HOLD);await p.keyboard.press('Escape');await count(p,1);await shot(p,'only-note')
 assert.equal((await main(p).innerText()).trim(),'Edit');await main(p).click();await value(starts(p),'12:30');await starts(p).fill('12:38');await close(p).click();await count(p,2);await p.reload();await count(p,2);await shot(p,'two-drafts')
 assert.equal((await main(p).innerText()).trim(),'Resume');await main(p).click();await value(starts(p),'12:38');await p.getByText('Session details & notes').click();await value(p.getByRole('textbox',{name:'Session notes'}),ORIG);await shot(p,'time-and-committed-note');await close(p).click()
 await note(p).click();await value(hand(p),HOLD);await shot(p,'pencil-resume');await p.keyboard.press('Escape');await header(p).click();await value(starts(p),'12:38');await shot(p,'header-both');await close(p).click();
 both=await exportW(p,'two');checkBase(both,'dual');drafts(both,'12:38',HOLD)
 })
 for(const first of ['note','time'])await job('discard-'+first,async()=>{
 const p=await fresh();await importW(p,'two');await count(p,2);eq(await exportW(p,'import-for-discard-'+first),both,'import data')
 const a=first==='note';await (a?note(p):main(p)).click();await value(a?hand(p):starts(p),a?HOLD:'12:38');await role(p,/^Discard$/).click();await count(p,1)
 let j=await exportW(p,'discard-'+first);checkBase(j,first+'-discard');drafts(j,a?'12:38':'',a?'':HOLD)
 eq((await main(p).innerText()).trim(),a?'Resume':'Edit','main with one draft')
 await header(p).click();await value(a?starts(p):hand(p),a?'12:38':HOLD);await shot(p,'header-after-discard-'+first);await role(p,/^Discard$/).click();await count(p,0);j=await exportW(p,'discard-'+first+'-then-other');checkBase(j,'no draft');drafts(j)
 })
 for(const first of ['note','time']) await job('save-'+first,async()=>{
 const p=await fresh();await importW(p,'two');await count(p,2);await main(p).click();await value(starts(p),'12:38');await starts(p).fill('12:39');await close(p).click();await note(p).click();await value(hand(p),HOLD);await hand(p).fill(EXT);await close(p).click()
 let continued=await exportW(p,'continued-'+first);checkBase(continued,'continued');drafts(continued,'12:39',EXT)
 const a=first==='note';await (a?note(p):main(p)).click();await role(p,a?/^Save note$/:/^Save$/).click();await count(p,1)
 let j=await exportW(p,'save-'+first);verifyState(j,a?'12:30':'12:39',a?EXT:ORIG,first+'-save');eq(j.history,[...base.history,base.sessions],'first history');drafts(j,a?'12:39':'',a?'':EXT)
 await header(p).click();await value(a?starts(p):hand(p),a?'12:39':EXT);await role(p,a?/^Save$/:/^Save note$/).click();await count(p,0)
 let done=await exportW(p,'save-'+first+'-then-other');verifyState(done,'12:39',EXT,'both save');eq(done.history,[...base.history,base.sessions,j.sessions],'both history');drafts(done)
 await undo(p).click();let u1=await exportW(p,first+'-undo-1');eq(u1.sessions,j.sessions,'undo1');eq(u1.history,j.history,'undo1 history');drafts(u1)
 await undo(p).click();let u2=await exportW(p,first+'-undo-2');checkBase(u2,'undo2');drafts(u2)
 await undo(p).click();let u3=await exportW(p,first+'-undo-3');eq(u3.sessions,base.history[0],'undo3');eq(u3.history,[],'undo3 history');drafts(u3);await shot(p,first+'-history')
 })
 for(const [variant,final] of [['HOLD-final','FINAL'],['padding',PAD]])await job('tabs-'+variant,async()=>{
 const a=await fresh(),b=await page(ctx);await note(a).click();await hand(a).fill(HOLD);await a.keyboard.press('Escape');await header(a).click();await value(hand(a),HOLD)
 await main(b).click();await value(starts(b),'12:30');await hand(a).fill(final);await role(a,/^Save note$/).click();const fromA=await exportW(a,variant+'-initialsave');verifyState(fromA,'12:30',final,variant+' entered whitespace')
 await starts(b).fill('12:41');await role(b,/^Save$/).click();await shot(b,variant+'-b')
 const j=await exportW(b,variant+'-b');verifyState(j,'12:41',final,variant+' B');drafts(j);eq(j.history,[...base.history,base.sessions,fromA.sessions],'A then B history')
 const oldA=await exportW(a,variant+'-old-a'),c=await page(ctx),freshC=await exportW(c,variant+'-fresh-c')
 eq(oldA,j,variant+' old A');eq(freshC,j,variant+' new C');await note(c).click();await value(hand(c),final);await shot(c,variant+'-c')
 })
 observations.errors=errors;record('review-end',observations.issues)
})

