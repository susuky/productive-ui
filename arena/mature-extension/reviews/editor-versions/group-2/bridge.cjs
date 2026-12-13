const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
const assert=require('node:assert/strict');
const utf=file=>new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(file));
async function closePanel(s){
 if(await s.btn('Close versions').isVisible())await s.act(s.btn('Close versions'))
}
async function download(s,t,label){
 const evt=s.p.waitForEvent('download',{timeout:3500}).catch(()=>null);
 await s.act(t);const d=await evt;
 if(!d){await inspect(s,'download-miss-'+label);throw Error('No browser download for '+label)}
 let nm=d.suggestedFilename(),file=s.dir+'/files/'+label+'/'+nm;
 await d.saveAs(file);s.log('native-download',{label,file,bytes:fs.statSync(file).size});return file
}
async function exportWork(s,label,close=true){
 await panel(s);await backToList(s);
 const f=await download(s,s.btn(s.a==='X04'?'Download JSON':'Export JSON'),label);
 const obj=JSON.parse(utf(f));s.log('json-read',[label,obj]);
 if(close)await closePanel(s);
 return {file:f,obj}
}
async function inputName(s,str,phase){
 await panel(s);const p=s.p,field=p.getByRole('textbox',{name:'Version name',exact:true});
 if(s.phone)await s.act(field);else if(!await field.evaluate(n=>document.activeElement===n))await field.click();
 await p.keyboard.insertText(str);await s.wait(140);
 const received=await field.inputValue();s.log('first-name-input',{phase,str,received,focus:await s.desc()});await s.shot('name-'+phase);
 if(received!==str){s.log('locator-assist','name focus and type');await field.click();await s.key('Control+a');await p.keyboard.insertText(str);await s.wait();s.log('retry-name-input',await field.inputValue())}
 if(s.phone)await s.act(s.btn('Save version'));else {await s.key('Enter');await s.wait(280)}
 await inspect(s,'saved-'+phase)
}

async function backToList(s){
 if(s.phone&&await s.btn(/^Restore/).isVisible()){
  const t=s.a==='X12'?s.p.getByRole('dialog').getByRole('button',{name:'Versions',exact:true}):s.btn('Back to versions');
  await s.act(t)
 }
}
async function format(s,kind,label){
 await closePanel(s);
 if(!await s.txt('HTML').isVisible()&&!await s.btn(/^HTML/).isVisible())await s.act(s.btn('Download'));
 const chosen=s.a==='X12'||s.a==='original/app'?s.txt(kind):s.btn(new RegExp('^'+kind));
 if(kind==='Markdown')await s.shot(label+'-menu');
 const f=await download(s,chosen,label);
 const data=utf(f);s.log('download-text',{label,value:data.slice(0,2000)});
 if(kind==='HTML'){
  const html=await s.ctx.newPage();await html.setContent(data);s.log('opened-html',[label,await html.locator('body').innerText(),await html.getByRole('heading').allTextContents()]);await html.close()
 }
 return data
}
async function swipe(s){
 const c=await s.ctx.newCDPSession(s.p);
 const p=s.dim[1]-86;
 for(let i=0;i<=10;i++){await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:154,y:p-i*16}]});await s.wait(26)}
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();await s.wait(300);s.log('touch-swipe',[154,p,p-160])
}
async function restoreUndo(s,index=0,phase='first'){
 await panel(s);await compare(s,index);await inspect(s,'compare-'+phase);
 if(s.phone&&s.dim[1]===480&&['X12','X04'].includes(s.a)){await swipe(s);await inspect(s,'time-'+phase)}
 await s.act(s.btn(/^Restore/));await inspect(s,'restore-'+phase);
 if(s.phone)await s.act(s.btn('Undo'));else {await s.key('Control+z');await s.wait(260)}
 await inspect(s,'undo-'+phase)
}
async function append(s,str){
 const {p}=s;
 if(s.phone){const xy=[73,Math.min(387,s.dim[1]-92)];await p.touchscreen.tap(...xy);s.log('editor-tap',xy);await s.wait(165)}
 else {await p.mouse.click(73,393);await s.key('Control+End')}
 await p.keyboard.insertText(str);await s.wait(250);
 s.log('first-editor-input',{wanted:str,actualVisible:await s.text(),focus:await s.desc()});await inspect(s,'edited-first')
}
async function transfer(s,file,label){
 const t=await fresh(s.a,V[0],s.dir+'/'+label);
 try{
 await load(t,file);await inspect(t,'received-first');
 const result=await exportWork(t,'returned');return result.obj
 }finally{await t.close()}
}
async function resume(a,idx,prefix='bridge'){
 const dim=V[idx],s=await fresh(a,dim,prefix+'/'+a+'/'+dim.join('x')),{p}=s;
 let outcome={a,dim};
 try{
 const source=json('history/'+a+'/result.json').beforeCompare;await load(s,source.file);await inspect(s,'received-first');outcome.desktopSource=source.file;
 await restoreUndo(s);
 const undo=await format(s,'Markdown','after-undo');outcome.undo=undo===D.draft;
 await append(s,D.phoneAppend);
 const md=await format(s,'Markdown','edited');outcome.firstEdit=md===D.draft+D.phoneAppend;
 if(!outcome.firstEdit){
    s.log('input-recovery','undo first insertion and place cursor at end');
    if(s.phone)await p.touchscreen.tap(80,151);else await p.mouse.click(85,169);
    await s.key('Control+z');await s.wait(170);await s.key('Control+End');await p.keyboard.insertText(D.phoneAppend);await s.wait(200);
    await inspect(s,'retry');outcome.retry=(await format(s,'Markdown','retry'))===D.draft+D.phoneAppend
 }
 const html=await format(s,'HTML','edited-html');outcome.html=['Boardwalk 週報','給船長','手機確認：19:15，請帶「新版」 🌿','17:45 🚢'].every(t=>html.includes(t));
 await inputName(s,D.phoneName,'phone');
 await closePanel(s);await inspect(s,'closed');await panel(s);await inspect(s,'reopened');
 const x=await exportWork(s,'phone-work');outcome.file=x.file;outcome.versions=x.obj.versions.length;
 outcome.roundtrip=(await transfer(s,x.file,'other-browser'));
 const t=x.obj.versions[2];assert.deepEqual(outcome.roundtrip,x.obj);
 assert.deepEqual(x.obj.versions.slice(0,2),json(outcome.desktopSource).versions);assert.equal(x.obj.draft,D.draft+D.phoneAppend);
 assert.equal(t.name,D.phoneName);assert.equal(t.text,x.obj.draft);assert.equal(typeof t.id,'string');assert(t.id.length>0);assert.equal(new Set(x.obj.versions.map(v=>v.id)).size,3);
 outcome.returned=true
 }catch(e){outcome.error=e.message.slice(0,490);s.log('error',e.stack);await inspect(s,'halt')}
 finally{write(s.dir+'/result.json',outcome);await s.close();console.log(JSON.stringify({...outcome,roundtrip:undefined}))}
}
module.exports={backToList,restoreUndo,format,inputName,exportWork,download,append,closePanel,transfer,resume,utf,swipe};
if(require.main===module)main(async()=>{for(let a of aliases){for(let indices of [[0,1],[2,3],[4]])await Promise.all(indices.map(i=>resume(a,i)))}})
