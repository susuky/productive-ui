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
const three=async(ctx,save,a,b,stage,expected,d=null)=>{
 d=d||await newp(ctx,u)
 let v1=await save(stage+'-A',null,a),v2=await save(stage+'-B',null,b),v3=await save(stage+'-C',null,d)
 assert.deepEqual(v1,v2);assert.deepEqual(v1,v3);assert.deepEqual(v1,expected)
 return d
}
await run('TC12-immediate-close',async({q,save,capture,fresh})=>{
 await note(q);await nh(q).fill(HOLD);q=await fresh()
 await save('closed-on-note',exp([],null,HOLD));await edit(q);await start(q).fill(t.start);await details(q);await ns(q).fill(TEMP);q=await fresh()
 await save('closed-on-session',exp([],tt,HOLD));await resumeValues(q);await capture('direct-reopen');await click(q,'Discard');await noteValue(q)
})
await run('TC13-live-same',async({q:a,ctx,save,capture,e})=>{
 let b=await newp(ctx,u);await edit(a);await start(a).fill(t.start);await details(a);await ns(a).fill(HOLD)
 await note(b);await nh(b).fill(HOLD);await click(b,'Save note');await wait(180);await save('same',exp([hold],t),b)
 await note(b);await nh(b).fill(finalNote);await click(b,'Save note');await wait(180);await save('later',exp([hold,final],t),b)
 await capture('resumed',a);e.Awaiting=await ns(a).inputValue();await click(a,'Save');await three(ctx,save,a,b,'committed',exp([hold,final,t]))
})
await run('TC14-carryover',async({q:a,ctx,save,capture,e})=>{
 let b=await newp(ctx,u);await note(b);await nh(b).fill(HOLD);await esc(b);await wait(80)
 await edit(a);await start(a).fill(t.start);await details(a);await ns(a).fill(TEMP);await ns(a).fill(ORIG)
 await noteValue(b);await nh(b).fill(finalNote);await click(b,'Save note');await wait(100)
 await capture('after-final',a);e.Awaiting=await ns(a).inputValue();await click(a,'Save');let third=await three(ctx,save,a,b,'both',exp([final,t]))
 await undo(b);await three(ctx,save,a,b,'undo-time',exp([final]),third)
})
await run('TC15-import-after-history',async({q,ctx,save,capture,e,fresh})=>{
 await note(q);await nh(q).fill(finalNote);await click(q,'Save note')
 await two(q);await resumeValues(q,finalNote);await ns(q).fill(TEMP);await esc(q);await save('with-history',exp([final],tt,HOLD))
 let other=await context()
 try{let z=await newp(other,u);await opened(z,'09-close-evidence/TC15-import-after-history-with-history');await z.close();z=await newp(other,u);await save('imported',exp([final],tt,HOLD),z);await resumeValues(z);await click(z,'Discard');await noteValue(z);await click(z,'Save note')
 await save('after-saving',exp([final,hold]),z);await undoBoth(z,async(tag,expected)=>save(tag,expected,z),final)}
 finally{await other.close()}
})
}
