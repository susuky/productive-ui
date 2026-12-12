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
await run('TC09-keyboard',async({q,e,capture,save})=>{
 const press=async key=>q.keyboard.press(key)
 const active=async()=>q.evaluate(()=>{let a=document.activeElement;return a.ariaLabel||a.labels?.[0]?.innerText||a.innerText?.slice(0,50)||a.tagName})
 const seek=async (regex,max=25,step='Tab')=>{for(let i=0;i<=max;i++){const x=await active();e.events.push([step,i,x]);if(regex.test(x))return;if(i!==max)await press(step)}throw Error('focus did not arrive '+regex)}
 e.events=[]
 await seek(/^Edit notes for Chairs/);await press('Enter');await seek(/^Handover notes$/)
 await press('Control+a');await q.keyboard.insertText(HOLD);await press('Escape');await wait(100);await seek(/^Edit notes for Chairs/,0)
 await seek(/^Edit Chairs/,1,'Shift+Tab');await press('Enter');await wait(150);await seek(/^Starts/);await press('Tab')
 for(let i=0;i<8;i++)await press('ArrowUp')
 assert.equal(await start(q).inputValue(),t.start);await capture('time');await press('Escape');await wait(100);await seek(/^Resume draft for Chairs/,0)
 await press('Enter');await wait(100);await seek(/^Session details & notes/);await press('Enter');await seek(/^Session notes/);assert.equal(await ns(q).inputValue(),ORIG)
 await press('Control+a');await q.keyboard.insertText(TEMP);await capture('nested');await seek(/^Save$/,3);await press('Enter');await wait(120)
 await seek(/^Edit Chairs/,0);await seek(/^Edit notes for Chairs/,1)
 await press('Enter');await seek(/^Handover notes$/);assert.equal(await nh(q).inputValue(),HOLD);await capture('note');await seek(/^Save note$/,3);await press('Enter');await wait(100);await seek(/^Edit notes for Chairs/,0)
 await save('both',exp([tt,hold]));await undoBoth(q,save,tt)
})
const tapper=async(q,e,l,tag)=>{
 let seen=async()=>l.evaluate(el=>{let b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 return {x,y,top:b.top,bottom:b.bottom,within:el.contains(document.elementFromPoint(x,y))}})
 let hit=await seen();if(!hit.within){await l.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await wait(90);hit=await seen()}
 e.events.push({tag,...hit});assert.ok(hit.within,'tap target occluded '+tag);await q.touchscreen.tap(hit.x,hit.y);await wait(120)
}
const geometry=async(q,e,tag)=>{
 const move=get(q,/Move session/),fields=[start(q),q.getByRole('textbox',{name:'Ends'})]
 if(await move.isVisible())fields.push(move)
 const box=[]
 for(let el of fields){
 let g=await el.evaluate(a=>{let r=a.getBoundingClientRect();return {text:a.value||a.innerText,full:a.ariaLabel,left:r.left,top:r.top,right:r.right,bottom:r.bottom,client:[a.clientWidth,a.clientHeight],scroll:[a.scrollWidth,a.scrollHeight],hit:a.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)),fits:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}});box.push(g)}
 e.geometry.push({tag,box})
 for(let g of box){assert.ok(g.fits&&g.hit,JSON.stringify(g));assert.ok(g.scroll[0]<=g.client[0]+1&&g.scroll[1]<=g.client[1]+1,JSON.stringify(g))}
 assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth),e.width)
}
for(let [w,h] of [[390,844],[320,480]])await run('TC10-'+w,async({q,e,capture,save,fresh,ctx})=>{
 e.events=[];e.geometry=[]
 const tap=(l,t)=>tapper(q,e,l,t),btn=async n=>tap(get(q,n),String(n)),toggle=()=>btn(/^Notes for Chairs/),nt=async()=>{if(!await get(q,/Edit notes for Chairs/).isVisible())await toggle();await btn(/Edit notes for Chairs/)}
 const replace=async(l,s)=>{await tap(l,'text');await q.keyboard.press('Control+a');await q.keyboard.insertText(s);assert.equal(await l.inputValue(),s)}
 await nt();await replace(nh(q),HOLD);await capture('hold');await btn('Close notes')
 await btn(/^Edit Chairs/);await geometry(q,e,'original');await capture('original')
 await tap(start(q),'Starts');await start(q).fill('12:38');await wait(120)
 await geometry(q,e,'changed');await capture('time');await btn('Close editor and keep draft');await capture('double')
 q=await fresh();await btn(/^Resume draft for Chairs/);assert.equal(await start(q).inputValue(),t.start)
 await tap(q.getByText('Session details & notes',{exact:true}),'details');await replace(ns(q),TEMP);await capture('nested');await btn('Discard')
 await nt();assert.equal(await nh(q).inputValue(),HOLD);await capture('retained');await btn('Save note')
 await btn(/^Edit Chairs/);await geometry(q,e,'move');await btn(/Move session/);await capture('moved')
 assert.equal(await start(q).inputValue(),'12:15');assert.equal(await q.getByRole('textbox',{name:'Ends'}).inputValue(),'13:30');await btn('Save')
 await capture('saved');await btn('Undo last change');await btn(/^Edit Chairs/);assert.equal(await start(q).inputValue(),'12:30')
 await btn('Close editor and keep draft');await nt();assert.equal(await nh(q).inputValue(),HOLD)
 await btn('Close notes');await btn('Undo last change');await nt();assert.equal(await nh(q).inputValue(),ORIG);await btn('Close notes')
},w,h)
for(let [w,h] of [[1440,900],[390,844],[320,480]])await run('TC11-'+w,async({q,e,capture})=>{
 e.events=[];e.geometry=[]
 for(let [i,s] of orig.sessions.entries()){
 let action=async n=>w===1440?click(q,n):tapper(q,e,get(q,n),n)
 await action('Edit '+s.title);await wait(120)
 await capture('row-'+(i+1));await geometry(q,e,s.title)
 await action('Close editor and keep draft')
 }
},w,h)
}
