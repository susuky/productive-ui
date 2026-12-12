const {run,open,shot,wait,sizes,options,fs,path,assert,rev,chromium,out}=require('./common.cjs')
const title='Toasters & kettles', bike='Bikes back on the road', note='山霧 | Bring 4 spare fuses.\n檢查備用插頭 17-B', end='12:13'
const start='/apps/mend/', checks=[], runs=[], state={rev,runs,checks}
run('mend',async({root,base})=>{
 let ctx,p,orig
 const profile=fs.mkdtempSync(path.join(root,'profile-'))
 async function launch(pathname,size=sizes[1]){
   if(ctx){await ctx.close();assert.equal(ctx.browser()?.isConnected()||false,false)}
   ctx=await chromium.launchPersistentContext(pathname,{...options(size),headless:true})
   ctx.setDefaultTimeout(4200)
   const pid=await ctx.browser().newBrowserCDPSession().then(c=>c.send('SystemInfo.getProcessInfo')).then(r=>r.processInfo.find(p=>p.type=='browser').id)
   runs.push({pid,profile:path.basename(pathname),size})
   await tab()
 }
 async function tab(){p=await ctx.newPage();await open(p,start);await wait(190)}
 async function reopen(){await p.close();await tab()}
 const btn=name=>p.getByRole('button',{name,exact:true}), field=name=>p.getByRole('textbox',{name,exact:true})
 const tap=async l=>{await l.tap(); await wait(170)}
 const files=()=>tap(p.locator('summary',{hasText:"Files"}))
 async function exportJSON(id){
   await files()
   const [d]=await Promise.all([p.waitForEvent("download"),tap(btn("Save workspace (.json)"))])
   const file=path.join(root,id+'.json')
   await d.saveAs(file)
   return JSON.parse(fs.readFileSync(file,'utf8'))
 }
 function check(name,found,expected=true){
   const entry={name};try{assert.deepEqual(found,expected);entry.pass=true}
   catch(e){entry.pass=false;entry.reason=e.message.slice(0,800);console.log('FAIL',name,entry.reason)}
   checks.push(entry);out('result.json',state)
 }
 async function screen(id){
   await shot(p,id);out(id+'.txt',await p.locator('body').ariaSnapshot())
 }
 async function createNote(){
   if(!await btn('Edit notes for '+title).isVisible())await tap(btn('Notes for '+title))
   await tap(btn('Edit notes for '+title))
   await field('Handover notes').fill(note)
 }
 async function createShift(){
   await tap(btn('Edit '+bike));await field('Ends').fill(end)
 }
 async function readNote(id,action='Close notes'){
   await tap(btn('Resume draft for '+title))
   check(id+' note',await field('Handover notes').inputValue(),note)
   await screen(id+'-note');await tap(btn(action))
 }
 async function readShift(id,action='Close editor and keep draft'){
   await tap(btn('Resume draft for '+bike))
   check(id+' shift',await field("Ends").inputValue(),end)
   await screen(id+'-shift');await tap(btn(action))
 }
 async function snapshot(id,count=2){
    const d=await exportJSON(id)
    check(id+' originals',d.sessions,orig.sessions);check(id+' history',d.history,orig.history)
    check(id+' note drafts',d.noteDrafts,count?[['s1',note]]:[])
    check(id+' shift drafts',d.sessionDrafts,count===2?[['s3',{end}]]:[])
    return d
 }
 async function saveUndo(id){
   await readShift(id+'-resume','Save')
   const s=await exportJSON(id+'-save-shift')
   const target=structuredClone(orig.sessions);target[2].end=end
   check(id+' save shift',s.sessions,target)
   check(id+' shift cleared',s.sessionDrafts,[]);check(id+' unsaved note preserved',s.noteDrafts,[['s1',note]])
   await readNote(id+'-resume','Save note')
   await reopen()
   const n=await exportJSON(id+'-save-note')
   target[0].notes=note;check(id+' both saved after reopening',n.sessions,target)
   check(id+' both cleared',[...n.noteDrafts,...n.sessionDrafts],[])
   await tap(btn('Undo last change'))
   const undo=await exportJSON(id+'-undo-note')
   check(id+' Undo note',undo.sessions,s.sessions)
   await tap(btn('Undo last change'))
   await screen(id+'-undo')
   await snapshot(id+'-undo-both',0)
 }
 try{
   await launch(profile)
   orig=await exportJSON('baseline')
   await createNote()
   await reopen();await screen('01-after-note-tab');await snapshot('01-tab',1);await readNote('01-tab')
   await launch(profile);await snapshot('02-restart',1);await readNote('02-restart')
   await createShift();await reopen();await screen('03-after-shift-tab');await snapshot('03-tab');await readShift('03-tab')
   await launch(profile);await screen('04-after-restart')
   check('three distinct browser PIDs',new Set(runs.map(r=>r.pid)).size,3)
   await snapshot('04-transfer');await readNote('04-restart');await readShift('04-restart')
   await saveUndo('05-source')
   await createNote();await reopen();await readNote('06-cancel','Cancel');await reopen();await snapshot('06-discard-note',0)
   await createShift();await reopen();await tap(btn('Resume 1 draft'))
   await screen('07-shift-controls')
   await p.getByRole('dialog').locator('summary').focus();await p.keyboard.press('Enter');await wait(260)
   await screen('07-shift-expanded')
   state.shiftAccessibleButtons=await p.getByRole('dialog').getByRole('button').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-label')||b.innerText))
   await field('Ends').fill(orig.sessions[2].end);await tap(btn('Close editor and keep draft'));await reopen();await snapshot('07-revert-shift',0)
 }catch(e){state.mainStop=e.message;console.log("main-stop",e);if(p&&!p.isClosed())await screen("main-stop")}
 try{
   const receiver=fs.mkdtempSync(path.join(root,'receiver-'));await launch(receiver,sizes[3])
   check('fresh receiver',[...(await exportJSON('08-before')).sessionDrafts],[])
   await files()
   const [f]=await Promise.all([p.waitForEvent("filechooser"),tap(btn('Open workspace…'))])
   await f.setFiles(path.join(root,"04-transfer.json"));await btn('Open workspace').waitFor()
   await screen('08-import');await tap(btn("Open workspace"));await reopen();await screen('08-reopened')
   await snapshot('08-reexport')
   await saveUndo('09-receiver')
   await tap(btn('Undo last change'));check('original Undo restored',(await exportJSON('09-original-undo')).sessions,orig.history.at(-1))
 }catch(e){state.receiverStop=e.message;console.log("receiver-stop",e);if(p&&!p.isClosed())await screen('receiver-stop')}
 try{
   const legacy=fs.mkdtempSync(path.join(root,'legacy-'));await launch(legacy)
   await createNote();await tap(btn('Close notes'));await createShift();await tap(btn('Close editor and keep draft'))
   state.sessionSeed=await p.evaluate(()=>{
      const keys=Object.keys(localStorage).filter(k=>k.includes('draft'))
      for(const k of keys){sessionStorage[k]=localStorage[k];localStorage.removeItem(k)}
      return {...sessionStorage}
   })
   await p.reload();await wait(260)
   await screen('10-same-tab');await snapshot('10-migrated')
   state.afterMigration=await p.evaluate(()=>({session:Object.keys(sessionStorage),local:Object.keys(localStorage)}))
   await launch(legacy);await snapshot('11-migration-restart');await readNote('11-upgrade');await readShift('11-upgrade')
 }catch(e){state.upgradeStop=e.message;console.log("upgrade-stop",e);if(p&&!p.isClosed())await screen('upgrade-stop')}
 finally{
  await ctx?.close()
  for(let {profile} of runs)fs.rmSync(path.join(root,profile),{recursive:true,force:true})
  out('result.json',state);console.log(checks.length,'checks, failures',checks.filter(c=>!c.pass).length)
 }
},false)
