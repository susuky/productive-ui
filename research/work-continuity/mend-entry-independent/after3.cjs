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
 await job('base',async()=>{base=await exportW(await fresh(),'baseline')})
 for(const [variant,final] of [['HOLD-final','FINAL'],['padding',PAD]])await job('tabs-'+variant,async()=>{
 const a=await fresh(),b=await page(ctx);await note(a).click();await hand(a).fill(HOLD);await a.keyboard.press('Escape');await header(a).click();await value(hand(a),HOLD)
 await hand(a).fill(final);await role(a,/^Save note$/).click();const fromA=await exportW(a,variant+'-initialsave');verifyState(fromA,'12:30',final,variant+' entered whitespace')
 await main(b).click();await value(starts(b),'12:30');await starts(b).fill('12:41');await role(b,/^Save$/).click();await shot(b,variant+'-b')
 const j=await exportW(b,variant+'-b');verifyState(j,'12:41',final,variant+' B');drafts(j);eq(j.history,[...base.history,base.sessions,fromA.sessions],'A then B history')
 const oldA=await exportW(a,variant+'-old-a'),c=await page(ctx),freshC=await exportW(c,variant+'-fresh-c')
 eq(oldA,j,variant+' old A');eq(freshC,j,variant+' new C');await note(c).click();await value(hand(c),final);await shot(c,variant+'-c')
 })
 observations.errors=errors;record('review-end',observations.issues)
})

