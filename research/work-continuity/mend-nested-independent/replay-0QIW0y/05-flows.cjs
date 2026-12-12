module.exports=async({p,c,b,u,wait,shot,ui,context,get,newp,fs,assert})=>{
const row=p=>p.getByRole('article').filter({hasText:'Chairs, stools & small fixes'}).filter({has:p.getByRole("heading",{name:/Chairs/})}),dialog=p=>p.getByRole('dialog'), show=async(p)=>{await wait(80);console.log(await dialog(p).ariaSnapshot().catch(()=>p.locator("body").ariaSnapshot().then(s=>s.slice(-1800))))}
const HOLD='HOLD\n先留一張便箋。\n還在等下一位。', TEMP='TEMP', ORIG='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.'
const click=async (p,name)=>get(p,name).click(),note=async p=>click(p,/Edit notes for Chairs/), edit=async p=>click(p,/^Edit Chairs/),resume=async p=>click(p,/^Resume draft for Chairs/),start=p=>p.getByRole('textbox',{name:'Starts'}),nh=p=>p.getByRole('textbox',{name:'Handover notes'}),ns=p=>p.getByRole('textbox',{name:'Session notes'}),undo=async p=>click(p,'Undo last change'),esc=async p=>p.keyboard.press('Escape'),details=async p=>{if(!await ns(p).isVisible())await p.getByText('Session details & notes',{exact:true}).click()},files=async p=>p.getByText('Files',{exact:true}).click()
const dl=async (p,stem)=>{await files(p);let d=p.waitForEvent('download');await click(p,/Save workspace/);let f=await d;await f.saveAs(stem+'.json');return JSON.parse(fs.readFileSync(stem+'.json'))}
const open=async (p,stem)=>{await files(p);let d=p.waitForEvent('filechooser');await click(p,/Open workspace/);await (await d).setFiles(stem+'.json');await wait(180)}
const two=async (p,close='Close notes')=>{await note(p);await nh(p).fill(HOLD);await(close?click(p,close):esc(p));await edit(p);await start(p).fill('12:38');await esc(p)}
const home=process.argv[2].replace(/\.cjs$/,'')
const out=home+'-evidence'
fs.mkdirSync(out,{recursive:true})
const cases=[],run=async(id,test,width=1440,height=900)=>{
 let ctx=await context(width,height),q=await newp(ctx,u),e={id,width,height,steps:[],pageErrors:[]}
 cases.push(e)
 ctx.on('weberror',err=>e.pageErrors.push(String(err.error())))
 const prefix=out+'/'+id+'-'
 const capture=(tag,r=q)=>shot(r,prefix+tag)
 const save=async(tag,exp,r=q)=>{let v=await dl(r,prefix+tag);e.steps.push({tag,data:v.sessions.find(s=>s.id==='s4'),drafts:v.sessionDrafts,note:v.noteDrafts,history:v.history.length});if(exp)assert.deepEqual(v,exp);return v}
 const fresh=async()=>{await q.close();q=await newp(ctx,u);return q}
 try{await test({q,ctx,e,prefix,capture,save,fresh});assert.deepEqual(e.pageErrors,[]);e.verdict="PASS"}
 catch(err){e.verdict='FAIL';e.error=String(err.stack).slice(0,3000);console.log(id,e.error);for(const [i,pg] of ctx.pages().entries())await shot(pg,prefix+'failure'+i).catch(()=>{});if(!q.isClosed())e.UI=(await q.locator('body').ariaSnapshot()).slice(-1600)}
 finally{console.log(e.id,e.verdict,e.steps.length);await ctx.close();fs.writeFileSync(home+'-results.json',JSON.stringify(cases,null,2))}
}
const orig=await dl(p,out+'/baseline'),t={start:'12:38'},tt={...t,notes:TEMP},hold={notes:HOLD},finalNote='  FINAL\n先留空白。\n  等下一位。  \n',final={notes:finalNote}
assert.equal(orig.sessions.length,6);assert.equal(orig.history.length,1);assert.equal(orig.history[0].length,6)
const exp=(changes=[],ss=null,nn=null)=>{
 let v=JSON.parse(JSON.stringify(orig))
 for(let edit of changes){v.history.push(v.sessions);v.sessions=v.sessions.map(s=>s.id==='s4'?{...s,...edit}:s)}
 v.sessionDrafts=ss?[['s4',ss]]:[];v.noteDrafts=nn!==null?[['s4',nn]]:[]
 return v
}
const opened=async(q,source)=>{await open(q,source);await click(q,'Open workspace');await dialog(q).waitFor({state:'hidden'})}
const resumeValues=async(q,content=TEMP)=>{await resume(q);assert.equal(await start(q).inputValue(),'12:38');await details(q);assert.equal(await ns(q).inputValue(),content)}
const noteValue=async(q,content=HOLD)=>{await note(q);assert.equal(await nh(q).inputValue(),content)}
const nested=async(q,content=TEMP)=>{await two(q);await resumeValues(q,ORIG);await ns(q).fill(content);await esc(q)}
const undoBoth=async(q,save,first)=>{await undo(q);await save('undo-one',exp([first]));await undo(q);await save('undo-two',orig);await undo(q);let initial={...orig,sessions:orig.history[0],history:[]};await save('undo-original',initial)}
await run('TC01',async({q,save,capture,fresh})=>{
 await two(q,null);await capture('dual');await save('dual',exp([],t,HOLD));q=await fresh()
 await resumeValues(q,ORIG);await capture('resumed-ORIG');await ns(q).fill(TEMP);await capture('nested-TEMP');await esc(q)
 await save('nested',exp([],tt,HOLD));q=await fresh();await noteValue(q);await capture('resumed-HOLD');await esc(q)
 await resumeValues(q);await click(q,'Discard');await save('discard-session',exp([],null,HOLD))
 await noteValue(q);await click(q,'Save note');await save('note-only',exp([hold]));await undo(q);await save('restored',orig)
})
await run('TC02',async({q,save,capture,fresh})=>{
 await two(q);await resumeValues(q,ORIG);await ns(q).fill(TEMP);await ns(q).fill(ORIG)
 await click(q,'Discard');await save('discard-reverted',exp([],null,HOLD));q=await fresh();await noteValue(q);await click(q,'Discard');await save('discard-both',orig)
})
for(let imported of [false,true])for(let order of ['session-save','note-save','session-discard','note-discard'])await run((imported?'TC04-':'TC03-')+order,async({q,save,capture,fresh,e})=>{
 if(imported){
   let src=out+'/TC01-nested';await open(q,src);e.preview=await dialog(q).ariaSnapshot();if(order==='note-save')await capture('preview')
   await click(q,'Open workspace');await dialog(q).waitFor({state:'hidden'})
 }else await nested(q)
 await save('nested',exp([],tt,HOLD));q=await fresh();await save('reopen',exp([],tt,HOLD))
 let isSession=order.startsWith('session'),discard=order.endsWith('discard'),first=isSession?tt:hold,second=isSession?hold:tt
 if(isSession)await resumeValues(q);else await noteValue(q)
 await click(q,discard?'Discard':isSession?'Save':'Save note')
 await save('first',exp(discard?[]:[first],isSession?null:tt,isSession?HOLD:null))
 q=await fresh()
 if(isSession)await noteValue(q);else await resumeValues(q)
 if(imported)await capture('remaining')
 await click(q,isSession?'Save note':'Save')
 await save('second',exp(discard?[second]:[first,second]))
 if(discard){await undo(q);await save('undo',orig)}else await undoBoth(q,save,first)
})
for(let order of ['session','note'])await run('TC05-same-'+order,async({q,save,capture,fresh})=>{
 await nested(q,HOLD);await save('before',exp([],{...t,...hold},HOLD))
 if(order==='session'){await resumeValues(q,HOLD);await click(q,'Save')}else{await noteValue(q);await click(q,'Save note')}
 let first=order==='session'?{...t,...hold}:hold
 await save('same-saved',exp([first],order==='session'?null:t))
 q=await fresh();await noteValue(q);await nh(q).fill(finalNote);await click(q,'Save note')
 await save('new-note',exp([first,final],order==='session'?null:t))
 if(order==='note'){await resumeValues(q,finalNote);await click(q,'Save');await save('time-saved',exp([first,final,t]))}
 else{await edit(q);await details(q);assert.equal(await ns(q).inputValue(),finalNote);await esc(q)}
 await noteValue(q,finalNote);await capture('final')
})
}
