const {run,open,shot,wait,sizes,options,fs,path,rev,out}=require('./common.cjs')
const title='Toasters & kettles', bike='Bikes back on the road', note='Keep the blue cabinet key for Lena.\n交接一號', end='12:23'
const start='/apps/mend/', results=[]
run('mend-two-tabs',async({browser,root})=>{
 async function test(legacy,reverse){
  const id=(legacy?'upgrade':'live')+'-'+(reverse?'shift-first':'note-first'),row={id}
  const context=await browser.newContext(options(sizes[1]));context.setDefaultTimeout(5000)
  const btn=(p,name)=>p.getByRole("button",{name,exact:true}), act=async l=>{await l.tap();await wait(220)}
  const state=async p=>p.evaluate(()=>({local:Object.fromEntries(Object.keys(localStorage).filter(k=>k.includes("draft")).map(k=>[k,JSON.parse(localStorage[k])])),session:Object.fromEntries(Object.keys(sessionStorage).filter(k=>k.includes("draft")).map(k=>[k,JSON.parse(sessionStorage[k])]))}))
  const archive=async(p,file)=>{
    await act(p.locator("summary",{hasText:"Files"}))
    const [d]=await Promise.all([p.waitForEvent('download'),act(btn(p,'Save workspace (.json)'))])
    const target=path.join(root,id+'-'+file+'.json')
    await d.saveAs(target)
    return JSON.parse(fs.readFileSync(target,'utf8'))
  }
  const makePage=async()=>{const p=await context.newPage();await open(p,start);await wait(260);return p}
  const draft=async (p,isShift)=>{
   if(isShift){await act(btn(p,'Edit '+bike));await p.getByRole("textbox",{name:'Ends'}).fill(end)}
   else{await act(btn(p,'Notes for '+title));await act(btn(p,'Edit notes for '+title));await p.getByRole("textbox",{name:"Handover notes"}).fill(note)}
   await shot(p,id+'-'+(isShift?'shift':'note'))
   if(legacy){
    await act(btn(p,isShift?'Close editor and keep draft':'Close notes'))
    // Put the two UI-generated arrays in this tab's session storage to represent an old tab.
    await p.evaluate(()=>{
     for(const key of Object.keys(localStorage).filter(k=>k.includes("draft"))){
       sessionStorage[key]=localStorage[key];localStorage.removeItem(key)
     }
    })
   }
   const record=await state(p)
   if(!legacy)await p.close()
   return record
  }
  try{
   const a=await makePage(),b=await makePage()
   const baseline=await archive(a,'before')
   row.first=await draft(a,reverse);row.second=await draft(b,!reverse)
   if(legacy){
    await a.reload();await wait(320);row.firstLoad=await state(a);await shot(a,id+'-first-loaded')
    await b.reload();await wait(320);row.secondLoad=await state(b);await shot(b,id+'-second-loaded')
    await a.close();await b.close()
   }
   const final=await makePage();row.after=await state(final)
   await shot(final,id+'-after',true)
   const data=await archive(final,'after')
   row.savedIntact=JSON.stringify([baseline.sessions,baseline.history])===JSON.stringify([data.sessions,data.history])
   row.note=data.noteDrafts.some(([sid,text])=>sid==='s1'&&text===note)
   row.shift=data.sessionDrafts.some(([sid,d])=>sid==='s3'&&d.end===end)
   row.banner=await final.getByRole('banner').ariaSnapshot()
   const resume=final.getByRole('button',{name:/^Resume \d draft/})
   if(await resume.isVisible()){await act(resume);await shot(final,id+'-remaining')}
  }catch(e){row.error=e.message}
  finally{results.push(row);out('result.json',{rev,results});await context.close();console.log(id,'note',row.note,'shift',row.shift,'saved',row.savedIntact,row.error)}
 }
 await Promise.all([test(true,false),test(true,true),test(false,false),test(false,true)])
})
